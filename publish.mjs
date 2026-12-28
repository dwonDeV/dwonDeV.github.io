// Public, reviewed excerpts from 발자취. Supply the private Notion page content over stdin only.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {projects} from './projects.mjs'
const redactions={
  "pawpawnut-biz": {
    "3": "알림톡에 연결한 프록시가 실행 환경을 구분해 해당 화면으로 안내하도록 구성했습니다.",
    "4": "메인 서버는 실행할 작업을 제공하고, 별도의 스케줄링 서버가 시각에 맞춰 호출하게 했습니다."
  },
  "pawpawnut": {
    "3": "본인인증 결과를 두 서비스의 계정과 대조해 같은 사람의 계정을 연결했습니다.",
    "4": "기존 매장 서비스와 예약 API, 데이터베이스, 파일 저장소를 함께 사용했습니다."
  },
  "supplmarket": {
    "6": "판매 실적과 수수료로 정산 금액을 계산하고, 같은 정산서 모듈을 여러 화면에서 호출했습니다."
  },
  "fuel-log": {
    "1": "함수 초기화 때 만들어 둔 시각이 다음 요청에도 그대로 쓰였습니다.",
    "2": "문자 전송을 요청할 때마다 시각을 다시 읽어 서명하도록 바꿨습니다.",
    "3": "이전 계정을 유지한 채 새로운 로그인 방식으로 전환할 수 있도록 두 로그인 절차를 함께 지원했습니다."
  },
  "ddib": {
    "2": "채팅방을 열 때 1초 간격으로 새 메시지를 확인하고 나가면 타이머를 정리했습니다."
  },
  "insurance": {
    "1": "데이터 요청과 화면 갱신 코드가 하나의 페이지에 섞여 있었습니다.",
    "2": "입력 화면과 목록을 컴포넌트로 나누고 상태가 바뀔 때 화면을 갱신하게 했습니다.",
    "3": "모든 첨부 문서를 올린 뒤 지원 정보를 전송했습니다.",
    "4": "누락된 값을 확인하고 전화번호와 날짜 형식을 ERP 규격에 맞췄습니다.",
    "5": "지원서마다 처리 단계와 성공 여부, 실패 원인을 남겼습니다.",
    "9": "발생 시각과 실패 단계, 오류 코드, 재시도 계획을 함께 전달했습니다.",
    "6": "지원서 식별자로 로그를 조회해 전송과 접수 중 어느 단계가 실패했는지 확인합니다."
  },
  "pokke": {
    "1": "소셜 로그인 요청을 Cognito로 전달하고 같은 화면에서 인증 결과를 처리했습니다.",
    "2": "서버 요청을 보내는 공통 모듈이 인증 상태를 확인하고 필요한 경우 토큰을 갱신합니다."
  },
  "atflee": {
    "1": "앱과 침대를 연결한 뒤 제어 명령을 보내고 기기 상태를 구독했습니다.",
    "3": "연결이 복구되면 상태를 다시 받아 제어 화면을 갱신하도록 했습니다."
  },
  "xportal": {
    "0": "결재 기능을 실행하기 전에 사용자의 부서와 직급, 직책을 확인합니다."
  }
}
function publish(slug, source) {
  function format(text) {
    return text
      .replace(/<image [^>]*?\/>|<image [^>]*>[\s\S]*?<\/image>|<(?:embed|video) [^>]*>|!\[.*?\]\(.*?\)/g,'')
      .replace(/<\/?(?:column|columns|span|p|quote|u|video|embed)(?: [^>]*)?>/g,'')
      .replace(/<h([23])[^>]*>\s*([\s\S]*?)\s*<\/h\1>/g,(_,n,title)=>'\n'+'#'.repeat(n)+' '+title+'\n')
      .replace(/<b>([^<]*[)!.])\s*<\/b>(?=[가-힣])/g,'$1').replace(/<\/?b>/g,'**').replace(/<\/?code>/g,'\x60').replace(/<br\s*\/?>/g,' ')
      .replace(/<table\b[^>]*>([\s\S]*?)<\/table>/g,(_,t)=>{
        const rows=Array.from(t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g),m=>Array.from(m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g),c=>c[1].trim().replace(/\n/g,' ').replace(/\|/g,'\\|')))
        if(!rows.length)throw Error('Empty table')
        rows.splice(1,0,rows[0].map(()=> '---'))
        return '\n'+rows.map(r=>'| '+r.join(' | ')+' |').join('\n')+'\n'
      })
      .replace(/<li[^>]*>\s*/g,'- ').replace(/\s*<\/li>/g,'').replace(/<\/?[uo]l>/g,'')
      .replace(/^## [^\p{L}\p{N}#]+/gmu,'## ').replace(/^## 개요\s*$/gm,'## 프로젝트 소개\n')
      .replace(/^\s*\{color="[^"]*"\}\s*$/gm,'').replace(/ \{color="[^"]+"\}/g,'')
      .replace(/^---\s*$/gm,'').replace(/^(\*\*)?(프로젝트 상태|운영 상태|상태)(\*\*)?: .+$/gm,'')
      .replace(/^.*(?:현재 \*\*운영 중|현재 상태: 운영 중|서비스 상태\*\* \| 운영 중).*$/gm,'')
      .replace(/현재 포포넛 앱은 .*$/m,'당시에는 검색과 예약, 리뷰 기능을 개발하는 단계였습니다.').replace('현재 진행 상황','개발 당시 진행 상황')
      .replace('팀로워','팔로워').replace('현재 **19명의','프로젝트 당시 **19명의')
      .replace('기존 157건(업데이트 이전 20일)에서 이후 105건(업데이트 이후 20일)으로 약 31% 감소','업데이트 전 20일간 157건에서 이후 20일간 105건으로 약 33% 감소').replace('누락율이','누락 건수가').replaceAll('컸테이너','컨테이너').replaceAll('획듍','획득').replace(/구현 코드( 예시)?:/g,'구현 방법:').replace(/^코드 예시$/gm,'처리 방식').replace(/\\~/g,'~')
      .replace(/https?:\/\/(?:api|dev\.biz|preview\.biz|redirect)\.pawpawnut\.com/gi,'https://service.example.com')
  }
  const parts=source.split(/(^\x60\x60\x60[^\n]*\n[\s\S]*?^\x60\x60\x60[ \t]*$)/gm)
  const md=parts.map((part,i)=>{
    const substitute=redactions[slug]?.[(i-1)/2]
    if(substitute)return substitute+'\n'
    if(i%2===0)return format(part).replace(/\n{3,}/g,'\n\n')
    // Authentication, routing, and integration samples with account information are omitted.
    if(/createHmac|userPhone|bcrypt|mqtt\.connect|AUTHORIZATION|accessToken|password:|api\.pawpawnut|dev\.biz\.pawpawnut|redirect\.pawpawnut|applicantId=|\/api\/|\/var\/log|applicant\.phone|user_pk|error\.stack|@aws-amplify|process\.env/i.test(part))throw Error(slug+' review sample')
    return part.replace(/ \{color="[^"]+"\}/g,'')
  }).join('').trim()
  // EPPO's private notes stay in Notion. Only reviewed public sections are exported.
  const eppoSections = ['프로젝트 소개','인원 및 역할','용어사전과 AI 에이전트 비프리','사용 기술','기술적 의사결정 과정','구현과 검증']
  const chapters=md.split(/^## /m).slice(1).filter(s=>!s.startsWith('서비스 화면')).map(s=>s.trim())
    .filter(s=>slug!=='eppo'||eppoSections.includes(s.split('\n')[0]))
  if(chapters.length<4||!chapters[0].startsWith('프로젝트 소개'))throw Error(slug+' missing sections')
  const out='## '+chapters.join('\n\n## ')+'\n'
  if(/notion-file|attachment:|space_id|app\.notion\.com|notion\.so|<unknown|<mention-|file:\/\/|\/Users\/|[A-Za-z0-9_.]+@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(out))throw Error(slug+' review private references')
  return out
    .replace(/^.*(?:이미지 삽입 영역|광고 수익|누락율 약|기록 시간.*(?:10초|8초)|기록 시간 평균|월간 광고|자동 계산 정확도|오차율 5%|상태\*\*: .*운영 중).*$/gm,'')
    .replace(/v1에서 \+[\d%]+ 수익 달성 후/, 'v1에서').replace(/v1에서 \+[\d%]+ 수익 후 -[\d%]+ 손실을 경험하면서/, 'v1을 운영하면서')
    .replaceAll('****','')
    .replace('쉽운 빌드','쉬운 빌드').replace('풀림한 커뮤니티','활발한 커뮤니티')
    .replace('리뷰, 커뮤니티 기능을 통합하여 제공합니다.', '리뷰, 커뮤니티 기능을 한곳에 모으는 것을 목표로 했습니다.')
    .replace('생태계를 만들고 있습니다.', '구조를 기획했습니다.')
    .replace('앱플리','앳플리').replace('구현 코드 예시','구현 방법')
    .replace(/ +\*\*$/gm,'**')
    .replace(/^\*\*클라이언트 피드백:\*\*\n\n".*"$/gm,'')
    .replace(/(### 클라이언트 피드백\n\n)[\s\S]*?(?=### )/g,'')
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
}

const approved=JSON.parse(fs.readFileSync('approved.json','utf8'))
const slug=process.argv[2]
if(!projects.some(([id])=>id===slug))throw Error('Unknown project')
const source=fs.readFileSync(0,'utf8').trim()
const digest=createHash('sha256').update(source).digest('hex')
const output=publish(slug,source)
if(approved[slug]!==digest){
  console.error('Review changed content, code samples, images and captions before publishing. Source SHA256:',digest)
  process.stdout.write(output)
  process.exitCode=1
}else{
  fs.writeFileSync('projects/'+slug+'.md',output)
}
