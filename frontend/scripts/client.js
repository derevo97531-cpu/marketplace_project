// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    loadProducts();
    setupNavigation();
});

// ===== LOAD PRODUCTS =====
async function loadProducts() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/products/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Ошибка загрузки');

        const products = await response.json();
        const grid = document.getElementById('products-grid');

        if (products.length === 0) {
            grid.innerHTML = '<p>Товаров пока нет</p>';
            return;
        }

        grid.innerHTML = products.map(p => `
            <div class="product-card" data-id="${p.id}">
                <img src="${p.image_url}" alt="${p.name}" onerror="this.src='/static/images/placeholder.png'">
                <h3>${p.name}</h3>
                <p class="price">${p.price} ₽</p>
                <button class="add-to-cart" data-id="${p.id}" data-price="${p.price}" data-image="${p.image_url}">
                    В корзину
                </button>
            </div>
        `).join('');

        document.querySelectorAll('.product-card img').forEach(img => {
            img.addEventListener('load', function() {
                this.classList.add('loaded');
            });
            if (img.complete) {
                img.classList.add('loaded');
            }
        });

        document.querySelectorAll('.product-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.classList.contains('add-to-cart')) return;
                const id = card.dataset.id;
                window.location.href = `product.html?id=${id}`;
            });
        });

        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const productId = parseInt(btn.dataset.id);
                const price = parseInt(btn.dataset.price);
                const imageUrl = btn.dataset.image;
                await addToCart(productId, price, imageUrl);
            });
        });

    } catch (error) {
        console.error('Ошибка:', error);
        document.getElementById('products-grid').innerHTML = '<p class="error-message">Ошибка загрузки товаров</p>';
    }
}

// ===== ADD TO CART =====
async function addToCart(productId, price, imageUrl) {
    try {
        const token = localStorage.getItem('access_token');

        // ✅ user_id НЕ передаём — бэкенд берёт из токена!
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
        const btn = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
        if (btn) {
            btn.textContent = `В корзине: ${data.quantity}`;
            btn.style.background = '#22c55e';
        }

        showNotification('Товар добавлен в корзину!');

    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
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
    document.getElementById('cart-btn')?.addEventListener('click', () => {
        window.location.href = 'cart.html';
    });
    document.getElementById('orders-btn')?.addEventListener('click', () => {
        window.location.href = 'orders.html';
    });
    document.getElementById('profile-btn')?.addEventListener('click', () => {
        window.location.href = 'profile.html';
    });
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = 'index.html';
    });
}

// ===== STYLES FOR NOTIFICATION =====
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);