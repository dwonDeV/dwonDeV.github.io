## 프로젝트 소개

포포넛 비즈니스에서 축적된 데이터와 인프라를 기반으로, 반려동물 보호자들을 위한 고객용 모바일 애플리케이션입니다. 반려동물 케어 서비스(호텔, 미용, 유치원) 예약, 검색, 리뷰, 커뮤니티 기능을 한곳에 모으는 것을 목표로 했습니다.

포포넛 비즈니스(B2B)와 포포넛(B2C)를 연결하여, 반려동물 케어 산업의 양방향 플랫폼을 구축하는 것이 목표입니다. 업주는 비즈니스 앱으로 예약을 관리하고, 고객은 포포넛 앱으로 예약하고 리뷰를 남기는 구조를 기획했습니다.

## 인원 및 역할

**총 9명** (개발자 4명, 기획자 2명, 디자이너 1명, 마케팅 2명)

**내 역할: 개발 팀장 (Mobile Full-stack Lead Developer)**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **기술 의사결정** | 모바일 프레임워크 선정, 인프라 설계 |
| **아키텍처 설계** | 비즈니스 서버와의 통합 구조 설계, 웹뷰 하이브리드 전략 |
| **개발 관리** | 애자일 스프린트 운영, 코드 리뷰, 개발 일정 관리 |
| **기획 협업** | 모바일 UX 검증, 기술 피드백 |
| **직접 개발** | 핵심 기능 개발, 비즈니스 API 연동, 외부 서비스 통합 |

포포넛 비즈니스의 경험을 바탕으로, 모바일 환경에 맞는 기술 스택과 아키텍처를 설계했습니다. 특히 기존 인프라를 활용하면서도 모바일 특성을 고려한 최적화 작업을 주도했습니다.

## 사용 기술

### 개발 스택

```ts
// Mobile Frontend
React Native (Expo)
TypeScript

// Backend (Shared with Business)
Node.js
Elysia.js
Drizzle ORM

// Database (Shared with Business)
AWS RDS (MySQL)
```

### 인프라 & 배포

```bash
# Mobile App Build & Deployment
Expo EAS Build (iOS/Android)
Expo OTA Updates

# Backend Deployment (Shared)
AWS Elastic Beanstalk

# Additional Servers (Shared)
AWS EC2 - Scheduling Worker
AWS EC2 - Proxy Server

# Storage (Shared)
AWS S3
Cloudflare
```

### 외부 서비스 연동

| 서비스 | 용도 | 특이사항 |
| --- | --- | --- |
| **OpenAI API** | 추천 시스템, 검색 최적화 | 사용자 행동 기반 개인화 |
| **Aligo** | 예약 확정 알림 | 비즈니스와 동일 시스템 |
| **Toss Payments** | 결제 시스템 | 예약 선결제, 포인트 충전 |
| **NICE 본인인증** | 회원가입, 결제 | CI 기반 사용자 통합 |

## 수행 내용

### 1\. 웹뷰 하이브리드 아키텍처 설계

포포넛 비즈니스의 특정 기능들은 비즈니스 패널의 업데이트와 실시간 동기화가 필요했습니다. 예를 들어 **업소 상세 정보, 예약 가능 시간, 가격 정책** 같은 경우 비즈니스 쪽에서 수시로 변경되며, 이를 매번 앱 업데이트로 반영하기에는 비효율적이었습니다.

**문제 상황:**

- 비즈니스 패널 업데이트 시 앱 스토어 심사 대기 (iOS 2~3일)
- 동일한 로직을 네이티브로 중복 개발해야 하는 비효율
- 비즈니스와 고객용 화면의 로직 불일치 위험

**해결 방법: 선택적 웹뷰 하이브리드**

```ts
// 비즈니스와 동기화 필요한 화면: 웹뷰
const WebViewScreens = [
  '/shop/:id',        // 업소 상세
  '/booking/:id',     // 예약 페이지
  '/mypage/bookings', // 내 예약 관리
];

// 모바일 최적화 필요한 화면: 네이티브
const NativeScreens = [
  '/home',            // 홈 피드
  '/search',          // 검색 (복잡한 필터)
  '/chat',            // 채팅 (실시간 통신)
];

// 웹뷰 컴포넌트
function HybridWebView({ route }: { route: string }) {
  return (
    <WebView
      source={{ uri: `https://biz.pawpawnut.com/mobile${route}` }}
      // 네이티브와 웹 간 통신
      onMessage={(event) => {
        const message = JSON.parse(event.nativeEvent.data);
        if (message.type === 'BOOKING_COMPLETE') {
          // 예약 완료 시 네이티브 화면으로 이동
          navigation.navigate('BookingSuccess');
        }
      }}
      injectedJavaScript={`
        // 모바일 환경 감지
        window.isNativeApp = true;
        window.postMessage = (data) => {
          window.ReactNativeWebView.postMessage(JSON.stringify(data));
        };
      `}
    />
  );
}
```

**얻은 이점:**

| 이점 | 설명 |
| --- | --- |
| **실시간 동기화** | 비즈니스 패널 업데이트가 즉시 고객용 앱에 반영 |
| **유지보수성 향상** | 하나의 코드베이스로 양쪽 관리 |
| **사용자 접근성** | 앱 없이도 웹에서 동일한 페이지 접근 가능 |
| **개발 속도** | 네이티브 중복 개발 불필요 |

단, 모바일 네이티브의 장점(부드러운 애니메이션, 번들 사이즈 최적화)이 중요한 화면은 네이티브로 개발하여 사용자 경험을 해치지 않도록 했습니다.

### 2\. CI 기반 사용자 통합 시스템

포포넛 비즈니스를 사용하던 기존 업주들이 고객으로 포포넛 앱을 사용하는 경우가 있었습니다. 이때 동일인이지만 별도 계정으로 관리되면 데이터 분산과 사용자 경험 저하가 발생했습니다.

**해결 방법: NICE 본인인증 CI 활용**

본인인증 결과를 두 서비스의 계정과 대조해 같은 사람의 계정을 연결했습니다.

**CI(Connecting Information)란?**

NICE 본인인증에서 제공하는 개인별 고유 식별값으로, 동일인에 대해 항상 같은 값을 반환하는 **암호화된 문자열**입니다. 주민등록번호와 달리 CI는 사이트마다 다르지 않아, 다양한 서비스에서 동일인 판별에 활용할 수 있습니다.

이를 통해 비즈니스 계정과 고객 계정을 매끄럽게 통합하여, 사용자 데이터를 일관되게 관리할 수 있게 되었습니다.

### 3. 기존 인프라 활용 및 확장

포포넛 비즈니스에서 구축한 인프라를 최대한 활용하면서, 모바일 환경에 필요한 추가 기능만 구현했습니다.

**공유하는 인프라:**

기존 매장 서비스와 예약 API, 데이터베이스, 파일 저장소를 함께 사용했습니다.

**모바일 전용 기능:**

```ts
// Push 알림 (Expo Notifications)
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// 위치 기반 서비스 (Expo Location)
import * as Location from 'expo-location';

