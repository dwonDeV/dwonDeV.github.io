## 인원 및 역할

총 3명 (기획 1명 + 개발 2명)

내 역할: 프론트엔드 개발자

| 담당 영역 | 구체적 역할 |
| --- | --- |
| UI/UX 개발 | 전체 앱 화면 개발 (React Native) |
| IoT 연동 | MQTT 통신 구현, 실시간 침대 제어 |
| 애니메이션 | 로딩, 전환, 피드백 애니메이션 구현 |
| 백엔드 연동 | API 통신, 데이터 상태 관리 |
| 클라이언트 협업 | 요구사항 조율, IoT 제품 개발 동기화 |

협업 방식:

- 프론트엔드(앱) 단독 개발
- 백엔드 개발자와 API 명세 협의
- 클라이언트와 수시 미팅 및 채팅

## 주요 구현 과정

### 침대 제어와 연결 복구

MQTT로 제어 명령을 보내고 기기 상태를 구독했습니다. 연결이 끊어진 뒤에도 다시 제어할 수 있도록 재접속 처리를 추가했습니다.

### 첫 연결 안내

일련번호를 찾는 위치를 실제 제품 사진으로 안내했습니다. 기기 연결을 기다리는 동안에는 제품 사용 방법과 진행 상태를 보여줬습니다.

### 수면 분석과 자동 조절

수면 데이터에 따라 침대 설정을 조절하는 기능을 앱과 연결하고 사용자가 상태 변화를 확인할 수 있도록 했습니다.

## 사용 기술

```
// Frontend (Mobile App)
React Native + TypeScript
Expo (Build & Deployment)

// State Management
React Hooks (useState, useEffect, useContext)

// Animation
react-native-reanimated (Timing, Spring, Fade)

// IoT Communication
MQTT Protocol (Real-time Device Control)
MQTT Broker (Self-hosted)

// UI Components
React Native Paper
Custom Components
```

## 프로젝트 성과 및 회고

### 기술적 성과

| 경험 | 학습 내용 |
| --- | --- |
| MQTT 통신 | IoT 기기 실시간 제어 경험 |
| 애니메이션 | react-native-reanimated로 UX 향상 |
| 사용자 경험 | 기다림을 즐겁게 만드는 UI/UX |
| 외주 협업 | 클라이언트 요구사항 관리 |

### 개인적 성장

1. IoT 통신 경험: HTTP가 아닌 MQTT 프로토콜을 사용하여 IoT 기기와 실시간으로 통신하는 경험을 얻었습니다. Publish-Subscribe 패턴의 장점과 MQTT의 경량성, 저전력 특성을 실무에 적용하며 IoT 개발의 기초를 닦았습니다.
2. 모바일 애니메이션: react-native-reanimated로 다양한 애니메이션을 처음 구현하며, 60 FPS를 유지하기 위한 UI 쓰레드 활용과 타이밍 조절의 중요성을 배웠습니다. 특히 기다림 시간을 즐겁게 만드는 것이 사용자 경험에 크게 기여한다는 것을 체감했습니다.
3. UX 설계 역량: 단순히 기능을 구현하는 것을 넘어, "사용자가 어떻게 느낄까?"를 고민하며 UI/UX를 설계했습니다. 시리얼 번호 위치를 실제 사진으로 표시하고, 연결 대기 시간에 제품 설명을 보여주는 등의 세심한 배려가 사용자 만족도를 크게 향상시킨다는 것을 배웠습니다.
4. IoT 제품 동시 개발: 앱과 IoT 하드웨어가 동시에 개발되는 환경에서 유연한 대응의 중요성을 배웠습니다. 데이터 포맷 변경, 통신 프로토콜 변경 등에 빠르게 대응하며 하위 호환성을 유지하는 방법을 체득했습니다.
