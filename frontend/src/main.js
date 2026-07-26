import './style.css'

const API_URL = 'https://lost-and-found-management-system-x1aw.onrender.com/api/items'
const MESSAGES_URL = 'https://lost-and-found-management-system-x1aw.onrender.com/api/messages'

const itemsGrid = document.getElementById('itemsGrid')
const emptyMessage = document.getElementById('emptyMessage')
const searchInput = document.getElementById('searchInput')
const statusFilter = document.getElementById('statusFilter')
const categoryFilter = document.getElementById('categoryFilter')

const reportBtn = document.getElementById('reportBtn')
const reportModal = document.getElementById('reportModal')
const closeModal = document.getElementById('closeModal')
const reportForm = document.getElementById('reportForm')

const detailModal = document.getElementById('detailModal')
const closeDetailModal = document.getElementById('closeDetailModal')
const detailContent = document.getElementById('detailContent')
const messageThread = document.getElementById('messageThread')
const messageForm = document.getElementById('messageForm')
const messageItemId = document.getElementById('messageItemId')

let currentItems = [] // keep the last-fetched items in memory so we can look one up by id when a card is clicked

// ---- Fetch & render items ----
async function fetchItems() {
  const params = new URLSearchParams()
  if (searchInput.value) params.append('search', searchInput.value)
  if (statusFilter.value) params.append('status', statusFilter.value)
  if (categoryFilter.value) params.append('category', categoryFilter.value)

  try {
    const res = await fetch(`${API_URL}?${params.toString()}`)
    const items = await res.json()
    currentItems = items
    renderItems(items)
  } catch (err) {
    console.error('Failed to fetch items:', err)
    itemsGrid.innerHTML = ''
    emptyMessage.textContent = 'Could not load items. Is the backend running?'
    emptyMessage.classList.remove('hidden')
  }
}

function renderItems(items) {
  itemsGrid.innerHTML = ''

  if (!items.length) {
    emptyMessage.textContent = 'No items found.'
    emptyMessage.classList.remove('hidden')
    return
  }
  emptyMessage.classList.add('hidden')

  items.forEach((item) => {
    const card = document.createElement('div')
    card.className = 'bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col cursor-pointer hover:shadow-md transition-shadow'
    card.dataset.id = item.id

    const statusColor = item.status === 'lost' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'

    card.innerHTML = `
      ${item.image_url
        ? `<img src="${item.image_url}" class="w-full h-40 object-cover" />`
        : `<div class="w-full h-40 bg-slate-100 flex items-center justify-center text-slate-400 text-sm">No image</div>`
      }
      <div class="p-4 flex-1 flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold px-2 py-1 rounded-full ${statusColor}">${item.status.toUpperCase()}</span>
          <span class="text-xs text-slate-400">${new Date(item.created_at).toLocaleDateString()}</span>
        </div>
        <h3 class="font-semibold">${escapeHtml(item.title)}</h3>
        <p class="text-sm text-slate-500 flex-1">${escapeHtml(item.description || '')}</p>
        <p class="text-xs text-slate-400">${escapeHtml(item.category)} ${item.location ? '· ' + escapeHtml(item.location) : ''}</p>
        ${!item.resolved
          ? `<button data-id="${item.id}" class="resolveBtn mt-2 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg py-1.5 hover:bg-slate-50">Mark as Resolved</button>`
          : `<span class="mt-2 text-xs font-medium text-slate-400">✓ Resolved</span>`
        }
      </div>
    `
    itemsGrid.appendChild(card)
  })

  // Clicking anywhere on the card (except the resolve button) opens the detail modal
  document.querySelectorAll('#itemsGrid > div').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.classList.contains('resolveBtn')) return // let the resolve button handle its own click
      openDetailModal(card.dataset.id)
    })
  })

  // Wire up "Mark as Resolved" buttons
  document.querySelectorAll('.resolveBtn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation()
      const id = btn.dataset.id
      await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolved: true }),
      })
      fetchItems()
    })
  })
}

