import {mark,portrait} from './artwork.mjs'
import { projects } from './projects.mjs'
import fs from 'node:fs'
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
for(const f of ['diagram.svg','style.css','profile.jpg'])fs.copyFileSync(f,dir+f)
fs.copyFileSync('node_modules/highlight.js/styles/github-dark.min.css',dir+'code.css')
function page(title,desc,html,prefix=''){
return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta name="description" content="${desc}"><link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}code.css">
<header><a href="${prefix||'./'}">${mark}Dwon</a><div class="links"><a href="${prefix||'./'}#projects">Dwon’s Projects</a><a href="${prefix||'./'}#career">경력</a><a href="${prefix}notes/">Dwon’s Log</a><a href="${prefix||'./'}#contact">연락처</a></div></header>
<main>${html}</main><footer><a href="${prefix||'./'}">강두원 · Dwon</a><a href="#">맨 위로 ↑</a></footer></html>`
}
const rows=posts.map(([slug,title,cat],i)=>{
 const body=md.render(fs.readFileSync('posts/'+slug+'.md','utf8'))
 const next=posts[(i+1)%posts.length]
 fs.mkdirSync(dir+slug,{recursive:true})
 fs.writeFileSync(dir+slug+'/index.html',page(title,descriptions[i],`
 <article><a href="../notes/">← Dwon’s Log</a><div class="label">${cat} / 0${i+1}</div><h1>${title}</h1>
 <section>${body}</section><a class="next" href="../${next[0]}/">다음 글 ↗　${next[1]}</a></article>`,'../'))
 return `<a class="row" href="../${slug}/" data-kind="${cat}"><small>0${i+1}</small><div><strong>${title}</strong><p>${descriptions[i]}</p></div><em>${cat}</em><b>↗</b></a>`
})
const orbit=`<svg viewBox="0 0 300 200" aria-hidden="true"><g transform="rotate(-22 150 100)" fill="none" stroke="#121f40">
<circle cx="150" cy="100" r="68" fill="#ffcf44"/>
${[14,31,50].map(r=>`<ellipse cx="150" cy="100" rx="${r}" ry="68"/>`).join('')}
<path d="M82 100h136M94 62h112M94 138h112"/>
<ellipse cx="150" cy="100" rx="138" ry="29"/><circle cx="37" cy="117" r="8" fill="#ff8156"/></g><path fill="#254eda" d="M242 12l3 14 14 3-14 3-3 14-3-14-14-3 14-3Z"/></svg>`
fs.writeFileSync(dir+'notes/index.html',page('Dwon’s Log · 강두원','Dwon의 개발 학습 기록',`
<div class="hero"><div><div class="label">THEORY &amp; TECHNIQUE</div><h1>Dwon’s Log</h1><p>직접 만들고, 궁금한 원리를 파고든 기록.</p></div>${orbit}</div>
<nav>${['전체','Theory','Technique'].map((c,i)=>`<button aria-pressed="${!i}" data-kind="${i?c:''}">${['전체','이론','기술'][i]} ${i?posts.filter(p=>p[2]===c).length:posts.length}</button>`).join('')}</nav>
${rows.join('')}
<script>
document.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 document.querySelectorAll('.row').forEach(a=>a.hidden=!!btn.dataset.kind&&a.dataset.kind!==btn.dataset.kind)
})
</script>`,'../'))

const title='일을 쉽게 만드는 체계화 전문가'
const contacts=`<div class="links socials">
<a href="mailto:dowon.kang95@gmail.com">dowon.kang95@gmail.com ↗</a>
<a href="https://github.com/dwonDeV">GitHub ↗</a>
<a href="https://www.linkedin.com/in/%EB%91%90%EC%9B%90-%EA%B0%95-293bb9397/">LinkedIn ↗</a>
<a href="https://developer-dwon.tistory.com/">Tistory ↗</a></div>`
function projectContent(slug,name,problem,solution,url){
 const dir='media/'+slug+'/'
 const files=fs.readdirSync('docs/'+dir).sort((a,b)=>parseInt(a)-parseInt(b))
 const images=files.map((f,i)=>`<a href="../../${dir+f}" target="_blank" rel="noopener"><img loading="lazy" src="../../${dir+f}" alt="${name} ${i?'프로젝트 화면 '+i:'대표 이미지'}"></a>`)
 const controls=files.length>1?`<div class="browse"><strong>프로젝트 이미지 · ${files.length}</strong><div><button data-step="-1" aria-label="이전 이미지">←</button> <button data-step="1" aria-label="다음 이미지">→</button></div></div>`:''
 const gallery=`${controls}<div class="gallery">${images.join('')}</div>
 <script>
 const gallery=document.querySelector('.gallery')
 const slides=Array.from(gallery.children)
 const browse=document.querySelector('.browse')
 if(browse){const layout=new ResizeObserver(()=>{browse.querySelector('div').hidden=gallery.scrollWidth<=gallery.clientWidth});layout.observe(gallery);slides.forEach(slide=>layout.observe(slide))}
 document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
   const closest=slides.reduce((a,b)=>Math.abs(a.offsetLeft-gallery.scrollLeft)<Math.abs(b.offsetLeft-gallery.scrollLeft)?a:b)
   const step=Number(button.dataset.step)
   const atEnd=gallery.scrollWidth-gallery.clientWidth-gallery.scrollLeft<2
   const next=step>0&&atEnd?0:slides.indexOf(closest)+step
   gallery.scrollTo({left:slides.at(next)?.offsetLeft||0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 })
 </script>`
 const content=fs.readFileSync('projects/'+slug+'.md','utf8')
 const chapters=content.trim().split(/^## /m).filter(Boolean).map((s,i)=>{
  const [heading,...lines]=s.split('\n')
  return {heading,body:md.render(lines.join('\n')),anchor:'part-'+i}
 })
 const overview=chapters.shift()
 const toc=chapters.map(c=>`<a href="#${c.anchor}">${c.heading}</a>`).join('')
 const body=chapters.map(c=>`<h2 id="${c.anchor}">${c.heading}</h2>${c.body}`).join('')
 return {cover:`<div class="cover ${slug}"><img src="${dir+files[0]}" alt=""></div>`,details:`
 <h2 class="overview">${overview.heading}</h2>${overview.body}
 <nav class="toc" aria-label="프로젝트 목차">${toc}</nav>
 ${gallery}<p>${problem}</p><p>${solution}</p>
