const home = document.getElementById('home')
const choice = document.getElementById('selection')
const themes = document.querySelector('.palette')
let selected = themes.querySelector('[aria-current]')
let pending = selected

themes.addEventListener('click', async event => {
  const item = event.target.closest('a')
  if (!item || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  pending = item
  const image = new Image()
  image.src = item.href
  try {
    await image.decode()
  } catch {
    if (pending === item) choice.textContent = 'Preview unavailable. Try another design.'
    return
  }
  if (pending !== item) return
  const name = document.createElement('strong')
  name.textContent = item.title
  home.src = item.href
  home.alt = item.title + ' Home with weather, a 10:30 coffee plan, five favorites and a pause beside Instagram'
  selected.removeAttribute('aria-current')
  selected = item
  item.setAttribute('aria-current', 'true')
  document.body.dataset.tint = item.dataset.tint
  choice.replaceChildren(name, item.dataset.price)
})
