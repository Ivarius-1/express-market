/**
 * auth.js — управление клиентской сессией.
 *
 * Бекенд хранит сессию через httpOnly-куки (accessToken / refreshToken).
 * Фронтенд хранит только login в localStorage, чтобы:
 *   1. Отображать имя пользователя в навбаре.
 *   2. Показывать/скрывать ссылки «Корзина» и «Админ».
 *   3. Проверять, является ли текущий пользователь admin.
 *
 * Экспортируется глобальный объект Auth.
 */

const Auth = (() => {
  const STORAGE_KEY = 'shop_login'

  // ── Геттеры / сеттеры ────────────────────────
  function getLogin()      { return localStorage.getItem(STORAGE_KEY) }
  function setLogin(login) { localStorage.setItem(STORAGE_KEY, login) }
  function clear()         { localStorage.removeItem(STORAGE_KEY) }
  function isAdmin()       { return getLogin() === 'admin' }
  function isLoggedIn()    { return Boolean(getLogin()) }

  /**
   * Обновляет состояние навбара на текущей странице.
   * Должен вызываться в DOMContentLoaded каждой страницы.
   */
  function applyNavState() {
    const login = getLogin()

    const elUsername = document.getElementById('nav-username')
    const elLogout   = document.getElementById('btn-logout')
    const elBasket   = document.getElementById('nav-basket')
    const elAdmin    = document.getElementById('nav-admin')

    if (login) {
      if (elUsername) elUsername.textContent = login
      if (elLogout)   elLogout.classList.remove('hidden')
      if (elBasket)   elBasket.classList.remove('hidden')
      if (elAdmin && isAdmin()) elAdmin.classList.remove('hidden')
    }

    // Кнопка «Выйти» — один обработчик для всех страниц
    if (elLogout) {
      elLogout.addEventListener('click', async () => {
        try { await userApi.logout() } catch (_) { /* cookie всё равно удалятся */ }
        clear()
        window.location.href = '/'
      })
    }
  }

  return { getLogin, setLogin, clear, isAdmin, isLoggedIn, applyNavState }
})()