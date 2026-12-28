import {diagram} from './flows.mjs'
import {stories} from './stories.mjs'
import {portrait} from './artwork.mjs'
import { projects } from './projects.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
const posts=[
  [
    "bst",
    "이진 탐색 트리(BST)와 균형 이진 탐색 트리",
    "Theory"
  ],
  [
    "web-servers",
    "NestJS vs Spring Boot: 웹 서버 동작 원리부터 파헤치기",
    "Theory"
  ],
  [
    "hashmap",
    "HashMap의 내부 동작 원리와 시간 복잡도",
    "Theory"
  ],
  [
    "gradle",
    "Gradle",
    "Technique"
  ],
  [
    "nest-typeorm",
    "NestJS와 TypeORM 연결",
    "Technique"
  ],
  [
    "kotlin",
    "Kotlin",
    "Technique"
  ]
]
const descriptions=[
'트리의 기본 구조부터 AVL 트리의 회전과 균형 유지까지',
'프로세스와 스레드, 이벤트 루프로 이해하는 동시 요청 처리',
'전화번호부 예제로 살펴본 해시 충돌과 검색 비용',
'Spring Boot 프로젝트의 빌드와 의존성 관리',
'환경 변수 설정부터 엔티티 정의와 테스트까지',
'Spring Boot로 게시판을 만들며 배운 코틀린 문법과 CRUD']
const md=new MarkdownIt({highlight(code,lang){
 if(hljs.getLanguage(lang) && !/[가-힣]/.test(code.replace(/\/\/.*$/gm,'')))return hljs.highlight(code,{language:lang}).value
 return ''
}})
const dir='docs/'
fs.mkdirSync(dir+'notes',{recursive:true})
fs.writeFileSync(dir+'.nojekyll','')
for(const f of ['favicon.svg','favicon.ico','apple-touch-icon.png','diagram.svg','style.css','profile.jpg','project.js'])fs.copyFileSync(f,dir+f)
fs.copyFileSync('node_modules/highlight.js/styles/github-dark.min.css',dir+'code.css')
const assetVersion=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,10)
const mark=fs.readFileSync('favicon.svg','utf8').trim().replace('<svg ', '<svg aria-hidden="true" ')
const iconVersion=assetVersion('favicon.svg')
const styleVersion=assetVersion('style.css')
const scriptVersion=assetVersion('project.js')
function page(title,desc,html,prefix=''){
return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="icon" href="${prefix}favicon.ico?v=${iconVersion}" sizes="16x16 32x32 48x48"><link rel="icon" href="${prefix}favicon.svg?v=${iconVersion}" type="image/svg+xml" sizes="any"><link rel="apple-touch-icon" sizes="180x180" href="${prefix}apple-touch-icon.png?v=${iconVersion}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta name="description" content="${desc}"><link rel="stylesheet" href="${prefix}style.css?v=${styleVersion}"><link rel="stylesheet" href="${prefix}code.css">
<header><a href="${prefix||'./'}">${mark}Dwon</a><div class="links"><a href="${prefix||'./'}#projects">프로젝트</a><a href="${prefix||'./'}#how-i-work" lang="en">How I Work</a><a href="${prefix||'./'}#career">경력</a><a href="${prefix}notes/">Dwon’s Log</a><a href="${prefix||'./'}#contact">연락처</a></div></header>
<main>${html}</main><footer><a href="${prefix||'./'}">강두원 · Dwon</a><a href="#">맨 위로 ↑</a></footer></html>`
}
const projectIntro='같은 상품을 두 대의 차에 나눠 실으면 재고도 나눠야 할까요? 재고와 업무를 나누는 기준을 정하고, 동료와 AI 에이전트 비프리가 함께 쓰는 용어사전을 만들었습니다.'
const rows=posts.map(([slug,title,cat],i)=>{
 const body=md.render(fs.readFileSync('posts/'+slug+'.md','utf8'))
 const next=posts[(i+1)%posts.length]
 fs.mkdirSync(dir+slug,{recursive:true})
 fs.writeFileSync(dir+slug+'/index.html',page(title,descriptions[i],`
 <article><a href="../notes/">← Dwon’s Log</a><div class="label">${cat} / 0${i+1}</div><h1>${title}</h1>
 <section>${body}</section><a class="next" href="../${next[0]}/">다음 글 ↗　${next[1]}</a></article>`,'../'))
 return {kind:cat,html:`<a class="row" href="../${slug}/" data-kind="${cat}"><small>0${i+1}</small><div><strong>${title}</strong><p>${descriptions[i]}</p></div><em>${cat}</em><b>↗</b></a>`}
})
rows.unshift({kind:"Project",html:`<a class="row" href="../projects/eppo/" data-kind="Project"><small>✳</small><div><strong>EPPO · 재고를 나누는 기준, 사람과 AI가 공유하는 언어</strong><p>${projectIntro}</p></div><em>Project</em><b>↗</b></a>`})
const orbit=`<svg viewBox="0 0 300 200" aria-hidden="true"><g transform="rotate(-22 150 100)" fill="none" stroke="#121f40">
<circle cx="150" cy="100" r="68" fill="#ffcf44"/>
${[14,31,50].map(r=>`<ellipse cx="150" cy="100" rx="${r}" ry="68"/>`).join('')}
<path d="M82 100h136M94 62h112M94 138h112"/>
<ellipse cx="150" cy="100" rx="138" ry="29"/><circle cx="37" cy="117" r="8" fill="#ff8156"/></g><path fill="#254eda" d="M242 12l3 14 14 3-14 3-3 14-3-14-14-3 14-3Z"/></svg>`
fs.writeFileSync(dir+'notes/index.html',page('Dwon’s Log · 강두원','Dwon의 개발 학습 기록',`
<div class="hero"><div><div class="label">DEVELOPER LOG</div><h1>Dwon’s Log</h1><p>직접 만들고, 궁금한 원리를 파고든 기록.</p></div>${orbit}</div>
<nav class="filters">${['전체','Theory','Technique','Project'].map((c,i)=>`<button aria-pressed="${!i}" data-kind="${i?c:''}">${['전체','이론','기술','프로젝트'][i]} ${i?rows.filter(row=>row.kind===c).length:rows.length}</button>`).join('')}</nav>
${rows.map(row=>row.html).join('')}
<script>
document.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 document.querySelectorAll('.row').forEach(a=>a.hidden=!!btn.dataset.kind&&a.dataset.kind!==btn.dataset.kind)
})
</script>`,'../'))

const title='일을 쉽게 만드는 체계화 전문가'
const highlights={
 eppo:{result:'같은 상품도 서로 다른 차에 실리면 재고를 나눕니다. 이런 업무 개념을 정리해 동료와 AI 에이전트 비프리가 함께 씁니다.'},
 'pawpawnut-biz':{role:'개발 팀장 · 개발자 4명',result:'AI가 전화를 듣고 예약장을 채웁니다. 날짜를 하루만 잘못 들어도 약속이 어긋나기에, 마지막 확인은 업주에게 맡겼습니다.'},
 relay:{role:'1인 기획·디자인·개발',result:'큰 대시보드를 만들었다가 스티커 한 장으로 줄였습니다. 할 일을 누르면 원래 대화에서 작업이 이어집니다.'}
}
const contacts=`<div class="links socials">
<a href="mailto:dowon.kang95@gmail.com">dowon.kang95@gmail.com ↗</a>
<a href="https://github.com/dwonDeV">GitHub ↗</a>
<a href="https://www.linkedin.com/in/%EB%91%90%EC%9B%90-%EA%B0%95-293bb9397/">LinkedIn ↗</a>
<a href="https://developer-dwon.tistory.com/">Tistory ↗</a></div>`
const libraryTerms=[
 ['대출','도서 대여','책을 대여한다는 게 무슨 뜻인가요?', '이 도서관에서 ‘도서 대여’는 ‘대출’과 같은 뜻이에요. 정해진 기간 동안 책을 빌리는 걸 말해요.'],
 ['반납일','반납 기한','반납 기한은 무슨 뜻인가요?', '빌린 책을 돌려줘야 하는 마지막 날이에요. 실제 날짜는 내 대출 기록에서 확인할 수 있어요.'],
 ['대출 연장','기간 연장','책을 더 오래 읽고 싶어요.', '이 도서관에서는 ‘대출 연장’이라고 불러요. 대출 기간을 늘려 반납일을 뒤로 미루는 절차예요.']
]
const glossaryExample=`<div class="knowledge" id="glossary">
 <h2>사람과 AI가 함께 쓰는 용어사전</h2>
 <p>팀마다 같은 개념을 다르게 부릅니다. EPPO는 용어의 뜻과 다른 이름을 기록하고, 관련 개념을 그래프로 연결합니다. AI 에이전트 <strong>비프리</strong>도 이 사전을 조회해 질문에 답하고, 근거가 된 항목을 알려줍니다.</p>
 <div class="knowledge-example">
   <div class="concepts">
    <strong>가상 도서관 · 용어를 선택해 보세요</strong>
    <div class="concept-map" role="group" aria-label="가상의 도서관 용어 관계">
     <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
       <path d="M50 23L21 78H79Z" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
     </svg>
     ${libraryTerms.map(([term],i)=>`<button aria-pressed="${i===0}" aria-controls="term-${i}">${term}</button>`).join('')}
    </div>
   </div>
   <div class="term-answers" aria-live="polite">
   ${libraryTerms.map(([term,alias,question,answer],i)=>`<div id="term-${i}"${i?' hidden':''}>
    <p class="term-question">${question}</p>
    <b>✳ 비프리 답변 예시</b><p>${answer}</p>
    <div class="term-source">참고한 용어　<strong>${term}</strong> · ${alias}</div></div>`).join('')}
   </div>
 </div>