${url?`<a class="out" href="${url}">${slug==='relay'?'GitHub':'서비스'}에서 보기 ↗</a>`:''}
 ${body}` }
}
const work=projects.map(([slug,name,date,org,role,stack,summary,problem,solution,url],i)=>{
 const {cover,details}=projectContent(slug,name,problem,solution,url)
 const next=projects[(i+1)%projects.length]
 const path='projects/'+slug+'/'
 fs.mkdirSync(dir+path,{recursive:true})
 fs.writeFileSync(dir+path+'index.html',page(name+' · 강두원',summary,`
 <article class="case"><a href="../../#projects">← Dwon’s Projects</a>
 <div class="label">PROJECT / ${String(i+1).padStart(2,'0')}</div>
 <h1>${name}</h1><h2>${summary}</h2>
 <div class="facts">${org}　·　${date}<br>${role}<br>${stack}</div>
 <section>${details}</section>
 <a class="next" href="../${next[0]}/">다음 프로젝트　${next[1]} ↗</a></article>`,'../../'))
 return `<a class="work" href="${path}">${i<3?cover:''}<small>${date}</small><strong>${name}</strong>
 <p>${summary}</p><div class="work-link"><span>${role}</span><b>상세 보기 ↗</b></div></a>`
})
fs.writeFileSync(dir+'index.html',page(title,'강두원 · Systems Thinker. 복잡한 일에서 규칙을 찾고 사람들이 더 쉽게 행동할 수 있는 시스템을 만듭니다.',`
<div class="intro"><div class="lead"><div class="label">강두원　/　SYSTEMS THINKER</div>
<h1>일을 <span>쉽게</span> 만드는 <b>체계화 전문가</b></h1>
<div class="about"><p>공공기관 시스템부터 AI·IoT, 이커머스, 모바일 앱, SaaS까지 다양한 분야에서 서비스의 기획부터 개발, 운영까지 맡아 왔습니다.</p>
<p>복잡한 일에서 규칙을 찾고, 흩어진 정보를 연결해 사람들이 원하는 일을 더 쉽게 해낼 수 있도록 돕습니다.</p></div>
<div class="links actions"><a href="#projects">Dwon’s Projects <b>↓</b></a><a href="notes/">Dwon’s Log ↗</a></div></div>
${portrait}</div>
<div class="block" id="projects"><div class="heading"><h2>Dwon’s Projects</h2><a href="#archive">다른 프로젝트 ${work.length-3}개 ↓</a></div>
<div class="featured">${work.slice(0,3).join('')}</div>
<h2 id="archive">다른 프로젝트 <small>${work.length-3}</small></h2>
<div class="archive">${work.slice(3).join('')}</div></div>
<div class="block"><div class="heading"><h2>Dwon’s Log</h2><a href="notes/">전체 글 보기 ↗</a></div>
${rows.slice(0,3).map(row=>row.replace('href="../','href="')).join('')}</div>
<div class="block bio" id="career"><div><h2>경력</h2>
<h3>이공이공 · Software Engineer</h3><small>2026.07 - 현재</small>
<p><a class="out" href="projects/eppo/">EPPO</a>는 ‘업무만 하면 재고가 알아서 관리되는 시스템’입니다. 입출고 업무를 처리하면 상품별 재고와 이동 이력이 자동으로 갱신되고, 유통기한별로 출고 가능한 수량을 확인할 수 있도록 개발하고 있습니다.</p>
<p><strong>사내 AI 전환(AX)</strong>을 주도하고 있습니다. 비개발자가 자신의 업무를 조사·기획·검토로 나누고, AI에 맡길 일과 직접 판단할 일을 구분하도록 교육을 설계합니다. 반복 업무의 절차와 예외를 문서화해 팀이 함께 활용하는 방법도 다룹니다.</p>
<h3>IBRDOS · 개발 팀장</h3><small>2023.05 – 2025.11</small>
<p>공동구매 쇼핑몰과 반려동물 예약 서비스를 기획하고 개발팀을 이끌었습니다. 웹과 앱 개발부터 배포 자동화까지 맡았습니다.</p>
<h3>엑스코어시스템 · 책임 개발자</h3><small>2021.04 – 2023.02</small>
<p>사내 업무 시스템과 공공기관 서비스를 개발하고, 현장 장비에 들어가는 비전 센서 두 종류를 만들었습니다.</p></div>
<div id="how-i-work"><h2>How I Work</h2>
<ol>
<li><h3>관찰합니다.</h3><p>사람들이 어디서 멈추고 무엇을 건너뛰는지 봅니다. <a href="projects/fuel-log/">주유기록</a>에서는 운전자들이 자주 비워 두는 주행거리 입력란에 주목했습니다.</p></li>
<li><h3>분해합니다.</h3><p>복잡한 일을 작은 단계로 나누고 사용자가 직접 할 일을 가려냅니다. <a href="projects/planet-palette/">플래닛팔레트</a>에서는 사진만 고르면 색을 뽑고 행성을 만드는 과정을 눈앞에서 볼 수 있습니다.</p></li>
<li><h3>체계화합니다.</h3><p>흩어진 정보가 어떻게 이어지는지 정리합니다. <a href="projects/supplmarket/">슈플마켓</a>에서는 고객의 결제 한 건을 상품별 배송과 정산 내역까지 연결했습니다.</p></li>
<li><h3>자동화합니다.</h3><p>반복되는 일은 시스템에 맡기고 중요한 판단은 사람에게 남깁니다. <a href="projects/pawpawnut-biz/">포포넛 비즈니스</a>에서는 AI가 통화 내용으로 예약 초안을 만들고 매장 주인이 확인해 확정합니다.</p></li>
<li><h3>진화시킵니다.</h3><p>제가 일하는 방식도 꾸준히 개선합니다. 여러 AI와 동시에 일하다가 할 일을 놓치곤 해서, 대화별로 작업을 관리하는 <a href="projects/relay/">Relay</a>를 만들었습니다.</p></li>
</ol></div></div>
<div class="block" id="contact"><h2>연락처와 채널</h2>${contacts}</div>`))
