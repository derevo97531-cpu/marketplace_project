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

    // Если админ — перенаправляем на админ-панель
    if (isAdmin) {
        window.location.href = 'admin.html';
        return;
    }

    loadProfile();
    setupNavigation();
});

// ===== LOAD PROFILE =====
async function loadProfile() {
    try {
        const token = localStorage.getItem('access_token');

        const response = await fetch(`${API_URL}/profiles/me/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            if (response.status === 404) {
                // Профиль не найден (но он должен создаваться при регистрации)
                console.warn('Профиль не найден');
                return;
            }
            throw new Error('Ошибка загрузки профиля');
        }

        const data = await response.json();

        // Заполняем поля формы
        // Данные из таблицы profiles
        if (data.avatar_url) {
            document.getElementById('profile-avatar').src = data.avatar_url;
        }

        if (data.birth_date) {
            document.getElementById('profile-birth-date').value = data.birth_date;
        }

        // Данные из таблицы users (вложенный объект user_data)
        if (data.user_data) {
            document.getElementById('profile-username').value = data.user_data.username || '';
            document.getElementById('profile-email').value = data.user_data.email || '';
            document.getElementById('profile-phone').value = data.user_data.phone_number || '';
        }

    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
        showError('Ошибка загрузки профиля');
    }
}

// ===== UPDATE PROFILE =====
document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    clearMessages();

    const username = document.getElementById('profile-username').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const avatarUrl = document.getElementById('profile-avatar').src || null;
    const birthDate = document.getElementById('profile-birth-date').value || null;

    try {
        const token = localStorage.getItem('access_token');

        const response = await fetch(`${API_URL}/profiles/me/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                username: username || null,
                email: email || null,
                avatar_url: avatarUrl,
                birth_date: birthDate
            })
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || 'Ошибка обновления профиля');
        }

        showSuccess('Профиль успешно обновлён!');
        // Перезагружаем данные
        await loadProfile();

    } catch (error) {
        showError(error.message);
    }
});

// ===== UPLOAD AVATAR =====
document.getElementById('upload-avatar-btn')?.addEventListener('click', async () => {
    const fileInput = document.getElementById('avatar-input');
    const file = fileInput.files[0];

    if (!file) {
        showError('Выберите файл для загрузки');
        return;
    }

    // Проверка типа файла
    if (!file.type.startsWith('image/')) {
        showError('Пожалуйста, выберите изображение');
        return;
    }

    // Проверка размера (максимум 5 МБ)
    if (file.size > 5 * 1024 * 1024) {
        showError('Размер файла не должен превышать 5 МБ');
        return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
        const token = localStorage.getItem('access_token');

        const response = await fetch(`${API_URL}/profiles/me/avatar/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            },
            body: formData
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || 'Ошибка загрузки аватара');
        }

        const data = await response.json();
        document.getElementById('profile-avatar').src = data.avatar_url;
        fileInput.value = ''; // Очищаем input

        showSuccess('Аватар успешно загружен!');

    } catch (error) {
        showError(error.message);
    }
});

// ===== PREVIEW AVATAR =====
document.getElementById('avatar-input')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            document.getElementById('profile-avatar').src = event.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// ===== UI HELPERS =====
function showError(message) {
    const errorEl = document.getElementById('profile-error');
    const successEl = document.getElementById('profile-success');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
    if (successEl) {
        successEl.style.display = 'none';
    }
}

function showSuccess(message) {
    const errorEl = document.getElementById('profile-error');
    const successEl = document.getElementById('profile-success');
    if (successEl) {
        successEl.textContent = message;
        successEl.style.display = 'block';
    }
    if (errorEl) {
        errorEl.style.display = 'none';
    }
}

function clearMessages() {
    const errorEl = document.getElementById('profile-error');
    const successEl = document.getElementById('profile-success');
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.style.display = 'none';
    }
    if (successEl) {
        successEl.textContent = '';
        successEl.style.display = 'none';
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
                'purchases': 'purchases.html'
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