document.addEventListener('DOMContentLoaded', () => {

    /* --- Product Rendering --- */
    const productsContainer = document.getElementById('products-container');
    let currentProducts = window.catalogProducts || [];

    if (productsContainer) {
        renderProducts(currentProducts); // Initial render

        document.addEventListener('catalog:updated', (event) => {
            currentProducts = event.detail.products;
            renderProducts(currentProducts);
        });

        // Filters
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Style updates
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filtering logic
                const category = btn.getAttribute('data-filter');
                if (category === 'all') {
                    renderProducts(currentProducts);
                } else {
                    const filtered = currentProducts.filter(p => p.category === category);
                    renderProducts(filtered);
                }
            });
        });
    }

    function renderProducts(items) {
        productsContainer.innerHTML = '';
        items.forEach(product => {
            const card = document.createElement('div');
            card.classList.add('product-card', 'reveal-up');
            card.innerHTML = `
                <div class="product-img-box">
                    <img src="${product.image}" alt="${product.name}">
                    <button class="add-to-cart-btn" onclick="addToCart('${product.id}')">
                        <i class="fas fa-plus"></i> Agregar
                    </button>
                </div>
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="product-price">$${product.price.toLocaleString()}</p>
                    <p class="product-desc">${product.description}</p>
                    ${product.link ? `<a class="product-link" href="${product.link}" target="_blank" rel="noopener">Ver en Mercado Libre</a>` : ''}
                </div>
            `;
            productsContainer.appendChild(card);
        });

        if (!items.length) {
            productsContainer.innerHTML = '<p class="empty-catalog">No hay resultados para esta búsqueda.</p>';
        }

        // Trigger animations for new elements
        setTimeout(() => {
            document.querySelectorAll('.product-card').forEach(el => el.classList.add('active'));
        }, 100);
    }
});

/* --- Cart Logic --- */
let cart = JSON.parse(localStorage.getItem('myCart')) || [];
updateCartUI();

function addToCart(productId) {
    const product = (window.catalogProducts || []).find(p => String(p.id) === String(productId));
    if (!product) return;
    const existingItem = cart.find(item => String(item.id) === String(productId));

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    openCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => String(item.id) !== String(productId));
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => String(item.id) === String(productId));
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

function saveCart() {
    localStorage.setItem('myCart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update Badge
    const cartCount = document.querySelector('.cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) cartCount.innerText = totalItems;

    // Update Sidebar List
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');

    if (cartItemsContainer) {
        cartItemsContainer.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Tu carrito está vacío</div>';
        } else {
            cart.forEach(item => {
                total += item.price * item.quantity;
                const itemEl = document.createElement('div');
                itemEl.classList.add('cart-item');
                itemEl.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-details">
                        <h5>${item.name}</h5>
                        <p>$${item.price.toLocaleString()}</p>
                        <div class="quantity-controls">
                            <button onclick="updateQuantity('${item.id}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity('${item.id}', 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-item" onclick="removeFromCart('${item.id}')"><i class="fas fa-trash"></i></button>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        if (cartTotalPrice) cartTotalPrice.innerText = '$' + total.toLocaleString();
    }
}

/* --- Cart Sidebar Toggle --- */
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartToggle = document.getElementById('cart-toggle');
const closeCart = document.getElementById('close-cart');

function openCart() {
    if (cartSidebar) {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
    }
}

function closeCartFunc() {
    if (cartSidebar) {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
    }
}

if (cartToggle) cartToggle.addEventListener('click', openCart);
if (closeCart) closeCart.addEventListener('click', closeCartFunc);
if (cartOverlay) cartOverlay.addEventListener('click', closeCartFunc);

const getApiBase = () => {
    const body = document.querySelector('body');
    const base = body ? body.dataset.apiBase : '';
    return base || '';
};

/* --- Checkout (Mercado Pago) --- */
const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', async () => {
        if (cart.length === 0) return alert('El carrito está vacío');

        const apiBase = getApiBase();
        const items = cart.map(item => ({
            title: item.name,
            quantity: item.quantity,
            unit_price: Number(item.price)
        }));

        try {
            const response = await fetch(`${apiBase}/api/mercadopago/preference`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items })
            });

            if (!response.ok) {
                throw new Error('No se pudo iniciar el pago.');
            }

            const data = await response.json();
            if (!data.init_point) {
                throw new Error('Respuesta inválida de Mercado Pago.');
            }

            window.location.href = data.init_point;
        } catch (error) {
            alert('No pudimos iniciar el pago. Intentá nuevamente.');
        }
    });
}
