// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';

// ===== DOM REFS =====
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const tabs = document.querySelectorAll('.tab');

// ===== UTILITY FUNCTIONS =====
function showError(formId, message) {
    const errorEl = document.getElementById(`${formId}-error`);
    if (errorEl) {
        errorEl.textContent = message;
    }
}

function clearError(formId) {
    showError(formId, '');
}

function setLoading(formId, isLoading) {
    const form = document.getElementById(formId);
    if (!form) {
        console.warn('Форма не найдена:', formId);
        return;
    }
    const btn = form.querySelector('.btn');
    if (btn) {
        btn.disabled = isLoading;
        const text = isLoading ? 'Загрузка...' : (formId === 'login' ? 'Войти' : 'Зарегистрироваться');
        btn.textContent = text;
    }
}

function saveToSession(data) {
    sessionStorage.setItem('phone_number', data.phone_number);
    sessionStorage.setItem('action', data.action || 'login');
    if (data.password) {
        sessionStorage.setItem('password', data.password);
    }
}

// ===== TAB SWITCHING =====
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const tabName = tab.dataset.tab;
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        document.getElementById(`${tabName}-form`).classList.add('active');
        clearError(tabName);
    });
});

// ===== LOGIN =====
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError('login');
    setLoading('login', true);

    const phone = document.getElementById('login-phone').value.trim();
    const password = document.getElementById('login-password').value.trim();

    if (!phone || !password) {
        showError('login', 'Заполните все поля');
        setLoading('login', false);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone_number: phone, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Ошибка входа');
        }

        saveToSession({ phone_number: phone, action: 'login' });
        window.location.href = 'verify.html';

    } catch (error) {
        showError('login', error.message);
    } finally {
        setLoading('login', false);
    }
});

// ===== REGISTRATION =====
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError('register');
    setLoading('register', true);

    const phone = document.getElementById('register-phone').value.trim();
    const password = document.getElementById('register-password').value.trim();

    if (!phone || !password) {
        showError('register', 'Заполните все поля');
        setLoading('register', false);
        return;
    }

    if (password.length < 8) {
        showError('register', 'Пароль должен содержать минимум 8 символов');
        setLoading('register', false);
        return;
    }

    try {
        // ✅ Отправляем hashed_password как требует RegistrationForm
        const response = await fetch(`${API_URL}/users/registration`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                phone_number: phone,
                hashed_password: password  // ← Отправляем как hashed_password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Ошибка регистрации');
        }

        saveToSession({
            phone_number: phone,
            password: password,
            action: 'register'
        });
        window.location.href = 'verify.html';

    } catch (error) {
        showError('register', error.message);
    } finally {
        setLoading('register', false);
    }
});