## 프로젝트 소개

보험설계사의 지원, 교육, 조직 관리, 실적 관리 등을 통합 관리하는 **B2B 플랫폼**입니다. 약 **3,500명의 보험설계사**가 사용 중이며, 외부 ERP 시스템과의 실시간 동기화를 통해 지원자 관리와 조직 현황을 자동화했습니다.

본 프로젝트에서는 **백엔드 개발자**로 참여하여 레거시 코드를 React로 리팩토링하고, 외부 ERP 연동 로직을 구현하며, 실적 데이터 엑셀 추출 기능을 개발했습니다.

## 인원 및 역할

**총 7명** (프론트엔드 2명, 백엔드 2명, 기획 2명, 디자이너 1명)

**내 역할: 백엔드 개발자**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **백엔드 개발** | API 개발, 데이터베이스 설계, 비즈니스 로직 구현 |
| **프론트 리팩토링** | 바닐라 JS → React 전환 (10개 페이지) |
| **외부 연동** | ERP 시스템 실시간 동기화 로직 개발 |
| **데이터 처리** | 실적 데이터 엑셀 추출 스크립트 개발 |
| **협업** | 외부 ERP 업체와 직접 소통 및 트러블슈팅 |

**협업 방식:**

- 백엔드 팀원과 기능별/파일별로 태스크 분담
- 각자 담당 영역 개발 후 코드 리뷰

## 사용 기술

```javascript
// Frontend
React (Refactoring from Vanilla JS)
JavaScript

// Backend
Node.js
Fastify (Web Framework)
Knex.js (SQL Query Builder)

// Database
MySQL

// Infrastructure
AWS EC2

// External Integration
ERP System (Real-time Sync)

// Data Export
write-excel-file/node
```

## 수행 내용

### 1\. 레거시 코드 React 리팩토링

기존 바닐라 JavaScript로 작성된 10개 페이지를 React로 전환하여 유지보수성과 성능을 개선했습니다.

**문제 상황:**

데이터 요청과 화면 갱신 코드가 하나의 페이지에 섞여 있었습니다.

**기존 방식의 문제점:**

- HTML, CSS, JS가 한 파일에 혼재되어 가독성 저하
- `innerHTML`로 전체 재렌더링하여 성능 저하
- 전역 함수 오염으로 부작용 발생 가능성
- 상태 관리가 어려워 버그 추적 어려움
- 코드 재사용 불가

**React로 리팩토링:**

입력 화면과 목록을 컴포넌트로 나누고 상태가 바뀔 때 화면을 갱신하게 했습니다.

**성과:**

| 지표 | Before | After | 개선율 |
| --- | --- | --- | --- |
| **코드 라인 수** | 평균 300줄 | 평균 100줄 | **67% 감소** |
| **페이지 로딩** | 느림 | 빠름 | 체감상 개선 |
| **유지보수성** | 어려움 | 쉬움 | 빠른 장애 대응 |
| **코드 재사용** | 불가능 | 컴포넌트화 | 개발 속도 향상 |

### 2\. 외부 ERP 실시간 동기화

보험설계사 지원자 데이터와 조직 현황을 외부 ERP 시스템과 실시간으로 동기화하는 시스템을 구축했습니다.

**동기화 프로세스:**

모든 첨부 문서를 올린 뒤 지원 정보를 전송했습니다.

**데이터 포맷팅 함수:**

누락된 값을 확인하고 전화번호와 날짜 형식을 ERP 규격에 맞췄습니다.

**트러블슈팅 사례:**

**문제 1: 문서와 JSON 데이터 정합성 불일치**

- **증상**: PDF 문서는 정상 업로드되었으나 JSON 데이터가 누락되거나 불일치
- **원인**: 동시 전송으로 인한 타이밍 이슈
- **해결**: 문서 업로드 완전 종료 후 JSON 데이터 전송

**문제 2: 데이터 포맷 비표준화로 500 에러**

- **증상**: 전화번호에 하이픈 포함, 날짜 포맷 비표준 등으로 ERP에서 거부
- **원인**: 다양한 데이터 입력 포맷 미처리
- **해결**: 모든 케이스 전수조사 후 포맷팅 함수 추가

### 3\. 구조화된 로깅 시스템

ERP 연동의 빠른 트러블슈팅을 위해 체계적인 로깅 시스템을 구축했습니다.

지원서마다 처리 단계와 성공 여부, 실패 원인을 남겼습니다.

**로그 활용 사례:**

지원자가 지원했으나 ERP에 등록되지 않은 문제 발생 시:

지원서 식별자로 로그를 조회해 전송과 접수 중 어느 단계가 실패했는지 확인합니다.

### 4. 자동화된 실적 데이터 엑셀 추출

