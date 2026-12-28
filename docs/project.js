const gallery = document.querySelector('.gallery')
if (gallery) {
  const slides = Array.from(gallery.children)
  const controls = document.querySelector('.browse div')
  const layout = new ResizeObserver(() => {
    controls.hidden = gallery.scrollWidth <= gallery.clientWidth + 1
  })
  layout.observe(gallery)
  slides.forEach(slide => layout.observe(slide))
  for (const button of controls.querySelectorAll('button')) {
    button.onclick = () => {
      const max = gallery.scrollWidth - gallery.clientWidth
      const stops = [...new Set(slides.map(s => Math.min(s.offsetLeft, max)))]
      const left = button.dataset.step === '1'
        ? stops.find(x => x > gallery.scrollLeft + 2) ?? 0
        : stops.reverse().find(x => x < gallery.scrollLeft - 2) ?? max
      gallery.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'})
    }
  }
}

function openChapter() {
  const target = document.getElementById(location.hash.slice(1))
  if(target?.matches('.deep details')){
    target.open = true
    target.scrollIntoView()
  }
}
window.addEventListener('hashchange',openChapter)
openChapter()

const all = document.querySelector('.deep-head button')
const chapters = [...document.querySelectorAll('.deep details')]
function isExpanded() { return chapters.every(chapter => chapter.open) }
function reflectState() { all.textContent = isExpanded() ? '모두 접기' : '모두 펼치기' }
all.hidden = false
all.onclick = () => {
  const open = !isExpanded()
  chapters.forEach(chapter => chapter.open = open)
}
chapters.forEach(chapter => chapter.ontoggle = reflectState)
reflectState()

const demo = document.querySelector('.demo')
if (demo) {
  let stage = 0
  const [reset, advance] = demo.querySelectorAll('button')
  const render = () => {
    demo.querySelectorAll('.stock div').forEach((node,i)=>{
      node.classList.toggle('active', stage === i)
      node.querySelector('b').textContent = (stage === i ? 10 : 0) + '개'
    })
    reset.disabled = stage === 0
    advance.disabled = stage === 2
    advance.textContent = ['출고 처리 →','입고 확인 →','입고 완료 ✓'][stage]
  }
  advance.onclick = () => {stage++; render()}
  reset.onclick = () => {stage=0; render()}
  render()
  demo.hidden = false
}
