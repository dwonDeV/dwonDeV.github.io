## 프로젝트 소개

운전자들이 주유 내역을 **10초 만에 간편하게** 기록하고 관리할 수 있는 모바일 앱입니다. 주유 금액, 주행거리, 연비 등을 자동으로 계산하고 통계를 제공하여, 차량 유지비를 효율적으로 관리할 수 있도록 돕습니다.

**주요 성과**

- 다운로드: 500+
- DAU: 70+
- 유저수: 2,000+

## 인원 및 역할

**2명** (초기: 개발자 2명 → 이후: 개발자 1명 + 기획자 1명)

**내 역할: 개발 총괄**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **기획** | 기획 단계부터 참여, UX 개선 제안 |
| **개발** | 프론트엔드(앱) & 백엔드 전체 개발 |
| **인프라** | AWS Lambda, RDS, S3 구축 및 관리 |
| **외부 연동** | SMS 인증, 광고 시스템 연동 |
| **유지보수** | 버그 수정, 기능 업데이트, 성능 개선 |

## 사용 기술

### 개발 스택

```ts
// Frontend (Mobile)
React Native + TypeScript
Expo (Build & Deployment)

// Backend
Node.js + Fastify (Server Framework)
Objection.js (ORM)

// Database & Infrastructure
AWS RDS (MySQL)
AWS Lambda (Serverless)
AWS S3 (Media Storage)
```

### 외부 서비스

| 서비스 | 용도 |
| --- | --- |
| **Naver Cloud SMS** | 휴대폰 인증 |
| **Google AdMob** | 광고 배너 |
| **Expo** | 앱 빌드 및 배포 자동화 |

## 수행 내용

### 버전별 개발 히스토리

**Version 1 (2024.03)** - MVP 출시

- 휴대폰 번호 로그인
- 기본 주유 기록 기능
- DB 기반 데이터 저장

**Version 2 (2024.11)** - 사용성 개선

- 디자인 전면 개편
- 차량 다중 등록 기능
- 연간 데이터 종합 보기
- 여러 편의 기능 추가

**Version 3 (2025.01)** - 글로벌 확장

- ID/PW 로그인으로 변경
- 7개 국 언어 지원
- 로그인 플로우 개선

### 1\. Lambda 콜드스타트 문제 해결

운영 중 SMS 전송이 간헐적으로 실패하는 문제가 발생했습니다.

**문제 상황:**

- 초기 호출은 성공하지만, 시간이 지나면 SMS 전송이 실패
- Naver Cloud SMS API에서 401 Unauthorized 에러 반환

**원인 분석:**

함수 초기화 때 만들어 둔 시각이 다음 요청에도 그대로 쓰였습니다.

**문제의 핵심:**

AWS Lambda는 콜드스타트 후 컨테이너를 재사용합니다. 함수 초기화 시점에 생성한 `timestamp`가 고정되어 있어, 다음 호출부터는 오래된 timestamp로 HMAC 서명을 생성하게 되어 Naver SMS API 서명 검증에 실패했습니다.

**해결 방법:**

문자 전송을 요청할 때마다 시각을 다시 읽어 서명하도록 바꿨습니다.

**성과:**

- 문제 파악 및 해결: **2일**
- SMS 전송 실패 완전 해결
- Lambda 컨테이너 재사용 메커니즘에 대한 깊은 이해

### 2\. 호환성 유지 로그인 전환

기존 사용자들의 데이터를 유지하면서 로그인 방식을 변경해야 했습니다.

**요구사항:**

- Version 1,2: 휴대폰 번호 SMS 인증
- Version 3: ID/Password 로그인
- 기존 사용자 데이터 유지
- 자연스러운 사용자 경험

**구현 전략:**

이전 계정을 유지한 채 새로운 로그인 방식으로 전환할 수 있도록 두 로그인 절차를 함께 지원했습니다.

**특징:**

- 기존 JWT 토큰 구조(`user_pk`) 유지로 호환성 보장
- 계정 전환을 강제하지 않고 선택적으로 유도
- 두 방식 모두 지원하여 사용자 편의성 극대화

### 3\. 라이브러리 없는 다국어 구현

**문제 상황:**

- 기존에 사용하던 커스텀 JSON 포맷이 i18n 라이브러리 포맷과 달라 변환이 어려움
- 7개 국 언어 지원 필요

**우리의 JSON 포맷:**

```json
{
  "ko": {
    "welcome": "환영합니다",
    "login": {
      "title": "로그인",
      "button": "로그인하기"
    }
  },
  "en": {
    "welcome": "Welcome",
    "login": {
      "title": "Login",
      "button": "Sign In"
    }
  }
}
```

**React Context 기반 구현:**

```ts
// 1. Context 생성
interface I18nContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType>(null!);

// 2. Provider 구현
const I18nProvider: React.FC = ({ children }) => {
  const [language, setLanguage] = useState('ko');
  const translations = require(`./locales/${language}.json`);

  const t = (key: string) => {
    const keys = key.split('.');
    let value = translations[language];

    for (const k of keys) {
      value = value?.[k];
    }

    return value || key;
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

// 3. Hook 사용
const LoginScreen = () => {
  const { t, language, setLanguage } = useI18n();

  return (
    <View>
      <Text>{t('login.title')}</Text>
      <Button>{t('login.button')}</Button>

      <LanguageSelector
        current={language}
        onChange={setLanguage}
        languages={['ko', 'en', 'ja', 'zh', 'vi', 'es', 'fr']}
      />
    </View>
  );
};
```

