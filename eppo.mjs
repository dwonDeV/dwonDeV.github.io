import {diagram} from './flows.mjs'

const libraryTerms=[
 ['대출','도서 대여','책을 대여한다는 게 무슨 뜻인가요?', '이 도서관에서 ‘도서 대여’는 ‘대출’과 같은 뜻이에요. 정해진 기간 동안 책을 빌리는 걸 말해요.'],
 ['반납일','반납 기한','반납 기한은 무슨 뜻인가요?', '빌린 책을 돌려줘야 하는 마지막 날이에요. 실제 날짜는 내 대출 기록에서 확인할 수 있어요.'],
 ['대출 연장','기간 연장','책을 더 오래 읽고 싶어요.', '이 도서관에서는 ‘대출 연장’이라고 불러요. 대출 기간을 늘려 반납일을 뒤로 미루는 절차예요.']
]
const glossaryExample=`<div class="knowledge-example">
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
 </div>`
const inventoryExample=`<div class="demo" hidden>
 <div class="demo-top"><h3>두 대의 차로 나눠 보내기</h3><small>가상 예시 · 10개</small></div>
 <div class="stock" aria-live="polite" aria-atomic="true">
 <p class="stage"></p>
 ${['출고 전','운송 중','창고 재고','판매 완료'].map(label=>`<div><span>${label}</span><b></b></div>`).join('')}
 </div>
 <div class="demo-controls"><button>처음부터</button><button>운송 시작 →</button></div>
 <a class="out" href="#availability" hidden>남은 7개를 모두 팔 수 있을까요? ↓</a>
</div>`

// 발자취에서 공개를 승인한 본문만 사용하고, 설명 옆에 가상 사례를 배치한다.
export function eppoCase(content,story,md){
 const chapters=Object.fromEntries(content.trim().split(/^## /m).filter(Boolean).map(part=>{
   const [heading,...body]=part.trim().split('\n')
   return [heading,body.join('\n').trim()]
 }))
 const render=title=>md.render(chapters[title])
 const topics=title=>chapters[title].split(/^### /m).filter(Boolean).map(part=>{
   const [heading,...body]=part.trim().split('\n')
   return {heading,html:md.render(body.join('\n'))}
 })
 const decisions=topics('기술적 의사결정 과정')
 const terms=topics('용어사전과 AI 에이전트 비프리')
 if(decisions.length!==3||terms.length!==1)throw Error('Review EPPO examples against the new chapters')
 const notes=topics('구현과 검증')
 const noteIds=['completion','history','availability','warning','testing']
 if(notes.length!==noteIds.length||!notes[2].heading.includes('7개'))throw Error('Review EPPO technical note links')
 const labels=['재고와 로트','워크벤치','자동화','용어사전과 비프리']
 const anchors=['lot','workbench','automation','glossary']
 const examples=[inventoryExample,'','',glossaryExample]
 return `<div class="eppo-intro">
   <div id="part-0"><b>EPPO가 하는 일</b>${render('프로젝트 소개')}</div>
   <div id="part-1"><b>제가 맡은 일</b>${render('인원 및 역할')}</div>
 </div>
 <div class="story">
  <h2>${story.title}</h2>
  <div><p>${story.setup}</p><p>${story.decision}</p></div>
 </div>
 ${diagram(story.flow)}
 <div id="design">
 ${[...decisions,...terms].map(({heading,html},i)=>`<section class="choice" id="${anchors[i]}">
    <div class="choice-copy">
      <div><small>0${i+1}　${labels[i]}</small><h2>${heading}</h2></div>
      <div${i===3?' id="part-2"':''}>${html}</div>
    </div>
${examples[i]}
  </section>`).join('\n')}
 </div>
 <section class="deep">
  <div class="deep-head"><h2>구현과 검증</h2><button hidden>모두 펼치기</button></div>
  <div id="part-3">${render('사용 기술')}</div>
  ${notes.map(({heading,html},i)=>`<details id="${noteIds[i]}"><summary>${heading}</summary><div>${html}</div></details>`).join('\n')}
 </section>`
}
