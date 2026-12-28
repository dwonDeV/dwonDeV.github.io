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
  const steps = [
    ['바이어가 상품 10개를 발주했습니다. 아직 판매할 수 있는 재고는 없습니다.', [10,0,0,0], '운송 시작 →'],
    ['SCM이 출고를 기록했습니다. 상품 10개가 창고로 이동 중입니다.', [0,10,0,0], '입고 확인 →'],
    ['SCM이 입고를 확인했습니다. 창고에 10개가 있어 판매할 수 있습니다.', [0,0,10,0], '3개 판매 →'],
    ['세일즈가 고객에게 3개를 판매했습니다. 창고에는 7개가 남았습니다.', [0,0,7,3], '판매 반영 완료 ✓']
  ]
  let stage = 0
  const [reset, advance] = demo.querySelectorAll('button')
  const render = () => {
    const [message,counts,action] = steps[stage]
    demo.querySelector('.stage').textContent = message
    demo.querySelectorAll('.stock div').forEach((node,i)=>{
      node.classList.toggle('active', counts[i] > 0)
      node.querySelector('b').textContent = counts[i] + '개'
    })
    reset.disabled = stage === 0
    advance.disabled = stage === steps.length - 1
    advance.textContent = action
  }
  advance.onclick = () => {stage++; render()}
  reset.onclick = () => {stage=0; render()}
  render()
  demo.hidden = false
}
