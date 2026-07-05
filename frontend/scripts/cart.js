// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    loadCart();
    setupNavigation();
});

// ===== LOAD CART =====
async function loadCart() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/deferred/me/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Ошибка загрузки корзины');

        const items = await response.json();
        const container = document.getElementById('cart-items');
        const totalEl = document.getElementById('cart-total');
        const checkoutBtn = document.getElementById('checkout-btn');

        if (items.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:40px;color:#888;">Корзина пуста</p>';
            totalEl.textContent = 'Итого: 0 ₽';
            checkoutBtn.disabled = true;
            return;
        }

        let total = 0;
        container.innerHTML = items.map(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            return `
                <div class="cart-item" data-id="${item.id}" data-product-id="${item.product_id}">
                    <img src="${item.image_url}" alt="Товар" onerror="this.src='/static/images/placeholder.png'">
                    <div class="item-info">
                        <h4>Товар #${item.product_id}</h4>
                        <p class="item-price">${item.price} ₽ × ${item.quantity} = ${itemTotal} ₽</p>
                    </div>
                    <div class="item-controls">
                        <button class="decrease-qty" data-id="${item.id}">−</button>
                        <span class="qty">${item.quantity}</span>
                        <button class="increase-qty" data-id="${item.id}">+</button>
                        <button class="remove-btn" data-id="${item.id}">✕</button>
                    </div>
                </div>
            `;
        }).join('');

        totalEl.textContent = `Итого: ${total} ₽`;
        checkoutBtn.disabled = false;

        // Клик по товару → переход на страницу товара
        document.querySelectorAll('.cart-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.item-controls')) return;
                const productId = item.dataset.productId;
                window.location.href = `product.html?id=${productId}`;
            });
        });

        // +1
        document.querySelectorAll('.increase-qty').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                await updateQuantity(id, 1);
            });
        });

        // -1
        document.querySelectorAll('.decrease-qty').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                await updateQuantity(id, -1);
            });
        });

        // Удалить
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                await removeFromCart(id);
            });
        });

    } catch (error) {
        console.error('Ошибка:', error);
        document.getElementById('cart-items').innerHTML = '<p class="error-message">Ошибка загрузки корзины</p>';
    }
}

// ===== UPDATE QUANTITY =====
async function updateQuantity(itemId, delta) {
    try {
        const token = localStorage.getItem('access_token');

        // Получаем текущий элемент
        const getResponse = await fetch(`${API_URL}/deferred/${itemId}/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!getResponse.ok) throw new Error('Ошибка получения данных');

        const item = await getResponse.json();

        // Отправляем обновление
        const response = await fetch(`${API_URL}/deferred/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                product_id: item.product_id,
                price: item.price,
                image_url: item.image_url,
                quantity: delta > 0 ? 1 : -1
            })
        });

        if (!response.ok) throw new Error('Ошибка обновления');

        await loadCart();

    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'error');
    }
}

// ===== REMOVE FROM CART =====
async function removeFromCart(itemId) {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/deferred/${itemId}/`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Ошибка удаления');

        await loadCart();
        showNotification('Товар удалён из корзины');

    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'error');
    }
}

// ===== CHECKOUT =====
document.getElementById('checkout-btn')?.addEventListener('click', () => {
    showNotification('Оформление заказа будет доступно позже');
});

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
    document.getElementById('catalog-btn')?.addEventListener('click', () => {
        window.location.href = 'client.html';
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

const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);