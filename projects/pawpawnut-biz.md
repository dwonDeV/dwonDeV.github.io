## 프로젝트 소개

반려동물 케어 서비스(호텔, 미용, 유치원) 업주들이 겪는 예약관리의 어려움을 해결하기 위한 B2B 플랫폼입니다. 업주들은 본업 외에도 상담, 예약관리, 고객 응대 등 많은 업무를 동시에 처리해야 하고, 이 과정에서 예약 실수나 누락이 빈번하게 발생한다는 문제를 발견했습니다.

이를 해결하기 위해 **가상번호 기반 통화 녹음 → STT 변환 → AI 분석 → 자동 예약 생성**이라는 파이프라인을 구축했고, 업주의 개인정보 보호와 업무 효율 향상을 동시에 달성했습니다.

## 인원 및 역할

**총 9명** (개발자 4명, 기획자 2명, 디자이너 1명, 마케팅 2명)

**내 역할: 개발 팀장 (Full-stack Lead Developer)**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **기술 의사결정** | 프로젝트 기술 스택 선정, 아키텍처 설계, 인프라 구축 총괄 |
| **개발 관리** | 애자일 방식의 스프린트 운영, 개발 일정 조율, 업무 분담 |
| **코드 품질 관리** | 코드 리뷰 진행, 개발 컨벤션 수립 |
| **기획 협업** | 기술 검증, 구현 가능성 피드백, 기획 단계부터 참여 |
| **직접 개발** | 인프라 구축, 외부 서비스 연동, 핵심 기능 개발, 유지보수 |

프론트엔드 개발자 2명, 백엔드 개발자 2명과 협업하며 전체 개발 프로세스를 총괄했습니다. 특히 기획팀과 긴밀히 소통하며 비즈니스 요구사항을 기술적으로 검증하고, 실현 가능한 형태로 구체화하는 역할을 수행했습니다.

## 사용 기술

### 개발 스택

```ts
// Frontend
Next.js (React Framework)
TypeScript

// Backend
Node.js
Elysia.js (High-performance Web Framework)
Drizzle ORM

// Database
AWS RDS (MySQL)
Full-Text Search Index
```

### 인프라 & 배포

```bash
# Frontend Deployment
Vercel (자동 배포, Dev, Preview 환경)

# Backend Deployment
AWS Elastic Beanstalk (Blue-Green Deployment)

# Additional Servers
AWS EC2 - Scheduling Worker Server
AWS EC2 - Proxy Server (환경별 라우팅)

# Storage & CDN
AWS S3 (미디어 파일)
Cloudflare (DNS, CDN)
```

### 외부 서비스 연동

| 서비스 | 용도 | 핵심 구현 내용 |
| --- | --- | --- |
| **OpenAI API** | STT, 통화 내용 분석 | GPT-4 기반 예약 정보 추출 및 자동 생성 (정확도 95%) |
| **Callmix** | 가상번호 발급 | 업주 개인정보 보호, 통화 녹음 |
| **Aligo** | 알림톡, SMS | 예약 알림, 마케팅 메시지 |
| **Toss Payments** | 결제 시스템 | 구독 결제, 정기 결제 |

## 수행 내용

### 1. 아키텍처 설계 및 인프라 구축

**Multi-stage 배포 환경 구축**

4단계 개발 환경(Local → Dev → Preview → Production)을 구축하여 단계별 테스트를 체계화했습니다.

```bash
# 환경별 분리 전략
Local        → 로컬 개발
Development  → 기능 개발 및 통합 테스트
Preview      → 스테이징, 최종 QA
Production   → 실서비스
```

하지만 이 과정에서 문제가 발생했습니다. 알림톡 템플릿에 등록된 URL이 프로덕션 주소로 고정되어 있어, 개발/프리뷰 환경에서 테스트할 때마다 잘못된 주소로 리다이렉트되는 현상이 발생했습니다. 또한 Aligo API는 화이트리스트에 등록된 IP에서만 요청을 허용했기 때문에, 각 개발자의 로컬 환경에서는 알림톡 전송 테스트가 불가능했습니다.

**해결 방법:**

알림톡에 연결한 프록시가 실행 환경을 구분해 해당 화면으로 안내하도록 구성했습니다.

