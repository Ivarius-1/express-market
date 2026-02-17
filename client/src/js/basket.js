/**
 * basket.js — логика pages/basket.html.
 *
 * Бекенд (basketController.getBasket) возвращает:
 *   { status, data: { id, userId, item: [ { id, basketId, productId, quantity, product: {...} } ] }, totalCost }
 * При пустой корзине: { status, data: [], totalCost: 0 }
 *
 * Бекенд (basketController.removeFromBasket) принимает:
 *   DELETE /delete-basket  { basketItemId }   ← это BasketItem.id, не Product.id!
 *
 * Зависимости: api.js, auth.js
 */

document.addEventListener('DOMContentLoaded', () => {
  Auth.applyNavState()

  // Незалогиненных — на главную
  if (!Auth.isLoggedIn()) {
    window.location.href = '/'
    return
  }

  loadBasket()
})

// ─── Загрузка корзины ─────────────────────────────────

async function loadBasket() {
  const tbody   = document.getElementById('basket-rows')
  const totalEl = document.getElementById('basket-total')
  const emptyEl = document.getElementById('basket-empty')
  const content = document.getElementById('basket-content')

  tbody.innerHTML = '<tr><td colspan="5" class="muted">Загрузка…</td></tr>'

  let res
  try {
    // GET /app/basket → { status, data: Basket | [], totalCost }
    res = await basketApi.get()
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--danger)">Ошибка: ${err.message}</td></tr>`
    return
  }

  // data может быть [] (пустая корзина) или объектом с .item
  const items = Array.isArray(res.data)
    ? []
    : (res.data?.item || [])

  if (!items.length) {
    content.classList.add('hidden')
    emptyEl.classList.remove('hidden')
    return
  }

  // Рисуем строки
  tbody.innerHTML = ''
  items.forEach(item => {
    renderBasketRow(tbody, item)
  })

  totalEl.textContent = res.totalCost ?? 0
}

// ─── Одна строка таблицы ──────────────────────────────

function renderBasketRow(tbody, item) {
  const p      = item.product || {}
  const price  = p.price    || 0
  const qty    = item.quantity || 1
  const rowSum = price * qty

  const tr = document.createElement('tr')
  tr.dataset.itemId = item.id   // BasketItem.id — нужен для удаления

  tr.innerHTML = `
    <td>${esc(p.name || '—')}</td>
    <td>${price} ₽</td>
    <td>${qty}</td>
    <td>${rowSum} ₽</td>
    <td>
      <button class="btn btn-danger btn-sm btn-remove" data-item-id="${item.id}">
        Удалить
      </button>
    </td>
  `

  // Удаление позиции
  tr.querySelector('.btn-remove').addEventListener('click', async (e) => {
    const btn = e.currentTarget
    btn.disabled    = true
    btn.textContent = '…'

    try {
      // DELETE /app/delete-basket { basketItemId }
      await basketApi.remove(item.id)
      tr.remove()
      recalcTotal()
      checkEmpty()
    } catch (err) {
      btn.textContent = 'Ошибка'
      btn.disabled    = false
      console.error(err)
    }
  })

  tbody.appendChild(tr)
}

// ─── Пересчёт итога по DOM ────────────────────────────
// (используем данные из уже отрисованных строк, без повторного запроса)

function recalcTotal() {
  const rows = document.querySelectorAll('#basket-rows tr')
  let sum = 0

  rows.forEach(tr => {
    const cells = tr.querySelectorAll('td')
    if (cells.length >= 4) {
      // 4-я ячейка: «rowSum ₽»
      const val = parseInt(cells[3].textContent, 10)
      if (!isNaN(val)) sum += val
    }
  })

  document.getElementById('basket-total').textContent = sum
}

// ─── Показать «пусто» если строк не осталось ─────────

function checkEmpty() {
  const rows = document.querySelectorAll('#basket-rows tr')
  if (!rows.length) {
    document.getElementById('basket-content').classList.add('hidden')
    document.getElementById('basket-empty').classList.remove('hidden')
  }
}

// ─── Утилита ─────────────────────────────────────────

function esc(str = '') {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}