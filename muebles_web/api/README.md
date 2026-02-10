# API de Catálogo (Mercado Libre)

Esta API sirve como capa segura entre el front-end del catálogo y Mercado Libre.

## Requisitos
- Node.js 18+

## Configuración
1. Copiá las variables de entorno:
   ```bash
   cp .env.example .env
   ```
2. Ajustá `CORS_ORIGIN` con el dominio donde corre tu web.

## Scripts
```bash
npm install
npm run dev
```

## Endpoints
- `GET /api/health`
- `GET /api/mercadolibre/search?query=muebles&limit=8`
- `POST /api/mercadopago/preference`
  ```json
  {
    "items": [
      { "title": "Mesa de comedor", "quantity": 1, "unit_price": 120000 }
    ]
  }
  ```

## Seguridad incluida
- Helmet + HPP + límites de tamaño de payload.
- Rate limit por IP.
- CORS configurable por dominio.
- Validación de inputs y timeouts de red.
- Token de Mercado Pago vía `MP_ACCESS_TOKEN` (no se expone en el front-end).