const location = await Location.getCurrentPositionAsync({});
const nearbyShops = await searchShopsByLocation({
  lat: location.coords.latitude,
  lng: location.coords.longitude,
  radius: 5000 // 5km
});

// 사진 업로드 (Expo ImagePicker)
import * as ImagePicker from 'expo-image-picker';

const result = await ImagePicker.launchCameraAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  quality: 0.8,
});
```

기존 인프라를 활용하면서 모바일 특화 기능만 추가하여, 개발 기간을 단축하고 예산을 절감했습니다.

## 기술적 의사결정 과정

### Why React Native + Expo?

모바일 앱 개발 방식으로 Flutter, React Native, 네이티브 개발 등을 검토했습니다.

**선택 이유:**

| 기준 | React Native + Expo |
| --- | --- |
| **기존 코드 재사용** | Next.js(비즈니스)와 동일한 React + TypeScript |
| **개발자 학습 곡선** | 프론트엔드 팀이 기존 React 경험 활용 가능 |
| **OTA 업데이트** | 스토어 심사 없이 로직/UI 수정 가능 |
| **개발 속도** | Expo의 풍부한 SDK로 빠른 프로토타입 |
| **크로스 플랫폼** | 단일 코드베이스로 iOS/Android 동시 지원 |

Flutter는 성능이 뛰어나지만, Dart 언어를 새로 배워야 하고 기존 Next.js 코드를 재사용할 수 없어 비효율적이라고 판단했습니다.

### Why Hybrid (Native + WebView)?

**전체 웹뷰 vs 전체 네이티브 vs 하이브리드**

| 방식 | 장점 | 단점 |
| --- | --- | --- |
| **전체 웹뷰** | 유지보수 쉬움 | 모바일 UX 부족, 성능 저하 |
| **전체 네이티브** | 최고의 UX | 개발 비용 높음, 비즈니스와 로직 불일치 |
| **하이브리드** | 적재적소, 유지보수성 + UX 균형 | 설계 복잡도 |

하이브리드 방식을 선택하여, **비즈니스와 동기화가 필요한 화면은 웹뷰**, **모바일 특화 기능은 네이티브**로 구현하며 각각의 장점을 취했습니다.

## 프로젝트 회고

### 개발 당시 진행 상황

당시에는 검색과 예약, 리뷰 기능을 개발하는 단계였습니다.

```ts
// 현재 완료된 기능
✅ 회원가입 / 로그인 (CI 기반 통합)
✅ 업소 검색 (위치 기반)
✅ 업소 상세 (웹뷰 하이브리드)
✅ 예약 페이지 (웹뷰)
✅ 내 예약 관리 (웹뷰)

// 개발 예정 기능
🚧 리뷰 작성 및 관리
🚧 커뮤니티 기능
🚧 AI 추천 시스템
🚧 Push 알림 최적화
```

### 개인적 성장

포포넛 비즈니스의 경험을 바탕으로 모바일 프로젝트를 주도하며 다음을 배웠습니다.

1. **플랫폼 간 아키텍처 설계**: 웹과 모바일의 특성을 이해하고, 각각의 장점을 활용하는 하이브리드 전략을 수립했습니다.
2. **기존 자산 활용**: 모든 것을 처음부터 만들 필요는 없습니다. 기존 인프라와 코드를 최대한 활용하면서, 새로운 플랫폼에 필요한 기능만 추가하는 점진적 접근법이 효율적입니다.
3. **사용자 데이터 통합**: CI를 활용한 사용자 통합은 단순한 기술 구현을 넘어, 사용자 경험을 크게 개선하는 비즈니스 가치를 창출했습니다.
4. **B2B와 B2C의 연결**: 비즈니스(B2B)와 고객용(B2C) 앱을 모두 경험하며, 양쪽을 유기적으로 연결하는 플랫폼 구축의 중요성을 체감했습니다.