**장점:**

- 기존 JSON 포맷 그대로 사용
- 외부 라이브러리 의존성 없음 (번들 크기 감소)
- React 기본 기능만으로 구현하여 과도한 추상화 방지

### 4\. 스마트 자동 계산 로직

주유 기록 시 여러 데이터를 입력하는 것이 번거롭다는 피드백을 받았습니다.

**필수 입력 항목:**

- 현재 주유 금액
- 리터당 단가
- 현재 총 주행거리 (계기판 수치)

**해결 방법: 과거 데이터 기반 예측**

```ts
interface FuelRecord {
  amount: number;           // 주유 금액
  pricePerLiter: number;    // 리터당 단가
  totalKm: number;          // 총 주행거리
  fuelEfficiency: number;   // 연비 (km/L)
}

// 자동 계산 로직
const calculateTotalKm = (
  prevRecord: FuelRecord,
  currentAmount: number,
  currentPricePerLiter: number
): number => {
  // 현재 주유량 (L) = 주유 금액 / 리터당 단가
  const currentLiters = currentAmount / currentPricePerLiter;

  // 예상 주행거리 = 직전 연비 * 현재 주유량
  const expectedKm = prevRecord.fuelEfficiency * currentLiters;

  // 예상 총 주행거리 = 직전 총 주행거리 + 예상 주행거리
  return prevRecord.totalKm + expectedKm;
};

// UI 구현
const AddRecordScreen = () => {
  const [amount, setAmount] = useState('');
  const [pricePerLiter, setPricePerLiter] = useState('');
  const [totalKm, setTotalKm] = useState('');
  const [isAutoCalculated, setIsAutoCalculated] = useState(false);

  const prevRecord = usePreviousRecord();

  useEffect(() => {
    if (amount && pricePerLiter && prevRecord) {
      const calculated = calculateTotalKm(
        prevRecord,
        parseFloat(amount),
        parseFloat(pricePerLiter)
      );

      setTotalKm(calculated.toFixed(1));
      setIsAutoCalculated(true);
    }
  }, [amount, pricePerLiter]);

  return (
    <View>
      <Input
        label="주유 금액"
        value={amount}
        onChange={setAmount}
      />
      <Input
        label="리터당 단가"
        value={pricePerLiter}
        onChange={setPricePerLiter}
      />
      <Input
        label="총 주행거리"
        value={totalKm}
        onChange={setTotalKm}
        suffix={isAutoCalculated && "자동 계산"}
        editable={true} // 수동 수정 가능
      />
    </View>
  );
};
```

“총 주행거리” 필드의 누락 건수가 업데이트 전 20일간 157건에서 이후 20일간 105건으로 약 33% 감소한 것을 관측하였습니다.

**성과:**

- 입력 항목 3개 → 2개로 감소

- 수동 수정 가능하여 유연성 유지

## 기술적 의사결정

### Why React Native?

| 선택 이유 | 설명 |
| --- | --- |
| **크로스 플랫폼** | iOS/Android 동시 개발로 2인 팀 효율성 극대화 |
| **Expo 생태계** | OTA 업데이트, 쉬운 빌드/배포 |
| **활발한 커뮤니티** | 풍부한 라이브러리와 문제 해결 리소스 |

### Why AWS Lambda?

| 선택 이유 | 설명 |
| --- | --- |
| **비용 효율** | 사용한 만큼만 과금, 초기 비용 최소화 |
| **서버 관리 불필요** | 인프라 운영 부담 제로 |
| **확장성** | 사용자 증가 시 자동 스케일링 |

## 프로젝트 성과

### 비즈니스 성과

| 지표 | 수치 |
| --- | --- |
| **다운로드** | 500+ |
| **DAU** | 70+ |
| **MAU** | 1,800+ |

| **지원 언어** | 7개국 |

### 기술적 성과

| 지표 | 개선 내용 |
| --- | --- |
| **SMS 전송** | Lambda 콜드스타트 이슈 해결 |
| **로그인 전환** | 호환성 유지하며 ID/PW 지원 |
| **다국어 지원** | 라이브러리 없이 7개국 언어 |

### 개인적 성장

1. **서버리스 아키텍처 이해**: Lambda 콜드스타트와 컨테이너 재사용 메커니즘에 대한 깊은 이해를 얻었습니다. 특히 상태 관리의 중요성과 timestamp 같은 시간 기반 데이터의 주의점을 배웠습니다.
2. **호환성 유지 설계**: 기존 사용자의 데이터를 유지하면서 새로운 기능을 추가하는 방법을 배웠습니다. JWT 토큰 구조를 유지하면서 로그인 방식을 전환한 경험은 후향 호환성의 중요성을 일깨워줬습니다.
3. **사용자 경험 최적화**: 실제 사용 패턴을 분석하여 입력 항목을 줄이고 자동 계산을 구현한 경험은, 사용자의 피드백을 기술적으로 해결하는 능력을 기르는 계기가 되었습니다.
4. **경량화 설계**: 외부 라이브러리 대신 직접 구현을 선택하여 번들 크기를 줄이고 성능을 향상시킨 경험을 통해, 항상 라이브러리가 정답은 아니라는 것을 배웠습니다.

**프로젝트 규모**: 2인 프로젝트
