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
document.querySelector('.controls').hidden = false
