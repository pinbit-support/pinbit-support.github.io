const sample = document.querySelector('#sample')
const preview = document.querySelector('.art')
const buttons = document.querySelectorAll('[data-shape]')
const picker = document.querySelector('#pick')
const reset = document.querySelector('#reset')
const note = document.querySelector('#note')
const original = {src: sample.src, alt: sample.alt, note: note.textContent}
let photoURL
let selection = 0

for (const button of buttons) {
  button.addEventListener('click', () => {
    preview.dataset.frame = button.dataset.shape
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button))
  })
}

function showPhoto(url) {
  if (photoURL) URL.revokeObjectURL(photoURL)
  photoURL = url
  sample.src = url || original.src
  sample.alt = url ? note.dataset.photo : original.alt
  note.textContent = original.note
  reset.hidden = !url
}

// Only the browser holds the selected image. Never submit a file or persist its URL.
picker.addEventListener('change', async () => {
  const file = picker.files[0]
  if (!file) return
  const version = ++selection
  picker.value = ''
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) {
    note.textContent = note.dataset.error
    return
  }
  const url = URL.createObjectURL(file)
  const photo = new Image()
  photo.src = url
  try {
    await photo.decode()
    if (selection === version) showPhoto(url)
    else URL.revokeObjectURL(url)
  } catch {
    URL.revokeObjectURL(url)
    if (selection === version) note.textContent = note.dataset.error
  }
})

reset.addEventListener('click', () => {
  selection++
  showPhoto(null)
  picker.focus()
})

const eventDate = document.querySelector('#event-date')
if (eventDate && eventDate.type === 'date') {
  const title = document.querySelector('#event-title')
  const caption = preview.querySelector('em')
  const date = preview.querySelector('span')
  const count = preview.querySelector('strong')
  const unit = count.querySelector('small')
  const locale = document.documentElement.lang
  const formatter = new Intl.DateTimeFormat(locale, {timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric'})
  const day = 86400000

  // Date inputs use UTC midnight. Compare local calendar dates so daylight saving doesn't change the count.
  function today() {
    const now = new Date()
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  }

  function updateDate() {
    const target = eventDate.valueAsNumber
    const valid = Number.isFinite(target) && eventDate.validity.valid
    const days = valid ? Math.max(0, (target - today()) / day) : 0
    date.textContent = valid ? formatter.format(target) : '—'
    count.firstChild.textContent = valid ? String(days) : '—'
    count.classList.toggle('long', days >= 1000)
    if (locale === 'en') unit.textContent = days === 1 ? ' day' : ' days'
  }

  title.addEventListener('input', () => { caption.textContent = title.value.trim() || title.placeholder })
  eventDate.valueAsNumber = today() + 12 * day
  eventDate.addEventListener('input', updateDate)
  document.addEventListener('visibilitychange', updateDate)
  updateDate()
  eventDate.closest('.event').hidden = false
}
document.querySelector('.controls').hidden = false