보름마다 실적 데이터를 엑셀로 추출하는 기능을 자동화했습니다.

```javascript
import writeXlsxFile from 'write-excel-file/node';

// 자동 날짜 계산
const getReportPeriod = () => {
  const now = new Date();
  const day = now.getDate();

  // 1일~15일: 지난달 16일 ~ 이번달 15일
  // 16일~31일: 이번달 1일 ~ 15일
  if (day <= 15) {
    const endDate = new Date(now.getFullYear(), now.getMonth(), 15);
    const startDate = new Date(now.getFullYear(), now.getMonth() - 1, 16);
    return { startDate, endDate };
  } else {
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth(), 15);
    return { startDate, endDate };
  }
};

// 실적 데이터 엑셀 추출
const exportPerformanceReport = async () => {
  const { startDate, endDate } = getReportPeriod();

  // DB에서 실적 데이터 조회
  const performances = await db('performances')
    .whereBetween('created_at', [startDate, endDate])
    .orderBy('department', 'agent_name');

  // 엑셀 헤더
  const header = [
    { value: '부서', fontWeight: 'bold' },
    { value: '설계사명', fontWeight: 'bold' },
    { value: '신규 계약', fontWeight: 'bold', align: 'right' },
    { value: '갱신 계약', fontWeight: 'bold', align: 'right' },
    { value: '총 보험료', fontWeight: 'bold', align: 'right' },
  ];

  // 데이터 행
  const rows = performances.map(p => [
    { type: String, value: p.department },
    { type: String, value: p.agent_name },
    { type: Number, value: p.new_contracts },
    { type: Number, value: p.renewal_contracts },
    { type: Number, value: p.total_premium, format: '#,##0' },
  ]);

  // 엑셀 파일 생성
  const filename = `performance_${startDate.toISOString().split('T')[0]}_${endDate.toISOString().split('T')[0]}.xlsx`;

  await writeXlsxFile([header, ...rows], {
    filePath: `/var/reports/${filename}`,
    sheet: '실적현황'
  });

  logger.info('실적 보고서 생성 완료', {
    filename,
    rowCount: performances.length
  });

  return filename;
};
```

**자동화 효과:**

- 수동으로 날짜 계산 불필요 → 유지보수 공수 감소
- Cron Job으로 정기 실행 가능
- 표준화된 포맷으로 일관성 유지

## 협업에서 배운 교훈

### 외부 업체와의 협업

**소통 방식:**

- 실시간 채팅 채널 운영
- 이슈 트래킹 시스템 활용
- ERP 업체의 예측 못한 요구사항 대응

**핵심 교훈:**

- **상세한 에러 메시지의 중요성**

```javascript
// 나쁨 예시
return res.status(500).json({ error: 'Failed' });

// 좋은 예시
return res.status(500).json({
  code: 'DOCUMENT_UPLOAD_FAILED',
  message: '문서 업로드 실패: resume.pdf (3.2MB) - 파일 크기 초과 (최대 2MB)',
  details: {
    filename: 'resume.pdf',
    fileSize: '3.2MB',
    maxSize: '2MB',
    step: 'document_validation'
  }
});
```

동일한 `500` 에러코드라도 **구체적인 메시지**가 있으면 트러블슈팅 시간이 크게 단축됩니다.

- **명확한 커뮤니케이션**

발생 시각과 실패 단계, 오류 코드, 재시도 계획을 함께 전달했습니다.

간략하고 정확한 정보 전달로 **중복 작업 방지** 및 **빠른 문제 해결**

## 프로젝트 성과

### 기술적 성과

| 지표 | 개선 내용 |
| --- | --- |
| **코드 품질** | 300줄 → 100줄 (67% 감소) |
| **유지보수성** | 레거시 코드 React화로 향상 |
| **데이터 정합성** | 문서/JSON 동기화 문제 해결 |
| **에러 처리** | 모든 케이스 대응 포맷팅 함수 |
| **자동화** | 날짜 자동 계산 엑셀 추출 |

### 플랫폼 현황

- **사용자 수**: 3,500명의 보험설계사

- **ERP 연동**: 실시간 동기화 안정화

### 개인적 성장

1. **레거시 코드 리팩토링**: 바닐라 JS를 React로 전환하며 현대적인 프론트엔드 개발 방법론을 실무에 적용했습니다.
2. **외부 시스템 연동**: ERP 연동 경험을 통해 데이터 정합성, 에러 처리, 로깅의 중요성을 체감했습니다.
3. **상세한 에러 핸들링**: 모든 케이스를 고려한 데이터 포맷팅과 구체적인 에러 메시지의 가치를 배웠습니다.
4. **협업 커뮤니케이션**: 외부 업체와의 협업을 통해 명확하고 간결한 소통의 중요성을 실감했습니다.
