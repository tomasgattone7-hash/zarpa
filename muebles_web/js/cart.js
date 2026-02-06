document.addEventListener('DOMContentLoaded', () => {

    /* --- Product Rendering --- */
    const productsContainer = document.getElementById('products-container');

    if (productsContainer) {
        renderProducts(products); // Initial render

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
                    renderProducts(products);
                } else {
                    const filtered = products.filter(p => p.category === category);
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
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        <i class="fas fa-plus"></i> Agregar
                    </button>
                </div>
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="product-price">$${product.price.toLocaleString()}</p>
                    <p class="product-desc">${product.description}</p>
                </div>
            `;
            productsContainer.appendChild(card);
        });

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
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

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
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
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
                            <button onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-item" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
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

/* --- Checkout (WhatsApp) --- */
const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) return alert('El carrito está vacío');

        let message = "Hola! Quiero realizar el siguiente pedido:%0A%0A";
        let total = 0;

        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            total += subtotal;
            message += `- ${item.quantity}x ${item.name} ($${subtotal.toLocaleString()})%0A`;
        });

        message += `%0A*Total Estimado: $${total.toLocaleString()}*`;

        window.open(`https://wa.me/5491100000000?text=${message}`, '_blank');
    });
}
