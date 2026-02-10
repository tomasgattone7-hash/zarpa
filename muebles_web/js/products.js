const defaultProducts = [
    {
        id: 1,
        name: "Escritorio Home Office",
        category: "oficina",
        price: 150000,
        image: "assets/melamine_desk.png",
        description: "Escritorio blanco con cajonera acabado roble. 120x60cm."
    },
    {
        id: 2,
        name: "Placard Vestidor",
        category: "dormitorio",
        price: 450000,
        image: "assets/closet.svg",
        description: "Placard interior completo con cajonera y barrales. 200x240cm."
    },
    {
        id: 3,
        name: "Mesa de TV Flotante",
        category: "living",
        price: 95000,
        image: "assets/tv_unit.svg",
        description: "Panel de TV con estante flotante para decos. 160cm de ancho."
    },
    {
        id: 4,
        name: "Bajo Mesada Moderno",
        category: "cocina",
        price: 220000,
        image: "assets/kitchen.svg",
        description: "Módulo bajo mesada de 1.40m con 3 cajones y 2 puertas."
    },
    {
        id: 5,
        name: "Biblioteca Nórdica",
        category: "living",
        price: 110000,
        image: "assets/library.svg",
        description: "Estantería abierta estilo escandinavo. Blanco y Paraíso."
    },
    {
        id: 6,
        name: "Escritorio Gamer",
        category: "oficina",
        price: 180000,
        image: "assets/desk_gamer.svg",
        description: "Escritorio amplio negro mate con pasacables."
    }
];

let catalogProducts = [...defaultProducts];

const getApiBase = () => {
    const body = document.querySelector('body');
    const base = body ? body.dataset.apiBase : '';
    return base || '';
};

const createTimeoutController = (timeoutMs = 5000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    return { controller, timer };
};

const normalizeMercadoLibreProducts = (items) => items.map(item => ({
    id: item.id,
    name: item.title,
    category: 'mercadolibre',
    price: item.price,
    image: item.thumbnail,
    description: item.condition === 'new' ? 'Nuevo en Mercado Libre' : 'Usado en Mercado Libre',
    source: 'mercadolibre',
    link: item.permalink
}));

const updateCatalogProducts = (products) => {
    catalogProducts = products.length ? products : [...defaultProducts];
    window.catalogProducts = catalogProducts;
    document.dispatchEvent(new CustomEvent('catalog:updated', { detail: { products: catalogProducts } }));
};

const fetchCatalogProducts = async (query) => {
    const apiBase = getApiBase();
    const endpoint = `${apiBase}/api/mercadolibre/search?query=${encodeURIComponent(query)}&limit=8`;
    const { controller, timer } = createTimeoutController();

    try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }
        const data = await response.json();
        const normalized = normalizeMercadoLibreProducts(data.results || []);
        updateCatalogProducts(normalized);
        return normalized;
    } catch (error) {
        updateCatalogProducts(defaultProducts);
        return defaultProducts;
    } finally {
        clearTimeout(timer);
    }
};

const setupCatalogSearch = () => {
    const searchInput = document.getElementById('catalog-search-input');
    const searchBtn = document.getElementById('catalog-search-btn');

    if (!searchInput || !searchBtn) return;

    const executeSearch = () => {
        const value = searchInput.value.trim();
        if (!value) return;
        fetchCatalogProducts(value);
    };

    searchBtn.addEventListener('click', executeSearch);
    searchInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            executeSearch();
        }
    });
};

window.catalogProducts = catalogProducts;
window.fetchCatalogProducts = fetchCatalogProducts;

window.addEventListener('DOMContentLoaded', () => {
    const defaultQuery = document.body.dataset.mercadoQuery || 'muebles a medida';
    fetchCatalogProducts(defaultQuery);
    setupCatalogSearch();
});
