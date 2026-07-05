// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    if (!productId) {
        window.location.href = 'client.html';
        return;
    }
    loadProduct();
    setupNavigation();
});

// ===== LOAD PRODUCT =====
async function loadProduct() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/products/${productId}/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Товар не найден');

        const product = await response.json();
        const container = document.getElementById('product-detail');

        const cartQuantity = await getCartQuantity(productId);

        container.innerHTML = `
            <div class="product-detail">
                <img src="${product.image_url}" alt="${product.name}" onerror="this.src='/static/images/placeholder.png'">
                <div class="info">
                    <h2>${product.name}</h2>
                    <p class="price">${product.price} ₽</p>
                    <p class="description">${product.description || 'Описание отсутствует'}</p>
                    <div class="cart-control">
                        <button id="add-to-cart-btn" class="btn btn-primary">
                            ${cartQuantity > 0 ? `В корзине: ${cartQuantity}` : 'В корзину'}
                        </button>
                        ${cartQuantity > 0 ? `<span class="quantity-display">${cartQuantity}</span>` : ''}
                    </div>
                </div>
            </div>
        `;

        const addBtn = document.getElementById('add-to-cart-btn');
        addBtn.addEventListener('click', async () => {
            await addToCart(product.id, product.price, product.image_url);
        });

    } catch (error) {
        document.getElementById('product-detail').innerHTML = `
            <p class="error-message">Ошибка: ${error.message}</p>
            <button onclick="window.location.href='client.html'" class="btn btn-secondary">← Назад</button>
        `;
    }
}

// ===== GET CART QUANTITY =====
async function getCartQuantity(productId) {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/deferred/me/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) return 0;
        const items = await response.json();
        const item = items.find(i => i.product_id === parseInt(productId));
        return item ? item.quantity : 0;
    } catch (error) {
        return 0;
    }
}

// ===== ADD TO CART =====
async function addToCart(productId, price, imageUrl) {
    try {
        const token = localStorage.getItem('access_token');

        // ✅ user_id НЕ передаём
        const response = await fetch(`${API_URL}/deferred/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                product_id: productId,
                price: price,
                image_url: imageUrl,
                quantity: 1
            })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || 'Ошибка добавления');
        }

        const data = await response.json();
        const btn = document.getElementById('add-to-cart-btn');
        btn.textContent = `В корзине: ${data.quantity}`;
        btn.style.background = '#22c55e';

        let display = document.querySelector('.quantity-display');
        if (!display) {
            const control = document.querySelector('.cart-control');
            display = document.createElement('span');
            display.className = 'quantity-display';
            control.appendChild(display);
        }
        display.textContent = data.quantity;

        showNotification(`Товар добавлен в корзину (${data.quantity} шт.)`);

    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'error');
    }
}

// ===== NOTIFICATION =====
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    const div = document.createElement('div');
    div.className = `notification ${type}`;
    div.textContent = message;
    div.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 8px;
        background: ${type === 'error' ? '#dc2626' : '#22c55e'};
        color: white;
        font-weight: 600;
        z-index: 999;
        animation: fadeIn 0.3s ease;
    `;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// ===== NAVIGATION =====
function setupNavigation() {
    document.getElementById('back-btn')?.addEventListener('click', () => {
        window.location.href = 'client.html';
    });
    document.getElementById('cart-btn')?.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });
}

const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);