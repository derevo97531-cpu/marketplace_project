// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== LOAD CATEGORIES =====
async function loadCategories() {
    const list = document.getElementById('categories-list');
    if (!list) return;

    try {
        const token = localStorage.getItem('access_token');
        const response = await fetch(`${API_URL}/category/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) throw new Error('Ошибка загрузки категорий');

        const categories = await response.json();

        if (categories.length === 0) {
            list.innerHTML = '<p>Категорий пока нет</p>';
            return;
        }

        list.innerHTML = categories.map(c => `
            <div class="category-item" style="padding:8px 0;border-bottom:1px solid #2a2a42;">
                <strong>${c.name}</strong>
                ${c.description ? `<p style="color:#888;font-size:14px;">${c.description}</p>` : ''}
            </div>
        `).join('');

    } catch (error) {
        console.error('Ошибка загрузки категорий:', error);
        list.innerHTML = '<p style="color:#f87171;">Ошибка загрузки категорий</p>';
    }
}

// ===== ФУНКЦИЯ ЗАКРЫТИЯ =====
function closeCategoriesModal() {
    const modal = document.getElementById('categories-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// ===== ЗАКРЫТИЕ ПО КРЕСТИКУ =====
document.querySelector('.close-modal')?.addEventListener('click', closeCategoriesModal);

// ===== ЗАКРЫТИЕ ПО КЛИКУ НА ФОН =====
document.getElementById('categories-modal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeCategoriesModal();
    }
});

// ===== ЗАКРЫТИЕ ПО ESC =====
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCategoriesModal();
    }
});

// ===== ФУНКЦИЯ ОТКРЫТИЯ =====
function openCategoriesModal() {
    const modal = document.getElementById('categories-modal');
    if (modal) {
        modal.classList.add('active');
        loadCategories();
    }
}

window.openCategoriesModal = openCategoriesModal;