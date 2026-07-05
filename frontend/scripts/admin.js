// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK ADMIN =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');
    const isAdmin = localStorage.getItem('is_admin') === 'true';

    if (!token || !isAdmin) {
        window.location.href = 'index.html';
        return;
    }

    loadProducts();
});

// ===== LOAD PRODUCTS =====
async function loadProducts() {
    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/products/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Ошибка загрузки');

        const products = await response.json();
        const container = document.getElementById('admin-products-list');

        if (!container) return;

        if (products.length === 0) {
            container.innerHTML = '<p>Товаров пока нет</p>';
            return;
        }

        container.innerHTML = products.map(p => `
            <div class="admin-product-item">
                <span>${p.name} — ${p.price} ₽</span>
                <div class="actions">
                    <button class="delete-btn" onclick="deleteProduct(${p.id})">Удалить</button>
                </div>
            </div>
        `).join('');

    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        const container = document.getElementById('admin-products-list');
        if (container) {
            container.innerHTML = '<p style="color:#f87171;">Ошибка загрузки товаров</p>';
        }
    }
}

// ===== ADD PRODUCT =====
document.getElementById('add-product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById('admin-error');
    if (errorEl) errorEl.textContent = '';

    const name = document.getElementById('product-name').value;
    const description = document.getElementById('product-description').value;
    const price = parseInt(document.getElementById('product-price').value);
    const file = document.getElementById('product-image').files[0];
    const qualityControl = document.getElementById('product-quality')?.checked || false;

    if (!file) {
        if (errorEl) errorEl.textContent = 'Выберите изображение';
        return;
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price.toString());
    formData.append('file', file);
    formData.append('quality_control', qualityControl.toString());

    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/products/admin/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Ошибка добавления');
        }

        alert('Товар добавлен!');
        document.getElementById('add-product-form').reset();
        loadProducts();

    } catch (error) {
        if (errorEl) errorEl.textContent = error.message;
    }
});

// ===== DELETE PRODUCT =====
async function deleteProduct(id) {
    if (!confirm('Удалить этот товар?')) return;

    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/products/admin/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Ошибка удаления');

        alert('Товар удалён');
        loadProducts();

    } catch (error) {
        alert('Ошибка: ' + error.message);
    }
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