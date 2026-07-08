// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    loadOrders();
    setupNavigation();
});

// ===== STATUS LABELS =====
const statusLabels = {
    'pending': '⏳ Ожидает оплаты',
    'paid': '💳 Оплачен',
    'processing': '🔄 Собирается',
    'shipped': '🚚 Отправлен',
    'ready_for_pickup': '📦 Готов к выдаче',
    'completed': '✅ Завершён',
    'cancelled': '❌ Отменён'
};

// ===== LOAD ORDERS =====
async function loadOrders() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/orders/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || 'Ошибка загрузки заказов');
        }

        const orders = await response.json();
        const container = document.getElementById('orders-container');

        if (orders.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:40px;color:#888;">У вас пока нет заказов</p>';
            return;
        }

        container.innerHTML = orders.map(order => {
            const statusClass = order.status || 'pending';
            const canEdit = canEditOrder(order.created_at);

            return `
                <div class="order-card" data-id="${order.id}">
                    <div class="order-header">
                        <span><strong>Заказ #${order.id}</strong></span>
                        <span class="order-status status-${statusClass}">${statusLabels[statusClass] || statusClass}</span>
                    </div>
                    <div class="order-body">
                        <img src="${order.image_url || '/static/images/placeholder.png'}" alt="Товар" onerror="this.src='/static/images/placeholder.png'">
                        <div class="order-details">
                            <p><strong>Сумма:</strong> ${order.price} ₽</p>
                            <p><strong>Количество:</strong> ${order.quantity} шт.</p>
                            <p><strong>Пункт выдачи:</strong> ${order.point_id || 'Не указан'}</p>
                            <p><strong>Ожидается:</strong> ${order.expected_at || 'Не указано'}</p>
                            <p><strong>Способ оплаты:</strong> ${order.payment || 'Не указан'}</p>
                            <p><strong>Дата заказа:</strong> ${formatDate(order.created_at)}</p>
                        </div>
                    </div>
                    <div class="order-actions">
                        <button class="btn btn-primary view-product-btn" data-product-id="${order.product_id || 1}">
                            👁️ Посмотреть товар
                        </button>
                        ${canEdit ? `
                            <button class="btn btn-secondary edit-order-btn" data-id="${order.id}">
                                ✏️ Изменить пункт выдачи
                            </button>
                        ` : ''}
                        ${canEdit ? `
                            <button class="btn btn-danger cancel-order-btn" data-id="${order.id}">
                                ❌ Отменить заказ
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        // ===== СОБЫТИЯ =====

        // Переход к товару
        document.querySelectorAll('.view-product-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const productId = btn.dataset.productId;
                window.location.href = `product.html?id=${productId}`;
            });
        });

        // Редактирование заказа (изменение пункта выдачи)
        document.querySelectorAll('.edit-order-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const orderId = parseInt(btn.dataset.id);
                await showEditOrderModal(orderId);
            });
        });

        // Отмена заказа
        document.querySelectorAll('.cancel-order-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const orderId = parseInt(btn.dataset.id);
                if (confirm('Вы уверены, что хотите отменить этот заказ?')) {
                    await cancelOrder(orderId);
                }
            });
        });

    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
        document.getElementById('orders-container').innerHTML = `
            <p class="error-message">${error.message || 'Ошибка загрузки заказов'}</p>
        `;
    }
}

// ===== CHECK IF ORDER CAN BE EDITED =====
function canEditOrder(createdAt) {
    if (!createdAt) return false;
    const created = new Date(createdAt);
    const now = new Date();
    const diffMinutes = (now - created) / (1000 * 60);
    return diffMinutes <= 10;
}