</div>`
const inventoryExample=`<div class="demo" hidden>
 <div class="demo-top"><h2>발주부터 판매까지</h2><small>가상 예시 · 10개</small></div>
 <div class="stock" aria-live="polite">
 <p class="stage"></p>
 ${['출고 전','운송 중','창고 재고','판매 완료'].map(label=>`<div><span>${label}</span><b></b></div>`).join('')}
 </div>
 <div class="demo-controls"><button>처음부터</button><button>운송 시작 →</button></div>
</div>`
function media(slug,name,files,images){
 if(files.length!==images.length)throw Error('Review new images for '+slug)
 const start=({'pawpawnut-biz':2,relay:5,supplmarket:2,'fuel-log':2,coiner:1,wellnew:1,atflee:6,pawpawnut:2,ddib:1,pokke:2,ymath:1,vision:4})[slug]||0
 const order=files.map((_,i)=>i).filter(i=>i!==start)
 order.unshift(start)
 order.sort((a,b)=>Number(/로고|아이콘/.test(images[a]))-Number(/로고|아이콘/.test(images[b])))
 const frames=order.map(i=>{
   const file=files[i]
   const src='../../media/'+slug+'/'+file
   return `<figure><a href="${src}" target="_blank" rel="noopener" aria-label="${images[i]} 원본 보기"><img loading="lazy" src="${src}" alt="${name} · ${images[i]}"></a><figcaption>${images[i]}</figcaption></figure>`
 })
 if(files.length===1)return ''
 return `<div class="showcase">
   <div class="browse"><h2>프로젝트 화면</h2><div><button data-step="-1" aria-label="이전 이미지">←</button> <button data-step="1" aria-label="다음 이미지">→</button></div></div>
   <div class="gallery" role="region" aria-label="프로젝트 이미지" tabindex="0">${frames.join('')}</div>
 </div>`
}
const work=projects.map(([slug,name,date,org,role,stack,summary,url],i)=>{
 const {flow,title,setup,decision,results,images}=stories[slug]
 const files=fs.readdirSync(dir+'media/'+slug).sort((a,b)=>parseInt(a)-parseInt(b))
 const logo=slug==='relay'?'relay-mark.svg':'media/'+slug+'/'+files[0]
 const content=fs.readFileSync('projects/'+slug+'.md','utf8')
 const chapters=content.trim().split(/^## /m).filter(Boolean).map((s,i)=>{
   const [heading,...lines]=s.trim().split('\n')
   const id=slug==='eppo'&&heading==='기술적 의사결정 과정'?'design':'part-'+i
   return `<details id="${id}"><summary>${heading}</summary><div>${md.render(lines.join('\n'))}</div></details>`
 })
 const next=projects[(i+1)%projects.length]
 const path='projects/'+slug+'/'
 fs.mkdirSync(dir+path,{recursive:true})
 fs.writeFileSync(dir+path+'index.html',page(name+' · 강두원',slug==='eppo'?summary+'. '+projectIntro:summary+'. '+title,`
 <article class="case ${slug}">
 <div class="crumb"><a href="../../#projects">← Dwon’s Projects</a><small>PROJECT　${String(i+1).padStart(2,'0')} / ${projects.length}</small></div>
 <div class="case-top"><div><h1>${name}</h1><p>${summary}</p></div>
 ${files.length===1?`<a class="identity" target="_blank" rel="noopener" href="../../${logo}"><img src="../../${logo}" alt="${images[0]}"></a>`:''}</div>
 <div class="facts"><b>${role}</b><span>${org}</span><span>${date}</span>${url?`<a class="out" href="${url}">${slug==='relay'?'GitHub':'서비스'}에서 보기 ↗</a>`:''}</div>
 <div class="story">
  <h2>${title}</h2>
  <div><p>${setup}</p><p>${decision}</p>
  ${slug==='eppo'?'<a class="out" href="#design">로트와 워크벤치 설계 과정 읽기 ↓</a>':''}</div>
 </div>
 ${diagram(flow)}
