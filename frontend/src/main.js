import './style.css'

const API_URL = 'http://localhost:5001/api/items'

const itemsGrid = document.getElementById('itemsGrid')
const emptyMessage = document.getElementById('emptyMessage')
const searchInput = document.getElementById('searchInput')
const statusFilter = document.getElementById('statusFilter')
const categoryFilter = document.getElementById('categoryFilter')

const reportBtn = document.getElementById('reportBtn')
const reportModal = document.getElementById('reportModal')
const closeModal = document.getElementById('closeModal')
const reportForm = document.getElementById('reportForm')

// ---- Fetch & render items ----
async function fetchItems() {
  const params = new URLSearchParams()
  if (searchInput.value) params.append('search', searchInput.value)
  if (statusFilter.value) params.append('status', statusFilter.value)
  if (categoryFilter.value) params.append('category', categoryFilter.value)

  try {
    const res = await fetch(`${API_URL}?${params.toString()}`)
    const items = await res.json()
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
    card.className = 'bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col'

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
        ${item.contact_email ? `<p class="text-xs text-slate-500">Contact: ${escapeHtml(item.contact_email)}</p>` : ''}
        ${!item.resolved
          ? `<button data-id="${item.id}" class="resolveBtn mt-2 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg py-1.5 hover:bg-slate-50">Mark as Resolved</button>`
          : `<span class="mt-2 text-xs font-medium text-slate-400">✓ Resolved</span>`
        }
      </div>
    `
    itemsGrid.appendChild(card)
  })

  // Wire up "Mark as Resolved" buttons
  document.querySelectorAll('.resolveBtn').forEach((btn) => {
    btn.addEventListener('click', async () => {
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

// ---- Search & filter listeners ----
let debounceTimer
searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(fetchItems, 300)
})
statusFilter.addEventListener('change', fetchItems)
categoryFilter.addEventListener('change', fetchItems)

// ---- Modal open/close ----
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