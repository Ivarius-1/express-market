/**
 * app.js — логика index.html.
 * Отвечает за вкладки «Войти» / «Регистрация» и отправку форм.
 *
 * Зависимости (подключены выше в index.html): api.js, auth.js
 */

document.addEventListener('DOMContentLoaded', () => {
  Auth.applyNavState()

  // Если пользователь уже залогинен — отправляем в каталог
  if (Auth.isLoggedIn()) {
    window.location.href = '/pages/shop.html'
    return
  }

  initTabs()
  initLoginForm()
  initRegisterForm()
})

// ─── Вкладки «Войти» / «Регистрация» ─────────────────

function initTabs() {
  const tabs     = document.querySelectorAll('.tab')
  const contents = document.querySelectorAll('.tab-content')

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'))
      contents.forEach(c => c.classList.remove('active'))

      tab.classList.add('active')
      document.getElementById('form-' + tab.dataset.tab).classList.add('active')
    })
  })
}

// ─── Форма входа ──────────────────────────────────────

function initLoginForm() {
  const form     = document.getElementById('form-login')
  const errorEl  = document.getElementById('login-error')

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    errorEl.textContent = ''

    const login    = document.getElementById('login-username').value.trim()
    const password = document.getElementById('login-password').value

    const btn = form.querySelector('button[type=submit]')
    btn.disabled = true

    try {
      // POST /app/auth → { status: true, message: 'Successful login' }
      await userApi.login(login, password)
      Auth.setLogin(login)
      window.location.href = '/pages/shop.html'
    } catch (err) {
      errorEl.textContent = err.message
    } finally {
      btn.disabled = false
    }
  })
}

// ─── Форма регистрации ────────────────────────────────

function initRegisterForm() {
  const form    = document.getElementById('form-register')
  const errorEl = document.getElementById('reg-error')

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    errorEl.textContent = ''

    const login    = document.getElementById('reg-username').value.trim()
    const password = document.getElementById('reg-password').value

    const btn = form.querySelector('button[type=submit]')
    btn.disabled = true

    try {
      // POST /app/reg → { status: true, message: 'Create user' }
      await userApi.register(login, password)
      // Автоматически входим после регистрации
      await userApi.login(login, password)
      Auth.setLogin(login)
      window.location.href = '/pages/shop.html'
    } catch (err) {
      errorEl.textContent = err.message
    } finally {
      btn.disabled = false
    }
  })
}