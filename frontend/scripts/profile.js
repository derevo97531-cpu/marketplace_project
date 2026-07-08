// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== CHECK AUTH =====
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('access_token');

    if (!token) {
        window.location.href = 'index.html';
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
                // Профиль ещё не создан (но у тебя создаётся при регистрации)
                console.warn('Профиль не найден');
                return;
            }
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || 'Ошибка загрузки профиля');
        }

        const profile = await response.json();

        // Заполняем поля формы
        if (profile.avatar_url) {
            document.getElementById('profile-avatar').src = profile.avatar_url;
        }

        if (profile.birth_date) {
            document.getElementById('profile-birth-date').value = profile.birth_date;
        }

        if (profile.user_data) {
            document.getElementById('profile-username').value = profile.user_data.username || '';
            document.getElementById('profile-email').value = profile.user_data.email || '';
            document.getElementById('profile-phone').value = profile.user_data.phone_number || '';
        }

    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
        showError('Не удалось загрузить профиль. Пожалуйста, обновите страницу.');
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

        // ✅ Если ответ не OK — пытаемся получить детали ошибки
        if (!response.ok) {
            let errorMessage = 'Ошибка обновления профиля';
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch (e) {
                // Если ответ не JSON (например, 500 Internal Server Error)
                if (response.status === 500) {
                    errorMessage = 'Внутренняя ошибка сервера. Пожалуйста, попробуйте позже.';
                } else if (response.status === 400) {
                    errorMessage = 'Неверные данные. Проверьте email и другие поля.';
                } else if (response.status === 401) {
                    errorMessage = 'Сессия истекла. Пожалуйста, войдите заново.';
                    localStorage.removeItem('access_token');
                    window.location.href = 'index.html';
                    return;
                } else if (response.status === 409) {
                    errorMessage = 'Этот email уже используется другим пользователем.';
                } else {
                    errorMessage = `Ошибка ${response.status}: ${response.statusText}`;
                }
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        showSuccess('Профиль успешно обновлён!');

        // Обновляем отображение данных
        if (data.avatar_url) {
            document.getElementById('profile-avatar').src = data.avatar_url;
        }
        if (data.user_data) {
            document.getElementById('profile-username').value = data.user_data.username || '';
            document.getElementById('profile-email').value = data.user_data.email || '';
        }

    } catch (error) {
        console.error('Ошибка обновления профиля:', error);
        showError(error.message || 'Не удалось обновить профиль. Попробуйте позже.');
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

    if (!file.type.startsWith('image/')) {
        showError('Пожалуйста, выберите изображение');
        return;
    }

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
            let errorMessage = 'Ошибка загрузки аватара';
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorMessage;
            } catch (e) {
                if (response.status === 500) {
                    errorMessage = 'Внутренняя ошибка сервера. Попробуйте позже.';
                } else if (response.status === 413) {
                    errorMessage = 'Файл слишком большой. Максимальный размер — 5 МБ.';
                }
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        document.getElementById('profile-avatar').src = data.avatar_url;
        fileInput.value = '';
        showSuccess('Аватар успешно загружен!');

    } catch (error) {
        console.error('Ошибка загрузки аватара:', error);
        showError(error.message || 'Не удалось загрузить аватар');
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
        errorEl.style.color = '#f87171';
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
        successEl.style.color = '#22c55e';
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