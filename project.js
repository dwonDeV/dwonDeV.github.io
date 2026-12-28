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
    ['상품 10개를 발주했습니다.', [10,0,0,0], '4개 먼저 출발 →'],
    ['첫 번째 차에 4개를 실었습니다. 6개는 아직 출고 전입니다.', [6,4,0,0], '나머지 6개 출발 →'],
    ['10개가 모두 운송 중입니다. 차가 다르니 4개와 6개는 별도 로트로 관리합니다.', [0,10,0,0], '첫 번째 차 도착 →'],
    ['먼저 도착한 4개만 입고했습니다. 나머지 6개는 아직 운송 중입니다.', [0,6,4,0], '3개 판매 →'],
    ['입고한 4개 중 3개가 팔렸습니다. 창고에는 1개가 남았습니다.', [0,6,1,3], '두 번째 차 도착 →'],
    ['두 번째 차의 6개까지 도착해 운송은 끝났습니다. 3개가 팔려 창고에는 7개가 남았습니다.', [0,0,7,3], '입고 완료 ✓']
  ]
  let stage = 0
  const [reset, advance] = demo.querySelectorAll('button')
  const followUp = demo.querySelector('a')
  // Reopen the note even when its fragment is already in the URL.
  followUp.addEventListener('click', () => { document.querySelector(followUp.hash).open = true })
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
    followUp.hidden = !advance.disabled
  }
  advance.onclick = () => {stage++; render()}
  reset.onclick = () => {stage=0; render()}
  render()
  demo.hidden = false
}

const terms = document.querySelectorAll('.concept-map button')
for (const button of terms) {
  button.onclick = () => {
    for (const term of terms) {
      const selected = term === button
      term.setAttribute('aria-pressed', String(selected))
      document.getElementById(term.getAttribute('aria-controls')).hidden = !selected
    }
  }
}
