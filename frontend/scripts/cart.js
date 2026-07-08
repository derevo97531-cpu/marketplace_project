// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== DOM REFS =====
let selectedPointId = null;
let selectedPaymentMethod = null;

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    loadCart();
    loadPickupPoints();
    setupNavigation();
});

// ===== LOAD PICKUP POINTS =====
async function loadPickupPoints() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/point/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Ошибка загрузки пунктов выдачи');

        const points = await response.json();
        const select = document.getElementById('pickup-point');
        select.disabled = false;

        if (points.length === 0) {
            select.innerHTML = '<option value="">Нет доступных пунктов</option>';
            return;
        }

        select.innerHTML = `
            <option value="">Выберите пункт выдачи</option>
            ${points.map(p => `
                <option value="${p.id}">${p.address} (${p.working_hours || 'режим работы не указан'})</option>
            `).join('')}
        `;

        select.addEventListener('change', () => {
            selectedPointId = select.value ? parseInt(select.value) : null;
            updateCheckoutButton();
        });

        if (points.length > 0) {
            select.value = points[0].id;
            selectedPointId = points[0].id;
            updateCheckoutButton();
        }

    } catch (error) {
        console.error('Ошибка загрузки пунктов выдачи:', error);
        const select = document.getElementById('pickup-point');
        select.innerHTML = '<option value="">Ошибка загрузки</option>';
    }
}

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
            document.getElementById('pickup-point').disabled = true;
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
        updateCheckoutButton();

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

// ===== UPDATE CHECKOUT BUTTON =====
function updateCheckoutButton() {
    const checkoutBtn = document.getElementById('checkout-btn');
    const cartItems = document.querySelectorAll('.cart-item').length;

    if (cartItems === 0) {
        checkoutBtn.disabled = true;
        checkoutBtn.textContent = 'Корзина пуста';
        return;
    }

    if (!selectedPointId) {
        checkoutBtn.disabled = true;
        checkoutBtn.textContent = 'Выберите пункт выдачи';
        return;
    }

    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Оформить заказ';
}

// ===== UPDATE QUANTITY =====
async function updateQuantity(itemId, delta) {
    try {
        const token = localStorage.getItem('access_token');

        const getResponse = await fetch(`${API_URL}/deferred/${itemId}/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!getResponse.ok) throw new Error('Ошибка получения данных');

        const item = await getResponse.json();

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

// ============================================================
// 🆕 ВЫБОР СПОСОБА ОПЛАТЫ
// ============================================================

// ===== SHOW PAYMENT MODAL =====
function showPaymentModal() {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'payment-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <h2>💳 Выберите способ оплаты</h2>
                <p style="color:#b0b0c8;margin-bottom:20px;">
                    Выберите, как вы хотите оплатить заказ.
                </p>
                <div style="display:flex;flex-direction:column;gap:12px;">
                    <button id="payment-immediately" class="btn btn-primary">
                        💳 Оплатить сейчас
                    </button>
                    <button id="payment-on-receipt" class="btn btn-secondary">
                        💵 Оплатить при получении
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const closeModal = () => modal.remove();

        document.getElementById('payment-immediately').addEventListener('click', () => {
            closeModal();
            resolve('immediately');
        });

        document.getElementById('payment-on-receipt').addEventListener('click', () => {
            closeModal();
            resolve('on_receipt');
        });
    });
}

// ===== SHOW SUCCESS MODAL (заглушка для оплаты сейчас) =====
function showSuccessModal() {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'success-modal';
        modal.innerHTML = `
            <div class="modal-content" style="text-align:center;">
                <div style="font-size:72px;margin-bottom:16px;">✅</div>
                <h2>Заказ создан!</h2>
                <p style="color:#b0b0c8;margin:16px 0;">
                    Ваш заказ успешно создан. Вы будете перенаправлены на страницу заказов.
                </p>
                <button id="success-ok-btn" class="btn btn-primary">ОК</button>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('success-ok-btn').addEventListener('click', () => {
            modal.remove();
            resolve();
        });
    });
}

// ============================================================
// 🆕 ОФОРМЛЕНИЕ ЗАКАЗА
// ============================================================

