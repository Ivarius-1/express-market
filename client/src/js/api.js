/**
 * api.js — единственное место, где живут fetch-вызовы к бекенду.
 *
 * Бекенд принимает JSON и отдаёт { status, data?, message?, totalCost? }.
 * Куки (httpOnly) проставляются бекендом автоматически — credentials:'include'.
 *
 * Структура:
 *   userApi      — /reg  /auth  /logout
 *   categoryApi  — /categories
 *   productApi   — /products  /product
 *   basketApi    — /basket  /add-basket  /delete-basket
 */

const BASE = '/app'

// ─── Базовый хелпер ──────────────────────────────────
async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  const json = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(json.message || `HTTP ${res.status}`)
  }
  return json
}

// ─── Пользователи ────────────────────────────────────
// POST /reg    { login, password }  → { status, message }
// POST /auth   { login, password }  → { status, message }
// POST /logout (cookie)             → { status, message }

const userApi = {
  register(login, password) {
    return request('/reg', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
  },

  login(login, password) {
    return request('/auth', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    })
  },

  logout() {
    return request('/logout', { method: 'POST' })
  },
}

// ─── Категории ───────────────────────────────────────
// GET  /categories            → { status, data: [{id, name}] }
// POST /categories { name }   → { status }

const categoryApi = {
  getAll() {
    return request('/categories')
  },

  create(name) {
    return request('/categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    })
  },
}

// ─── Товары ──────────────────────────────────────────
// GET    /products[?categoryId=N]                       → { status, data: Product[] }
// POST   /product { name, description, price, amount, categoryId } → { status, message }
// PUT    /product { id, name, description, price, amount }         → { status, message }
// DELETE /product { id }                                           → { status, message }

const productApi = {
  getAll(params = {}) {
    const qs = new URLSearchParams()
    if (params.categoryId) qs.set('categoryId', params.categoryId)
    const query = qs.toString() ? '?' + qs : ''
    return request('/products' + query)
  },

  create({ name, description, price, amount, categoryId }) {
    return request('/product', {
      method: 'POST',
      body: JSON.stringify({ name, description, price, amount, categoryId }),
    })
  },

  update({ id, name, description, price, amount }) {
    return request('/product', {
      method: 'PUT',
      body: JSON.stringify({ id, name, description, price, amount }),
    })
  },

  remove(id) {
    return request('/product', {
      method: 'DELETE',
      body: JSON.stringify({ id }),
    })
  },
}

// ─── Корзина ─────────────────────────────────────────
// GET    /basket                              → { status, data: Basket, totalCost }
// POST   /add-basket    { productId, quantity } → { status, message }
// DELETE /delete-basket { basketItemId }        → { status, message }
//   ! бекенд принимает именно basketItemId (id строки BasketItem), не productId

const basketApi = {
  get() {
    return request('/basket')
  },

  add(productId, quantity = 1) {
    return request('/add-basket', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    })
  },

  // basketItemId — это BasketItem.id (приходит в данных корзины как item[].id)
  remove(basketItemId) {
    return request('/delete-basket', {
      method: 'DELETE',
      body: JSON.stringify({ basketItemId }),
    })
  },
}