${slug==='eppo'?inventoryExample+glossaryExample:''}
${media(slug,name,files,images)}
 <div class="results"><h2>결과와 기록</h2><dl>${results.map(([value,label])=>`<div><dt>${value}</dt><dd>${label}</dd></div>`).join('')}</dl></div>
 <section class="deep"><div class="deep-head"><h2>개발 과정과 기술 선택</h2><button hidden>모두 펼치기</button></div><p>${stack}</p>
 ${chapters.join('\n')}</section>
 <a class="next" href="../${next[0]}/">다음 프로젝트　${next[1]} ↗</a></article>
 <script src="../../project.js?v=${scriptVersion}" defer></script>`,'../../'))
 if(highlights[slug]){
  const {role:position=role,result}=highlights[slug]
  return `<a class="work ${slug}" href="${path}">
   <div class="cover"><img src="${logo}" alt=""><div><small>${date}</small><strong>${name}</strong></div></div>
   <p class="purpose">${summary}</p>
   <div class="outcome"><b>${position}</b><p>${result}</p></div>
   <div class="work-link"><span>${org}</span><b>상세 보기 ↗</b></div></a>`
 }
 return `<a class="work" href="${path}"><small>${date}</small><strong>${name}</strong>
 <div class="teaser"><p>${summary}</p><span>${title}</span></div><div class="work-link"><span>${role}</span><b>상세 보기 ↗</b></div></a>`
})
const featuredCount=Object.keys(highlights).length
const archive=work.slice(featuredCount)
const previewCount=5
fs.writeFileSync(dir+'index.html',page(title,'소프트웨어 엔지니어 강두원의 포트폴리오. 업무와 사내 지식을 연결하는 EPPO, AI 예약 서비스 포포넛 비즈니스, Mac 앱 Relay를 소개합니다.',`
<div class="intro"><div class="lead"><div class="label">강두원　/　SOFTWARE ENGINEER</div>
<h1>일을 <span>쉽게</span> 만드는 <b>체계화 전문가</b></h1>
<div class="about"><p>복잡한 문제를 구조화하고, 누구나 쉽게 쓸 수 있는 제품을 만듭니다.</p>
<p>모바일 앱을 기획하고 이커머스 개발팀을 이끌었습니다. 지금은 이공이공에서 발주부터 운송, 판매까지 연결하는 EPPO를 개발하고 사내 AI 교육을 주도합니다.</p></div>
<div class="links actions"><a href="#projects">대표 프로젝트 <b>↓</b></a><a href="#how-i-work">How I Work ↓</a></div></div>
${portrait}</div>
<div class="block" id="projects"><div class="heading"><h2>Dwon’s Projects</h2><a href="#archive">다른 프로젝트 ${archive.length}개 ↓</a></div>
<div class="featured">${work.slice(0,featuredCount).join('')}</div></div>