// ===== CHECKOUT =====
document.getElementById('checkout-btn')?.addEventListener('click', async () => {
    const token = localStorage.getItem('access_token');

    if (!selectedPointId) {
        showNotification('Выберите пункт выдачи', 'error');
        return;
    }

    try {
        // 1. Получаем корзину
        const cartResponse = await fetch(`${API_URL}/deferred/me/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!cartResponse.ok) throw new Error('Ошибка загрузки корзины');

        const items = await cartResponse.json();

        if (items.length === 0) {
            showNotification('Корзина пуста', 'error');
            return;
        }

        // 2. 🆕 Показываем выбор способа оплаты
        const paymentMethod = await showPaymentModal();

        // 3. Если оплата сейчас — показываем заглушку
        if (paymentMethod === 'immediately') {
            await showSuccessModal();
        }

        // 4. Создаём заказы
        let createdOrders = 0;
        let errors = [];

        for (const item of items) {
            try {
                const orderResponse = await fetch(`${API_URL}/orders/from-deferred/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        deferred_id: item.id,
                        point_id: selectedPointId,
                        payment: paymentMethod
                    })
                });

                if (!orderResponse.ok) {
                    const errorData = await orderResponse.json().catch(() => ({}));
                    errors.push(`Товар #${item.product_id}: ${errorData.detail || 'Ошибка'}`);
                } else {
                    createdOrders++;
                }

            } catch (err) {
                errors.push(`Товар #${item.product_id}: ${err.message}`);
            }
        }

        if (createdOrders === 0 && errors.length > 0) {
            showNotification('Не удалось создать заказы: ' + errors.join('; '), 'error');
            return;
        }

        if (errors.length > 0) {
            showNotification(`Создано ${createdOrders} заказов. Ошибки: ${errors.join('; ')}`, 'warning');
        } else {
            showNotification(`✅ Создано ${createdOrders} заказов!`);
        }

        // 5. Переход к заказам
        setTimeout(() => {
            window.location.href = 'orders.html';
        }, 1500);

    } catch (error) {
        showNotification('Ошибка оформления заказа: ' + error.message, 'error');
    }
});

// ===== NOTIFICATION =====
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const colors = {
        success: '#22c55e',
        error: '#dc2626',
        warning: '#f59e0b'
    };

    const div = document.createElement('div');
    div.className = `notification ${type}`;
    div.textContent = message;
    div.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 8px;
        background: ${colors[type] || colors.success};
        color: white;
        font-weight: 600;
        z-index: 999;
        animation: fadeIn 0.3s ease;
        max-width: 400px;
    `;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 5000);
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

// ===== STYLES =====
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }

    #cart-summary {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        flex-wrap: wrap;
        gap: 20px;
        margin-top: 20px;
        padding: 20px;
        background: #1a1a2e;
        border-radius: 12px;
        border: 1px solid #2a2a42;
    }

    .summary-left {
        flex: 1;
    }

    .summary-right {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 250px;
    }

    .pickup-select {
        margin: 0;
    }

    .pickup-select select {
        width: 100%;
        padding: 10px 14px;
        background: #0f0f1a;
        border: 1px solid #2a2a42;
        border-radius: 6px;
        color: #e0e0e0;
        font-size: 14px;
        cursor: pointer;
    }

    .pickup-select select:focus {
        outline: none;
        border-color: #a78bfa;
    }

    .pickup-select select:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .pickup-select label {
        font-size: 14px;
        font-weight: 600;
        color: #b0b0c8;
        margin-bottom: 4px;
        display: block;
    }

    .summary-right .btn {
        width: 100%;
    }

    #cart-total {
        font-size: 20px;
        font-weight: 600;
        color: #a78bfa;
    }

    .notification.warning {
        background: #f59e0b;
    }

    /* Модальные окна */
    .modal {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        z-index: 1000;
        justify-content: center;
        align-items: center;
    }

    .modal.active {
        display: flex;
    }

    .modal-content {
        background: #1a1a2e;
        padding: 32px;
        border-radius: 12px;
        max-width: 400px;
        width: 90%;
        border: 1px solid #2a2a42;
    }

    .modal-content h2 {
        color: #a78bfa;
        margin-bottom: 8px;
    }
`;
document.head.appendChild(style);