function escapeHtml(str) {
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

// ---- Item Detail Modal ----
async function openDetailModal(itemId) {
  const item = currentItems.find((i) => i.id === itemId)
  if (!item) return

  const statusColor = item.status === 'lost' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'

  detailContent.innerHTML = `
    ${item.image_url ? `<img src="${item.image_url}" class="w-full h-48 object-cover rounded-lg mb-3" />` : ''}
    <span class="text-xs font-semibold px-2 py-1 rounded-full ${statusColor}">${item.status.toUpperCase()}</span>
    <h3 class="font-semibold text-lg mt-2">${escapeHtml(item.title)}</h3>
    <p class="text-sm text-slate-600 mt-1">${escapeHtml(item.description || 'No description provided.')}</p>
    <p class="text-xs text-slate-400 mt-2">${escapeHtml(item.category)} ${item.location ? '· ' + escapeHtml(item.location) : ''}</p>

    <div class="mt-3 space-y-1 text-sm">
      ${item.contact_name ? `<p><span class="font-medium">Reported by:</span> ${escapeHtml(item.contact_name)}</p>` : ''}
      ${item.contact_email ? `<p><a href="mailto:${escapeHtml(item.contact_email)}" class="text-blue-600 hover:underline">✉ ${escapeHtml(item.contact_email)}</a></p>` : ''}
      ${item.contact_phone ? `<p><a href="tel:${escapeHtml(item.contact_phone)}" class="text-blue-600 hover:underline">☎ ${escapeHtml(item.contact_phone)}</a></p>` : ''}
      ${!item.contact_email && !item.contact_phone ? `<p class="text-slate-400 text-xs">No direct contact info provided — leave a message below instead.</p>` : ''}
    </div>
  `

  messageItemId.value = item.id
  await loadMessages(item.id)

  detailModal.classList.remove('hidden')
  detailModal.classList.add('flex')
}

closeDetailModal.addEventListener('click', () => {
  detailModal.classList.add('hidden')
  detailModal.classList.remove('flex')
})
detailModal.addEventListener('click', (e) => {
  if (e.target === detailModal) {
    detailModal.classList.add('hidden')
    detailModal.classList.remove('flex')
  }
})

// ---- Messages ----
async function loadMessages(itemId) {
  messageThread.innerHTML = `<p class="text-xs text-slate-400">Loading messages...</p>`
  try {
    const res = await fetch(`${MESSAGES_URL}/${itemId}`)
    const messages = await res.json()

    if (!messages.length) {
      messageThread.innerHTML = `<p class="text-xs text-slate-400">No messages yet. Be the first to reach out.</p>`
      return
    }

    messageThread.innerHTML = messages
      .map(
        (m) => `
        <div class="bg-slate-50 rounded-lg p-2 text-sm">
          <div class="flex items-center justify-between">
            <span class="font-medium">${escapeHtml(m.sender_name)}</span>
            <span class="text-xs text-slate-400">${new Date(m.created_at).toLocaleString()}</span>
          </div>
          <p class="text-slate-600">${escapeHtml(m.message)}</p>
          ${m.sender_contact ? `<p class="text-xs text-slate-400 mt-0.5">Contact: ${escapeHtml(m.sender_contact)}</p>` : ''}
        </div>
      `
      )
      .join('')
  } catch (err) {
    console.error(err)
    messageThread.innerHTML = `<p class="text-xs text-red-500">Could not load messages.</p>`
  }
}

messageForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const formData = new FormData(messageForm)
  const payload = Object.fromEntries(formData.entries())

  try {
    const res = await fetch(MESSAGES_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error('Failed to send message')

    messageForm.reset()
    messageItemId.value = payload.item_id // reset() clears the hidden field too, restore it
    await loadMessages(payload.item_id)
  } catch (err) {
    console.error(err)
    alert('Could not send your message. Please try again.')
  }
})

// ---- Search & filter listeners ----
let debounceTimer
searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(fetchItems, 300)
})
statusFilter.addEventListener('change', fetchItems)
categoryFilter.addEventListener('change', fetchItems)

// ---- Report Modal open/close ----
reportBtn.addEventListener('click', () => {
  reportModal.classList.remove('hidden')
  reportModal.classList.add('flex')
})
closeModal.addEventListener('click', () => {
  reportModal.classList.add('hidden')
  reportModal.classList.remove('flex')
})
reportModal.addEventListener('click', (e) => {
  if (e.target === reportModal) {
    reportModal.classList.add('hidden')
    reportModal.classList.remove('flex')
  }
})

// ---- Submit report form ----
reportForm.addEventListener('submit', async (e) => {
  e.preventDefault()
  const formData = new FormData(reportForm)

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      body: formData, // FormData sets multipart/form-data automatically, needed for image upload
    })
    if (!res.ok) throw new Error('Failed to submit')

    reportForm.reset()
    reportModal.classList.add('hidden')
    reportModal.classList.remove('flex')
    fetchItems()
  } catch (err) {
    console.error(err)
    alert('Something went wrong submitting your report. Please try again.')
  }
})

// ---- Initial load ----
fetchItems()