// ===== FORMAT DATE =====
function formatDate(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// ===== SHOW EDIT ORDER MODAL =====
async function showEditOrderModal(orderId) {
    try {
        const token = localStorage.getItem('access_token');

        // Загружаем пункты выдачи
        const pointsResponse = await fetch(`${API_URL}/point/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!pointsResponse.ok) throw new Error('Ошибка загрузки пунктов выдачи');

        const points = await pointsResponse.json();

        // Загружаем заказ
        const orderResponse = await fetch(`${API_URL}/orders/${orderId}/`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!orderResponse.ok) throw new Error('Ошибка загрузки заказа');

        const order = await orderResponse.json();

        // Создаём модальное окно
        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.id = 'edit-order-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal" id="close-modal-btn">&times;</span>
                <h2>✏️ Изменить заказ #${order.id}</h2>
                <div class="form-group">
                    <label for="edit-point-select">Пункт выдачи</label>
                    <select id="edit-point-select" style="width:100%;padding:10px;background:#0f0f1a;border:1px solid #2a2a42;border-radius:6px;color:#e0e0e0;">
                        ${points.map(p => `
                            <option value="${p.id}" ${p.id === order.point_id ? 'selected' : ''}>
                                ${p.address} (${p.working_hours || 'режим не указан'})
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div id="edit-error" class="error-message"></div>
                <div style="display:flex;gap:12px;margin-top:16px;">
                    <button id="save-edit-btn" class="btn btn-primary">Сохранить</button>
                    <button id="cancel-edit-btn" class="btn btn-secondary">Отмена</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // Закрытие
        const closeModal = () => modal.remove();
        document.getElementById('close-modal-btn').addEventListener('click', closeModal);
        document.getElementById('cancel-edit-btn').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === e.currentTarget) closeModal();
        });

        // Сохранение
        document.getElementById('save-edit-btn').addEventListener('click', async () => {
            const pointId = parseInt(document.getElementById('edit-point-select').value);
            const errorEl = document.getElementById('edit-error');
            errorEl.textContent = '';

            try {
                const response = await fetch(`${API_URL}/orders/${orderId}/`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ point_id: pointId })
                });

                if (!response.ok) {
                    const data = await response.json().catch(() => ({}));
                    throw new Error(data.detail || 'Ошибка обновления');
                }

                showNotification('✅ Пункт выдачи изменён!');
                closeModal();
                loadOrders();

            } catch (error) {
                errorEl.textContent = error.message;
            }
        });

    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'error');
    }
}

// ===== CANCEL ORDER =====
async function cancelOrder(orderId) {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/orders/${orderId}/`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.detail || 'Ошибка отмены заказа');
        }

        showNotification('✅ Заказ отменён');
        loadOrders();

    } catch (error) {
        showNotification('Ошибка: ' + error.message, 'error');
    }
}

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
    setTimeout(() => div.remove(), 4000);
}

// ===== NAVIGATION =====
function setupNavigation() {
    document.getElementById('catalog-btn')?.addEventListener('click', () => {
        window.location.href = 'client.html';
    });
    document.getElementById('cart-btn')?.addEventListener('click', () => {
        window.location.href = 'cart.html';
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
    .order-card {
        background: #1a1a2e;
        border-radius: 12px;
        padding: 20px;
        margin-bottom: 16px;
        border: 1px solid #2a2a42;
    }

    .order-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        flex-wrap: wrap;
        gap: 8px;
    }

    .order-header strong {
        color: #f0f0f0;
        font-size: 18px;
    }

    .order-status {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 14px;
        font-weight: 600;
    }

    .order-body {
        display: flex;
        gap: 16px;
        align-items: flex-start;
        margin-bottom: 16px;
    }

    .order-body img {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 8px;
        background: #0f0f1a;
        flex-shrink: 0;
    }

    .order-details {
        flex: 1;
    }

    .order-details p {
        color: #b0b0c8;
        margin: 4px 0;
        font-size: 14px;
    }

    .order-details strong {
        color: #e0e0e0;
    }

    .order-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        border-top: 1px solid #2a2a42;
        padding-top: 12px;
    }

    .order-actions .btn {
        width: auto;
        padding: 6px 16px;
        font-size: 14px;
    }

    .modal.active {
        display: flex !important;
    }

    .modal-content {
        max-width: 500px;
    }
`;
document.head.appendChild(style);