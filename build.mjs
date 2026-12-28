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
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(dir+'.nojekyll','')
for(const f of ['diagram.svg','style.css'])fs.copyFileSync(f,dir+f)
fs.copyFileSync('node_modules/highlight.js/styles/github-dark.min.css',dir+'code.css')
function page(title,desc,html,prefix=''){
return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Dwon</title><meta name="description" content="${desc}"><link rel="stylesheet" href="${prefix}style.css"><link rel="stylesheet" href="${prefix}code.css">
<header><a href="${prefix||'./'}"><span>✳</span> Dwon</a><a href="https://github.com/dwonDeV">GitHub ↗</a></header>
<main>${html}</main><footer><a href="${prefix||'./'}">Dwon / 개발 노트</a><a href="#">맨 위로 ↑</a></footer></html>`
}
const rows=posts.map(([slug,title,cat],i)=>{
 const body=md.render(fs.readFileSync('posts/'+slug+'.md','utf8'))
 const next=posts[(i+1)%posts.length]
 fs.mkdirSync(dir+slug,{recursive:true})
 fs.writeFileSync(dir+slug+'/index.html',page(title,descriptions[i],`
 <article><a href="../">← 전체 글</a><div class="label">${cat} / 0${i+1}</div><h1>${title}</h1>
 <section>${body}</section><a class="next" href="../${next[0]}/">다음 글 ↗　${next[1]}</a></article>`,'../'))
 return `<a class="row" href="${slug}/" data-kind="${cat}"><small>0${i+1}</small><div><strong>${title}</strong><p>${descriptions[i]}</p></div><em>${cat}</em><b>↗</b></a>`
})
const orbit=`<svg viewBox="0 0 300 200" aria-hidden="true"><g transform="rotate(-22 150 100)" fill="none" stroke="#193e36">
<circle cx="150" cy="100" r="68" fill="#b3ed96"/>
${[14,31,50].map(r=>`<ellipse cx="150" cy="100" rx="${r}" ry="68"/>`).join('')}
<path d="M82 100h136M94 62h112M94 138h112"/>
<ellipse cx="150" cy="100" rx="138" ry="29"/><circle cx="37" cy="117" r="8" fill="#ff8156"/></g><path fill="#183d35" d="M242 12l3 14 14 3-14 3-3 14-3-14-14-3 14-3Z"/></svg>`
fs.writeFileSync(dir+'index.html',page('개발 노트','Dwon의 개발 학습 기록',`
<div class="hero"><div><div class="label">DWON / DEV NOTES</div><h1>개발 노트</h1><p>직접 만들고, 궁금한 원리를 파고든 기록.</p></div>${orbit}</div>
<nav>${['전체','Theory','Technique'].map((c,i)=>`<button aria-pressed="${!i}" data-kind="${i?c:''}">${['전체','이론','기술'][i]} ${i?posts.filter(p=>p[2]===c).length:posts.length}</button>`).join('')}</nav>
${rows.join('')}
<script>
document.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 document.querySelectorAll('.row').forEach(a=>a.hidden=!!btn.dataset.kind&&a.dataset.kind!==btn.dataset.kind)
})
</script>`))
