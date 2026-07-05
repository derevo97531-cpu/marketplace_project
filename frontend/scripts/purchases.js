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

    loadPurchases();
    setupNavigation();
});

// ===== STATUS LABELS =====
const statusLabels = {
    'purchased': '✅ Куплено',
    'rejected': '❌ Отказ',
    'returned': '🔄 Возврат'
};

// ===== LOAD PURCHASES =====
async function loadPurchases() {
    try {
        const token = localStorage.getItem('access_token');

        const response = await fetch(`${API_URL}/deliveries/me/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Ошибка загрузки покупок');

        const purchases = await response.json();
        const container = document.getElementById('purchases-container');

        if (purchases.length === 0) {
            container.innerHTML = '<p>У вас пока нет покупок</p>';
            return;
        }

        container.innerHTML = purchases.map(p => `
            <div class="purchase-item">
                <img src="${p.image_url}" alt="Товар" onerror="this.src='/static/images/placeholder.png'">
                <div>
                    <h4>Товар #${p.product_id}</h4>
                    <p>${p.price} ₽ × ${p.quantity} = ${p.price * p.quantity} ₽</p>
                    <p style="font-size:14px;">Заказ #${p.order_id}</p>
                </div>
                <div>
                    <span class="status-${p.status}">${statusLabels[p.status] || p.status}</span>
                    <button class="btn btn-primary" onclick="window.location.href='product.html?id=${p.product_id}'" style="margin-top:8px;padding:4px 12px;font-size:12px;">
                        👁️
                    </button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Ошибка загрузки покупок:', error);
        document.getElementById('purchases-container').innerHTML = '<p style="color:#f87171;">Ошибка загрузки покупок</p>';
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
                'orders': 'orders.html',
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