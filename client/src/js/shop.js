/**
 * shop.js — логика pages/shop.html.
 *
 * Что делает:
 *  1. Загружает категории с бекенда → рисует боковую панель.
 *  2. Загружает товары (с фильтром по категории).
 *  3. Поиск по названию на стороне клиента (бекенд categoryId принимает,
 *     но search-параметра нет — фильтруем сами).
 *  4. Кнопка «В корзину» → POST /app/add-basket (только для залогиненных).
 *
 * Зависимости: api.js, auth.js
 */

document.addEventListener('DOMContentLoaded', () => {
  Auth.applyNavState()

  // Глобальное состояние страницы
  const state = {
    allProducts: [],       // все загруженные товары
    categoryId: null,      // выбранная категория (null = все)
    searchQuery: '',       // строка поиска
  }

  loadCategories(state)
  loadProducts(state)
  initSearch(state)
})

// ─── Категории ────────────────────────────────────────

async function loadCategories(state) {
  const list = document.getElementById('category-list')

  let categories
  try {
    // GET /app/categories → { status, data: [{id, name}] }
    const res = await categoryApi.getAll()
    categories = res.data || []
  } catch (err) {
    console.error('Ошибка загрузки категорий:', err)
    return
  }

  categories.forEach(cat => {
    const li  = document.createElement('li')
    const btn = document.createElement('button')
    btn.className    = 'cat-btn'
    btn.textContent  = cat.name
    btn.dataset.id   = cat.id
    li.appendChild(btn)
    list.appendChild(li)
  })

  // Делегируем клик по всему ul
  list.addEventListener('click', e => {
    const btn = e.target.closest('.cat-btn')
    if (!btn) return

    list.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')

    state.categoryId = btn.dataset.id || null
    loadProducts(state)
  })
}

// ─── Товары ───────────────────────────────────────────

async function loadProducts(state) {
  const grid = document.getElementById('product-grid')
  grid.innerHTML = '<p class="muted">Загрузка…</p>'

  try {
    // GET /app/products[?categoryId=N] → { status, data: Product[] }
    const params = state.categoryId ? { categoryId: state.categoryId } : {}
    const res = await productApi.getAll(params)
    state.allProducts = res.data || []
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--danger)">Ошибка: ${err.message}</p>`
    return
  }

  renderProducts(state)
}

function renderProducts(state) {
  const grid = document.getElementById('product-grid')

  // Фильтр по строке поиска (клиентская сторона)
  const query    = state.searchQuery.toLowerCase()
  const filtered = state.allProducts.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.description.toLowerCase().includes(query)
  )

  if (!filtered.length) {
    grid.innerHTML = '<p class="muted">Товары не найдены.</p>'
    return
  }

  grid.innerHTML = ''
  filtered.forEach(p => {
    const card = document.createElement('div')
    card.className = 'product-card'

    const inStock = p.amount > 0
    const isAuth  = Auth.isLoggedIn()

    card.innerHTML = `
      <h4>${esc(p.name)}</h4>
      <p class="desc">${esc(p.description)}</p>
      <span class="price">${p.price} ₽</span>
      <span class="stock">${inStock ? `В наличии: ${p.amount}` : 'Нет в наличии'}</span>
      ${isAuth
        ? `<button class="btn btn-add" data-id="${p.id}" ${!inStock ? 'disabled' : ''}>
             В корзину
           </button>`
        : `<a href="/" class="btn" style="font-size:.82rem">Войдите для покупки</a>`
      }
    `
    grid.appendChild(card)
  })

  // Обработчики «В корзину»
  grid.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = Number(btn.dataset.id)
      btn.disabled    = true
      btn.textContent = '…'

      try {
        // POST /app/add-basket { productId, quantity }
        await basketApi.add(id, 1)
        btn.textContent = '✓ Добавлено'
      } catch (err) {
        btn.textContent = 'Ошибка'
        console.error(err)
      }

      setTimeout(() => {
        btn.textContent = 'В корзину'
        btn.disabled    = false
      }, 2000)
    })
  })
}

// ─── Поиск (debounce 400 мс) ─────────────────────────

function initSearch(state) {
  const input = document.getElementById('search-input')
  let timer

  input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      state.searchQuery = input.value.trim()
      renderProducts(state)
    }, 400)
  })
}

// ─── Утилита ─────────────────────────────────────────

function esc(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}