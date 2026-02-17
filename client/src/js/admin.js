/**
 * admin.js — логика pages/admin.html.
 *
 * Доступна только пользователю с логином 'admin'.
 *
 * Функции:
 *  — Создание категорий (POST /app/categories { name })
 *  — Просмотр списка категорий
 *  — Создание товара (POST /app/product { name, description, price, amount, categoryId })
 *  — Редактирование товара (PUT /app/product { id, name, description, price, amount })
 *  — Удаление товара (DELETE /app/product { id })
 *
 * Зависимости: api.js, auth.js
 */

document.addEventListener('DOMContentLoaded', () => {
  Auth.applyNavState()

  const panel   = document.getElementById('admin-panel')
  const blocked = document.getElementById('admin-blocked')

  // Проверяем, что текущий пользователь — admin
  if (!Auth.isAdmin()) {
    blocked.classList.remove('hidden')
    return
  }

  panel.classList.remove('hidden')

  // Состояние — id товара, который сейчас редактируется
  const editState = { productId: null }

  loadCategories(editState)
  loadProducts(editState)
  initCategoryForm(editState)
  initProductForm(editState)
})

// ════════════════════════════════════════════════
// КАТЕГОРИИ
// ════════════════════════════════════════════════

async function loadCategories(editState) {
  const list = document.getElementById('admin-category-list')

  try {
    // GET /app/categories → { status, data: [{id, name}] }
    const res = await categoryApi.getAll()
    const cats = res.data || []

    list.innerHTML = ''
    if (!cats.length) {
      list.innerHTML = '<li class="muted">Категорий пока нет</li>'
      return
    }
    cats.forEach(cat => {
      const li = document.createElement('li')
      li.textContent = cat.name
      list.appendChild(li)
    })

    // Также заполняем <select> в форме товара
    fillCategorySelect(cats)
  } catch (err) {
    list.innerHTML = `<li style="color:var(--danger)">Ошибка: ${err.message}</li>`
  }
}

function fillCategorySelect(cats) {
  const select = document.getElementById('product-category')
  // Сохраняем текущее выбранное значение
  const current = select.value

  select.innerHTML = '<option value="">— выберите —</option>'
  cats.forEach(cat => {
    const opt = document.createElement('option')
    opt.value       = cat.id
    opt.textContent = cat.name
    select.appendChild(opt)
  })

  // Восстанавливаем выбор (при перезагрузке списка)
  if (current) select.value = current
}

function initCategoryForm(editState) {
  const form    = document.getElementById('form-add-category')
  const nameEl  = document.getElementById('cat-name')
  const errorEl = document.getElementById('cat-error')

  form.addEventListener('submit', async e => {
    e.preventDefault()
    errorEl.textContent = ''

    const name = nameEl.value.trim()
    if (!name) return

    const btn = form.querySelector('button[type=submit]')
    btn.disabled = true

    try {
      // POST /app/categories { name } → { status }
      await categoryApi.create(name)
      nameEl.value = ''
      // Обновляем оба списка (теги + select)
      await loadCategories(editState)
    } catch (err) {
      errorEl.textContent = err.message
    } finally {
      btn.disabled = false
    }
  })
}

// ════════════════════════════════════════════════
// ТОВАРЫ
// ════════════════════════════════════════════════

async function loadProducts(editState) {
  const tbody = document.getElementById('admin-product-list')
  tbody.innerHTML = '<tr><td colspan="6" class="muted">Загрузка…</td></tr>'

  try {
    // GET /app/products → { status, data: Product[] }
    const res      = await productApi.getAll()
    const products = res.data || []

    tbody.innerHTML = ''

    if (!products.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="muted">Товаров пока нет</td></tr>'
      return
    }

    products.forEach(p => {
      renderProductRow(tbody, p, editState)
    })
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--danger)">Ошибка: ${err.message}</td></tr>`
  }
}

function renderProductRow(tbody, p, editState) {
  const tr = document.createElement('tr')
  tr.dataset.id = p.id

  tr.innerHTML = `
    <td>${p.id}</td>
    <td>${esc(p.name)}</td>
    <td>${p.price} ₽</td>
    <td>${p.amount}</td>
    <td>${p.categoryId}</td>
    <td>
      <div class="action-btns">
        <button class="btn btn-sm btn-edit" data-id="${p.id}">✏️ Изменить</button>
        <button class="btn btn-danger btn-sm btn-del" data-id="${p.id}">🗑 Удалить</button>
      </div>
    </td>
  `

  // Удалить товар
  tr.querySelector('.btn-del').addEventListener('click', async btn => {
    if (!confirm(`Удалить «${p.name}»?`)) return

    const el = btn.currentTarget
    el.disabled = true

    try {
      // DELETE /app/product { id }
      await productApi.remove(p.id)
      tr.remove()
    } catch (err) {
      alert('Ошибка удаления: ' + err.message)
      el.disabled = false
    }
  })

  // Заполнить форму для редактирования
  tr.querySelector('.btn-edit').addEventListener('click', () => {
    startEdit(p, editState)
  })

  tbody.appendChild(tr)
}

// ─── Форма создания / редактирования ─────────────────

function initProductForm(editState) {
  const form      = document.getElementById('form-product')
  const errorEl   = document.getElementById('product-error')
  const cancelBtn = document.getElementById('product-cancel-btn')

  // Кнопка «Отмена» — сброс формы
  cancelBtn.addEventListener('click', () => {
    resetForm(editState)
  })

  form.addEventListener('submit', async e => {
    e.preventDefault()
    errorEl.textContent = ''

    const name        = document.getElementById('product-name').value.trim()
    const description = document.getElementById('product-desc').value.trim()
    const price       = Number(document.getElementById('product-price').value)
    const amount      = Number(document.getElementById('product-amount').value)
    const categoryId  = Number(document.getElementById('product-category').value)

    if (!name || !description || !price || !categoryId) {
      errorEl.textContent = 'Заполните все поля'
      return
    }

    const btn = document.getElementById('product-submit-btn')
    btn.disabled = true

    try {
      if (editState.productId) {
        // PUT /app/product { id, name, description, price, amount }
        await productApi.update({
          id: editState.productId,
          name,
          description,
          price,
          amount,
        })
      } else {
        // POST /app/product { name, description, price, amount, categoryId }
        await productApi.create({ name, description, price, amount, categoryId })
      }

      resetForm(editState)
      await loadProducts(editState)
    } catch (err) {
      errorEl.textContent = err.message
    } finally {
      btn.disabled = false
    }
  })
}

// Перевести форму в режим редактирования
function startEdit(product, editState) {
  editState.productId = product.id

  document.getElementById('product-name').value      = product.name
  document.getElementById('product-desc').value      = product.description
  document.getElementById('product-price').value     = product.price
  document.getElementById('product-amount').value    = product.amount
  document.getElementById('product-category').value  = product.categoryId

  document.getElementById('form-product-title').textContent = `Редактирование: ${product.name}`
  document.getElementById('product-submit-btn').textContent = 'Сохранить'
  document.getElementById('product-cancel-btn').classList.remove('hidden')

  // Прокрутить к форме
  document.getElementById('form-product').scrollIntoView({ behavior: 'smooth' })
}

// Сброс формы в режим «создание»
function resetForm(editState) {
  editState.productId = null

  document.getElementById('form-product').reset()
  document.getElementById('form-product-title').textContent = 'Новый товар'
  document.getElementById('product-submit-btn').textContent = 'Создать'
  document.getElementById('product-cancel-btn').classList.add('hidden')
  document.getElementById('product-error').textContent = ''
}

// ─── Утилита ─────────────────────────────────────────

function esc(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}