// ===== API CONFIG =====
const API_URL = 'http://localhost:8000';
let timerInterval = null;
let timerSeconds = 180;

// ===== DOM REFS =====
const verifyForm = document.getElementById('verify-form');
const codeInput = document.getElementById('verify-code');
const errorEl = document.getElementById('verify-error');
const resendBtn = document.getElementById('resend-btn');
const timerCount = document.getElementById('timer-count');

// ===== GET SESSION DATA =====
function getSessionData() {
    const phone = sessionStorage.getItem('phone_number');
    const password = sessionStorage.getItem('password');
    const action = sessionStorage.getItem('action') || 'login';
    return { phone, password, action };
}

function clearSession() {
    sessionStorage.removeItem('phone_number');
    sessionStorage.removeItem('password');
    sessionStorage.removeItem('action');
}

// ===== SHOW ERROR =====
function showError(message) {
    errorEl.textContent = message;
}

function clearError() {
    errorEl.textContent = '';
}

// ===== SET LOADING =====
function setLoading(isLoading) {
    const btn = verifyForm.querySelector('button[type="submit"]');
    if (btn) {
        btn.disabled = isLoading;
        btn.textContent = isLoading ? 'Проверка...' : 'Подтвердить';
    }
}

// ===== TIMER =====
function startTimer(seconds = 180) {
    timerSeconds = seconds;
    updateTimerDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timerSeconds--;
        updateTimerDisplay();
        if (timerSeconds <= 0) {
            clearInterval(timerInterval);
            resendBtn.disabled = false;
        }
    }, 1000);
}

function updateTimerDisplay() {
    const mins = Math.floor(timerSeconds / 60);
    const secs = timerSeconds % 60;
    timerCount.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ===== RESEND CODE =====
async function resendCode() {
    const { phone, password, action } = getSessionData();

    if (!phone) {
        showError('Сессия истекла. Попробуйте заново.');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return;
    }

    resendBtn.disabled = true;
    const endpoint = action === 'login' ? 'login' : 'registration';

    try {
        const requestBody = {
            phone_number: phone
        };

        if (action === 'register' && password) {
            requestBody.hashed_password = password;
        } else {
            requestBody.password = password || 'dummy_password';
        }

        const response = await fetch(`${API_URL}/users/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Не удалось отправить код повторно');
        }

        startTimer(180);
        clearError();
        alert('Код отправлен повторно!');

    } catch (error) {
        showError(error.message);
        resendBtn.disabled = false;
    }
}

// ===== VERIFY CODE =====
verifyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();
    setLoading(true);

    const code = codeInput.value.trim();
    const { phone, password, action } = getSessionData();

    if (!phone) {
        showError('Сессия истекла. Попробуйте заново.');
        setLoading(false);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return;
    }

    if (!password && action === 'register') {
        showError('Пароль не найден. Попробуйте зарегистрироваться заново.');
        setLoading(false);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
        return;
    }

    if (code.length !== 6) {
        showError('Введите 6-значный код');
        setLoading(false);
        return;
    }

    const endpoint = action === 'login' ? 'login/otp' : 'registration/otp';

    try {
        const requestBody = {
            phone_number: phone,
            code: code
        };

        if (action === 'register') {
            requestBody.hashed_password = password;
        }

        const response = await fetch(`${API_URL}/users/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Неверный код');
        }

        // ===== УСПЕХ! =====
        // ✅ Сохраняем только токен и роль
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('token_type', data.token_type);
        localStorage.setItem('is_admin', data.is_admin || false);

        // ❌ НЕ СОХРАНЯЕМ user_id отдельно — он внутри токена!
        // user_id будет извлекаться из токена на бэкенде

        clearSession();

        if (data.is_admin) {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'client.html';
        }

    } catch (error) {
        showError(error.message);
        setLoading(false);
    }
});

// ===== RESEND BUTTON =====
resendBtn.addEventListener('click', resendCode);

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    const { phone, action } = getSessionData();

    if (!phone) {
        window.location.href = 'index.html';
        return;
    }

    const msgEl = document.getElementById('verify-message');
    if (msgEl) {
        const actionText = action === 'login' ? 'входа' : 'регистрации';
        msgEl.textContent = `Код отправлен на номер ${phone} для ${actionText}`;
    }

    resendBtn.disabled = true;
    startTimer(180);
    codeInput.focus();
});