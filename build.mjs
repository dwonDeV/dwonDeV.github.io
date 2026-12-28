import {mark,portrait,art} from './artwork.mjs'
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
<header><a href="${prefix||'./'}">${mark}Dwon</a><div class="links"><a href="${prefix||'./'}#projects">프로젝트</a><a href="${prefix}notes/">개발 노트</a><a href="${prefix||'./'}#contact">연락처</a></div></header>
<main>${html}</main><footer><a href="${prefix||'./'}">강두원 · Dwon</a><a href="#">맨 위로 ↑</a></footer></html>`
}
const rows=posts.map(([slug,title,cat],i)=>{
 const body=md.render(fs.readFileSync('posts/'+slug+'.md','utf8'))
 const next=posts[(i+1)%posts.length]
 fs.mkdirSync(dir+slug,{recursive:true})
 fs.writeFileSync(dir+slug+'/index.html',page(title,descriptions[i],`
 <article><a href="../notes/">← 전체 글</a><div class="label">${cat} / 0${i+1}</div><h1>${title}</h1>
 <section>${body}</section><a class="next" href="../${next[0]}/">다음 글 ↗　${next[1]}</a></article>`,'../'))
 return `<a class="row" href="../${slug}/" data-kind="${cat}"><small>0${i+1}</small><div><strong>${title}</strong><p>${descriptions[i]}</p></div><em>${cat}</em><b>↗</b></a>`
})
const orbit=`<svg viewBox="0 0 300 200" aria-hidden="true"><g transform="rotate(-22 150 100)" fill="none" stroke="#121f40">
<circle cx="150" cy="100" r="68" fill="#ffcf44"/>
${[14,31,50].map(r=>`<ellipse cx="150" cy="100" rx="${r}" ry="68"/>`).join('')}
<path d="M82 100h136M94 62h112M94 138h112"/>
<ellipse cx="150" cy="100" rx="138" ry="29"/><circle cx="37" cy="117" r="8" fill="#ff8156"/></g><path fill="#254eda" d="M242 12l3 14 14 3-14 3-3 14-3-14-14-3 14-3Z"/></svg>`
fs.writeFileSync(dir+'notes/index.html',page('개발 노트 · 강두원','Dwon의 개발 학습 기록',`
<div class="hero"><div><div class="label">DWON / DEV NOTES</div><h1>개발 노트</h1><p>직접 만들고, 궁금한 원리를 파고든 기록.</p></div>${orbit}</div>
<nav>${['전체','Theory','Technique'].map((c,i)=>`<button aria-pressed="${!i}" data-kind="${i?c:''}">${['전체','이론','기술'][i]} ${i?posts.filter(p=>p[2]===c).length:posts.length}</button>`).join('')}</nav>
${rows.join('')}
<script>
document.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 document.querySelectorAll('.row').forEach(a=>a.hidden=!!btn.dataset.kind&&a.dataset.kind!==btn.dataset.kind)
})
</script>`,'../'))

const title='일을 쉽게 만드는 개발자'
const contacts=`<div class="links socials">
<a href="mailto:dowon.kang95@gmail.com">dowon.kang95@gmail.com ↗</a>
<a href="https://github.com/dwonDeV">GitHub ↗</a>
<a href="https://www.linkedin.com/in/%EB%91%90%EC%9B%90-%EA%B0%95-293bb9397/">LinkedIn ↗</a>
<a href="https://developer-dwon.tistory.com/">Tistory ↗</a></div>`
const work=projects.map(([slug,name,date,org,role,stack,summary,problem,solution,url],i)=>{
 const next=projects[(i+1)%projects.length]
 const path='projects/'+slug+'/'
 fs.mkdirSync(dir+path,{recursive:true})
 fs.writeFileSync(dir+path+'index.html',page(name+' · 강두원',summary,`
 <article><a href="../../#projects">← 프로젝트 목록</a>
 <div class="label">PROJECT / ${String(i+1).padStart(2,'0')}</div>
 <h1>${name}</h1>${art(i)}<h2>${summary}</h2>
 <div class="facts">${org}　·　${date}<br>${role}<br>${stack}</div>
 <section><p>${problem}</p><p>${solution}</p>
 ${url?`<a class="out" href="${url}">${slug==='relay'?'GitHub':'서비스'}에서 보기 ↗</a>`:''}</section>
 <a class="next" href="../${next[0]}/">다음 프로젝트　${next[1]} ↗</a></article>`,'../../'))
 return `<a class="work" href="${path}">${art(i)}<small>${date}</small><strong>${name}</strong>
 <p>${summary}</p><div>${role}　↗</div></a>`
})
fs.writeFileSync(dir+'index.html',page(title,'강두원의 포트폴리오와 개발 노트',`
<div class="intro"><div class="lead"><div class="label">강두원　/　BACKEND DEVELOPER</div>
<h1>일을 <span>쉽게</span> 만드는 개발자</h1>
<p>천문우주학을 공부하고, 지금은 코드를 씁니다.<br>반복되는 일을 줄이는 서비스를 만듭니다.</p>
<div class="links actions"><a href="#projects">프로젝트 보기 <b>↓</b></a><a href="notes/">개발 노트 ↗</a></div></div>
${portrait}</div>
<div class="block" id="projects"><div class="heading"><h2>대표 프로젝트</h2><a href="#archive">다른 프로젝트 ${work.length-3}개 ↓</a></div>
<div class="featured">${work.slice(0,3).join('')}</div>
<h2 id="archive">다른 프로젝트 <small>${work.length-3}</small></h2>
<div class="archive">${work.slice(3).join('')}</div></div>
<div class="block"><div class="heading"><h2>개발 노트</h2><a href="notes/">전체 글 보기 ↗</a></div>
${rows.slice(0,3).map(row=>row.replace('href="../','href="')).join('')}</div>
<div class="block bio"><div><h2>경력</h2>
<h3>IBRDOS · 개발 팀장</h3><small>2023.05 – 2025.11</small>
<p>공동구매 쇼핑몰과 반려동물 예약 서비스를 기획하고 개발팀을 이끌었습니다. 웹과 앱 개발부터 배포 자동화까지 맡았습니다.</p>
<h3>엑스코어시스템 · 책임 개발자</h3><small>2021.04 – 2023.02</small>
<p>사내 업무 시스템과 공공기관 서비스를 개발하고, 현장 장비에 들어가는 비전 센서 두 종류를 만들었습니다.</p></div>
<div><h2>사용해 본 기술</h2>
<h3>언어와 프레임워크</h3><p>Java, JavaScript, TypeScript, Python, Spring, Node.js, NestJS, React, React Native, Next.js, Expo</p>
<h3>데이터베이스</h3><p>MySQL, MariaDB, Oracle, MongoDB, Redis, SQLite</p>
<h3>인프라와 도구</h3><p>AWS, GCP, Jenkins, Docker, Vercel, Cloudflare, OpenCV</p></div></div>
<div class="block" id="contact"><h2>연락처와 채널</h2>${contacts}</div>`))
