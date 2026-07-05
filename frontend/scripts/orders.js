// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    const isAdmin = localStorage.getItem('is_admin') === 'true';

    if (!token) {
        window.location.href = 'index.html';
        return;
    }

    if (isAdmin) {
        window.location.href = 'admin.html';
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

        const response = await fetch(`${API_URL}/orders/me/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Ошибка загрузки заказов');

        const orders = await response.json();
        const container = document.getElementById('orders-container');

        if (orders.length === 0) {
            container.innerHTML = '<p>У вас пока нет заказов</p>';
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <span><strong>Заказ #${order.id}</strong></span>
                    <span class="order-status status-${order.status}">${statusLabels[order.status] || order.status}</span>
                </div>
                <div>
                    <p>Сумма: <strong>${order.price} ₽</strong></p>
                    <p>Количество: ${order.quantity} шт.</p>
                    <p>Ожидается: ${order.expected_at || 'Не указано'}</p>
                    <button class="btn btn-primary" onclick="window.location.href='product.html?id=${order.product_id}'" style="margin-top:8px;padding:6px 12px;font-size:12px;">
                        👁️ Посмотреть товар
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Ошибка загрузки заказов:', error);
        document.getElementById('orders-container').innerHTML = '<p style="color:#f87171;">Ошибка загрузки заказов</p>';
    }
}

// ===== NAVIGATION =====
function setupNavigation() {
    document.querySelectorAll('[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            const pages = {
                'catalog': 'client.html',
                'cart': 'cart.html',
                'purchases': 'purchases.html',
                'profile': 'profile.html'
            };
            if (pages[page]) {
                window.location.href = pages[page];
            }
        });
    });
}

// ===== LOGOUT =====
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token_type');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_phone');
    localStorage.removeItem('is_admin');
    window.location.href = 'index.html';
});