이를 통해 환경별 주소 문제를 해결했고, 전 구간에서 원활한 테스트가 가능해졌습니다.

### 2\. 스케줄링 서버 분리를 통한 성능 최적화

예약 알림, 자동 상태 변경 등 다양한 스케줄링 작업이 필요했습니다. 초기에는 메인 서버에 `node-cron`을 사용하려 했으나, 다음과 같은 문제를 예상했습니다.

**문제점:**

- 메인 서버의 리소스를 지속적으로 점유
- 스케줄링 작업 실패 시 서버 전체에 영향
- 스케일 아웃 시 중복 실행 위험

**해결 방법:**

메인 서버는 실행할 작업을 제공하고, 별도의 스케줄링 서버가 시각에 맞춰 호출하게 했습니다.

메인 서버의 부담을 최소화하고, 스케줄링 로직만 독립적으로 관리할 수 있게 되었습니다.

### 3\. AI 기반 자동 예약 생성 시스템

업주들의 가장 큰 pain point는 **전화 상담 중 예약 내용을 놓치거나 잘못 기록하는 것**이었습니다.

**구현 파이프라인:**

```ts
// 1. 가상번호로 통화 → Callmix 자동 녹음
// 2. 녹음 파일 → OpenAI Whisper API (STT)
const transcript = await openai.audio.transcriptions.create({
  file: audioFile,
  model: 'whisper-1',
  language: 'ko'
});

// 3. 텍스트 분석 → GPT-4로 구조화된 예약 정보 추출
const completion = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [{
    role: 'system',
    content: `다음 통화 내용에서 예약 정보를 추출하세요.
    출력 형식: JSON
    {
      "customerName": "고객명",
      "petName": "반려동물 이름",
      "serviceType": "미용/호텔/유치원",
      "dateTime": "YYYY-MM-DD HH:mm",
      "specialNote": "특이사항"
    }`
  }, {
    role: 'user',
    content: transcript.text
  }],
  temperature: 0.3
});

// 4. 자동 예약 생성 (업주 확인 후 최종 저장)
const reservation = JSON.parse(completion.choices[0].message.content);
await createPendingReservation(reservation);
```

**성과:** AI 자동 예약 생성 정확도 **95%** 달성

업주들은 통화 내용을 다시 듣거나 메모를 확인할 필요 없이, AI가 생성한 예약 초안을 확인하고 버튼 하나로 저장할 수 있게 되었습니다.

### 4. Full-Text Search 도입으로 검색 성능 개선

초기에는 고객명/반려동물명 검색에 `LIKE '%keyword%'` 패턴 매칭을 사용했습니다. 하지만 데이터가 늘어나면서 쿼리 속도가 급격히 저하되었습니다.

**Before:**

```sql
SELECT * FROM customers
WHERE name LIKE '%keyword%' OR pet_name LIKE '%keyword%';
-- 인덱스 미사용, Full Table Scan
```

**After:**

```sql
-- Full-Text Index 생성
ALTER TABLE customers
ADD FULLTEXT INDEX ft_search (name, pet_name);

-- Full-Text Search 쿼리
SELECT * FROM customers
WHERE MATCH(name, pet_name) AGAINST('keyword' IN NATURAL LANGUAGE MODE);
-- 10배 이상 속도 향상
```

연관 검색어 자동완성 기능의 응답 속도가 눈에 띄게 개선되었습니다.

### 5\. DB 스키마 동기화 자동화

개발 DB와 프로덕션 DB가 분리되어 있어, 배포할 때마다 스키마 변경 사항을 수동으로 반영해야 했습니다. 이 과정에서 휴먼 에러가 자주 발생했습니다.

**문제 상황:**

- 개발 DB에 컬럼 추가 → 배포 시 프로덕션 DB에 수동 반영 필요
- 인덱스, 트리거 등 누락되는 경우 발생
- 배포 후 에러가 발생해야 문제를 인지

**해결 방법:**

Drizzle ORM의 introspection 기능을 활용해 DB 스키마 비교 스크립트를 작성했습니다.

