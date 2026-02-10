const crypto = require('crypto');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { body, query, validationResult } = require('express-validator');
const axios = require('axios');
const compression = require('compression');
const hpp = require('hpp');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;
const mercadoLibreBaseUrl = process.env.ML_BASE_URL || 'https://api.mercadolibre.com';
const mercadoLibreSite = process.env.ML_SITE_ID || 'MLA';
const requestTimeout = Number(process.env.REQUEST_TIMEOUT_MS || 7000);
const mercadoPagoToken = process.env.MP_ACCESS_TOKEN;
const corsOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim()) : [];
const allowAllCors = corsOrigins.includes('*') || corsOrigins.length === 0;

app.set('trust proxy', 1);

app.use((req, res, next) => {
    req.id = crypto.randomUUID();
    res.setHeader('X-Request-Id', req.id);
    next();
});

app.use(helmet());
app.use(hpp());
app.use(compression());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowAllCors) {
            callback(null, true);
            return;
        }
        if (corsOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error('CORS not allowed'));
    },
    methods: ['GET'],
    credentials: true
}));

app.use(morgan(':method :url :status :response-time ms - :res[content-length] - :req[x-request-id]'));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
});

app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', requestId: req.id });
});

app.get(
    '/api/mercadolibre/search',
    [
        query('query')
            .trim()
            .isLength({ min: 2, max: 60 })
            .withMessage('Query debe tener entre 2 y 60 caracteres.'),
        query('limit')
            .optional()
            .isInt({ min: 1, max: 12 })
            .withMessage('Limit debe estar entre 1 y 12.'),
        query('site')
            .optional()
            .matches(/^[A-Z]{3}$/)
            .withMessage('Site debe tener 3 letras (ej: MLA).')
    ],
    async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const searchQuery = req.query.query;
        const limit = req.query.limit || 8;
        const site = req.query.site || mercadoLibreSite;

        try {
            const response = await axios.get(`${mercadoLibreBaseUrl}/sites/${site}/search`, {
                params: {
                    q: searchQuery,
                    limit
                },
                timeout: requestTimeout,
                headers: {
                    'User-Agent': 'muebles-web-api'
                }
            });

            const results = (response.data && response.data.results) ? response.data.results.map(item => ({
                id: item.id,
                title: item.title,
                price: item.price,
                thumbnail: item.thumbnail,
                permalink: item.permalink,
                condition: item.condition
            })) : [];

            res.json({
                site,
                query: searchQuery,
                results
            });
        } catch (error) {
            next(error);
        }
    }
);

app.post(
    '/api/mercadopago/preference',
    [
        body('items')
            .isArray({ min: 1, max: 20 })
            .withMessage('Items debe tener entre 1 y 20 productos.'),
        body('items.*.title')
            .isString()
            .trim()
            .isLength({ min: 2, max: 100 })
            .withMessage('El título debe tener entre 2 y 100 caracteres.'),
        body('items.*.quantity')
            .isInt({ min: 1, max: 50 })
            .withMessage('La cantidad debe ser entre 1 y 50.'),
        body('items.*.unit_price')
            .isFloat({ min: 1 })
            .withMessage('El precio debe ser mayor a 0.')
    ],
    async (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        if (!mercadoPagoToken) {
            return res.status(500).json({ error: 'MP_ACCESS_TOKEN no configurado.' });
        }

        const preference = {
            items: req.body.items.map(item => ({
                title: item.title,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                currency_id: 'ARS'
            }))
        };

        try {
            const response = await axios.post(
                'https://api.mercadopago.com/checkout/preferences',
                preference,
                {
                    timeout: requestTimeout,
                    headers: {
                        Authorization: `Bearer ${mercadoPagoToken}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            res.json({
                id: response.data.id,
                init_point: response.data.init_point
            });
        } catch (error) {
            next(error);
        }
    }
);

app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
    const status = err.response ? err.response.status : 500;
    res.status(status).json({
        error: 'Error al consultar Mercado Libre',
        requestId: req.id
    });
});

app.listen(port, () => {
    console.log(`API escuchando en puerto ${port}`);
});