<div class="block" id="how-i-work"><div class="heading"><h2>How I Work</h2></div>
<ol>
<li><h3>관찰합니다.</h3>
<p>운전자들이 주행거리 칸을 자주 비워 두는 걸 보고, 이전 기록으로 계산한 예상값을 먼저 보여줬습니다. 업데이트 전후 각 20일 동안 누락 건수는 157건에서 105건으로 줄었습니다.</p>
<a href="projects/fuel-log/">주유기록 ↗</a></li>
<li><h3>반복을 줄입니다.</h3>
<p>업무를 마친 뒤 같은 내용을 재고 장부에 다시 적는 수고를 줄였습니다. EPPO에서 평소처럼 업무를 처리하면 그 기록이 재고에 반영됩니다.</p>
<a href="projects/eppo/">EPPO ↗</a></li>
<li><h3>단순하게 만듭니다.</h3>
<p>여행 사진으로 나만의 행성을 만들 때 사용자가 할 일은 사진 한 장을 고르는 것뿐입니다. 사진 속 색이 모여 행성이 되는 과정까지 화면에서 볼 수 있습니다.</p>
<a href="projects/planet-palette/">플래닛팔레트 ↗</a></li>
<li><h3>사람의 판단을 돕습니다.</h3>
<p>AI가 전화 예약을 정리할 때 날짜나 시간을 잘못 알아들을 수 있습니다. 업주가 통화 내용과 예약 초안을 비교하고, 필요한 부분을 고친 뒤 직접 확정하도록 설계했습니다.</p>
<a href="projects/pawpawnut-biz/">포포넛 비즈니스 ↗</a></li>
<li><h3>스스로 발전합니다.</h3>
<p>여러 AI에 맡긴 일을 놓치지 않으려고 Relay를 만들었습니다. 직접 써 보니 큰 대시보드가 오히려 작업을 방해해, 필요한 대화만 작은 스티커로 띄워 두도록 바꿨습니다.</p>
<a href="projects/relay/">Relay ↗</a></li>
</ol></div>