```ts
// schema-diff.ts
import { drizzle } from 'drizzle-orm/mysql2';

const devDB = drizzle(devConnection);
const prodDB = drizzle(prodConnection);

const devSchema = await devDB.introspect();
const prodSchema = await prodDB.introspect();

// 테이블, 컬럼, 인덱스, 트리거 비교
const diff = compareSchemas(devSchema, prodSchema);

if (diff.length > 0) {
  console.log('⚠️  스키마 차이 발견:');
  diff.forEach(change => {
    console.log(`- ${change.type}: ${change.table}.${change.column}`);
  });

  // 마이그레이션 SQL 자동 생성
  const migrationSQL = generateMigrationSQL(diff);
  console.log('\n실행할 SQL:\n', migrationSQL);
}
```

배포 전 자동으로 스키마 차이를 체크하고, 필요한 마이그레이션 SQL을 생성해주어 휴먼 에러를 최소화했습니다.

## 기술적 의사결정 과정

### Why Elysia.js?

Node.js 백엔드 프레임워크로 Express, NestJS, Fastify 등이 있었지만, Elysia.js를 선택했습니다.

**선택 이유:**

- **Bun 런타임 최적화**: Node.js 대비 3~4배 빠른 성능
- **타입 안정성**: End-to-end type safety (클라이언트까지)
- **직관적인 API**: Express보다 간결하고, NestJS보다 가볍습니다

```ts
// Elysia의 타입 안정성 예시
import { Elysia, t } from 'elysia';

const app = new Elysia()
  .post('/reservation', async ({ body }) => {
    // body는 자동으로 타입 추론됨
    return createReservation(body);
  }, {
    body: t.Object({
      customerName: t.String(),
      serviceType: t.Union([t.Literal('미용'), t.Literal('호텔')]),
      dateTime: t.String({ format: 'date-time' })
    })
  });
```

### Why Drizzle ORM?

- **Type-safe SQL**: 타입스크립트와 완벽한 통합
- **경량**: Prisma 대비 번들 사이즈 작음
- **Raw SQL 접근성**: 복잡한 쿼리도 유연하게 작성 가능
- **Introspection**: 기존 DB 스키마 자동 분석

## 프로젝트 성과 및 회고

### 기술적 성과

| 지표 | 결과 |
| --- | --- |
| **AI 예약 생성 정확도** | 95% |
| **알림톡 전송 성공률** | 99.2% |
| **검색 쿼리 응답 속도** | LIKE 대비 10배 개선 |
| **배포 자동화** | Preview 환경 자동 배포 100% |

### 개인적 성장

이 프로젝트는 **0에서 1을 만드는 경험**이었습니다. 단순히 코드를 작성하는 것을 넘어, 비즈니스 문제를 기술로 해결하는 전 과정에 참여하면서 다음을 배웠습니다.

1. **기술 선택의 중요성**: 초기 기술 스택 결정이 이후 개발 속도와 유지보수성에 큰 영향을 미친다는 것을 체감했습니다.
2. **확장 가능한 아키텍처**: 스케줄링 서버 분리, 프록시 서버 구축 등 초기에 구조를 잘 설계하면 나중에 기능 추가가 훨씬 수월합니다.
3. **실사용자 관점의 개발**: 업주들의 실제 pain point를 해결하는 과정에서, 기술은 수단이지 목적이 아니라는 것을 깨달았습니다. AI 자동 예약 기능이 95% 정확도를 달성했지만, 나머지 5%를 위해 '업주 확인 후 저장' 플로우를 추가한 것처럼, 완벽한 자동화보다 실용적인 자동화가 중요합니다.
4. **팀 리딩의 어려움과 보람**: 개발 일정 조율, 우선순위 결정, 코드 리뷰를 진행하며 팀장으로서의 책임감을 느꼈습니다. 특히 주니어 개발자들에게 기술적 방향을 제시하고, 함께 문제를 해결해 나가는 과정이 값진 경험이었습니다.

**링크**

- 서비스: [https://biz.pawpawnut.com](https://biz.pawpawnut.com)
- Android: [Google Play](https://play.google.com/store/apps/details?id=com.ibrdos.pawpawnutbiz)
- iOS: [App Store](https://apps.apple.com/pt/app/%ED%8F%AC%ED%8F%AC%EB%84%9B-%EB%B9%84%EC%A6%88%EB%8B%88%EC%8A%A4/id6743143732)