<div class="block" id="career"><div class="heading"><h2>경력</h2></div>
<div class="position"><div><h3>이공이공 · Software Engineer</h3><small>2026.07 - 현재</small></div>
<div><p><a class="out" href="projects/eppo/">EPPO</a>는 ‘업무만 하면 재고가 알아서 관리되는 시스템’입니다. 바이어, SCM, 세일즈가 발주부터 판매까지 함께 쓰는 업무 시스템을 3인 팀에서 개발합니다. 회사에 흩어져 있던 용어와 업무 개념을 데이터로 정리해 구성원과 AI 에이전트 비프리가 같은 기준을 참고할 수 있게 합니다.</p>
<p><strong>사내 AI 전환(AX)</strong>을 주도합니다. 비개발자가 조사·기획·검토 과정에서 AI에 맡길 일과 직접 판단할 일을 구분하고, 반복 업무의 절차와 예외를 팀에 남길 수 있도록 교육을 설계합니다.</p></div></div>
<div class="position"><div><h3>IBRDOS · 개발 팀장</h3><small>2023.05 – 2025.11</small></div>
<p>공동구매 쇼핑몰 <a class="out" href="projects/supplmarket/">슈플마켓</a>과 반려동물 매장용 <a class="out" href="projects/pawpawnut-biz/">포포넛 비즈니스</a>의 개발팀을 이끌었습니다. 제품 기획, 웹과 앱 개발, 인프라 구축과 배포 자동화를 맡았습니다.</p></div>
<div class="position"><div><h3>엑스코어시스템 · 책임 개발자</h3><small>2021.04 – 2023.02</small></div>
<p>사내 업무 시스템과 공공기관의 식품 안전 정보 서비스를 개발했습니다. 공장 현장에서 제품 결함과 계기판 수치를 읽는 <a class="out" href="projects/vision/">비전 센서</a> 두 종류도 만들었습니다.</p></div>
</div>

<div class="block" id="archive"><div class="heading"><h2>다른 프로젝트 <small>${archive.length}</small></h2></div>
<div class="archive">${archive.slice(0,previewCount).join('')}
${archive.length>previewCount?`<div id="more-projects">${archive.slice(previewCount).join('')}</div>
<button type="button" aria-controls="more-projects" aria-expanded="false" hidden>나머지 ${archive.length-previewCount}개 보기 ↓</button>
<script>
const moreProjects = document.getElementById('more-projects')
const toggleProjects = document.querySelector('.archive button')
const showLabel = toggleProjects.textContent
moreProjects.hidden = true
toggleProjects.hidden = false
toggleProjects.onclick = () => {
  const top = toggleProjects.getBoundingClientRect().top
  const expanding = moreProjects.hidden
  moreProjects.hidden = !expanding
  toggleProjects.setAttribute('aria-expanded', String(expanding))
  toggleProjects.textContent = expanding ? '프로젝트 접기 ↑' : showLabel
  if (expanding) {
    const first = moreProjects.firstElementChild
    first.focus({preventScroll:true})
    first.scrollIntoView({block:'nearest'})
  } else {
    window.scrollBy(0, toggleProjects.getBoundingClientRect().top - top)
  }
}
</script>`:''}</div></div>

<div class="block" id="log"><div class="heading"><h2>Dwon’s Log</h2><a href="notes/">전체 글 보기 ↗</a></div>
${rows.slice(0,3).map(row=>row.html.replace('href="../','href="')).join('')}</div>
<div class="block" id="contact"><h2>연락처와 채널</h2>${contacts}</div>`))
