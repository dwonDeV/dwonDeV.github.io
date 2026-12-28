## 인원 및 역할

1인 프로젝트 — 기획·디자인·개발·배포·마케팅 전부 담당

| 담당 영역 | 구체적 역할 |
| --- | --- |
| 기획 | 서비스 컨셉·기능 정의, UX 플로우 설계 |
| 디자인 | 디자인 시스템, 행성/우주 비주얼, Figma |
| 프론트엔드 | Next.js 전체 UI, 궤도 애니메이션, 오디오/영상 생성 |
| 백엔드/인프라 | Supabase 스키마·RLS, 인증, 스토리지, Vercel 배포 |
| 마케팅 | SNS(쓰레드·인스타) 콘텐츠, 블로그 기술 아티클 |

## 수행 내용

### 버전별 히스토리

v1 (2026.05) - 출시

- 사진 색 분석 → 행성 → 태양계 생성
- 이미지 / MP4 배경화면 저장

v2 (2026.06) - 백엔드 & 확장

- Supabase 백엔드, 구글 로그인, 링크 공유, 내 기록
- 3단계 줌(태양계 → 성단 → 성간 공간) 뷰

v3 (2026.06~) - 몰입 강화

- 직접 합성한 우주 배경음악(BGM) + 영상 사운드
- 사진→행성 변환 과정 시각화, 동적 OG 이미지

### 1. 페이지를 넘나들어도 끊기지 않는 BGM

오디오 파일 없이 Web Audio API로 우주 앰비언트를 합성했는데, 페이지 이동 시 음악이 끊기는 문제가 있었습니다.

원인: 컴포넌트 안에서 오디오를 시작하면 페이지 이탈 시 `AudioContext`가 파괴됨. 또 곳곳의 `window.location` 하드 네비게이션이 문서를 통째로 리로드.

해결: AudioContext를 루트 레이아웃의 Provider로 올려 유지하고, 모든 내부 이동을 `router.push`(클라이언트 네비)로 전환.

### 2. "사진이 행성이 되는 과정" 시각화

이미지를 40×40으로 샘플링해 각 팔레트 색과 RGB 거리가 최소인 픽셀 위치를 찾고, 그 지점에서 색 광자가 출발해 팔레트를 채운 뒤 행성으로 뭉치는 애니메이션을 Web Animations API로 구현(실제 DOM 좌표 측정 → 반응형·재생 가능).

### 3. 저장 영상에 사운드 입히기

`OfflineAudioContext`로 오디오 렌더링 → WebCodecs `AudioEncoder`(AAC) 인코딩 → `mp4-muxer`로 영상 트랙과 합쳐 MP4에 배경음악을 담았습니다.

### 4. 렌더러 이원화, 진실의 출처는 하나

화면은 SVG, 저장물은 Canvas로 렌더러가 나뉘지만, 링 반지름·색 순서 상수를 `planetGenerator` 한 곳으로 통합해 화면과 저장 결과가 항상 일치하도록 했습니다.

## 사용 기술

### 개발 스택

```
// Frontend
Next.js 15 (App Router) + React + TypeScript
Tailwind CSS v4

// Backend & Infra
Supabase (PostgreSQL + Auth + Storage + RLS)
Vercel (Serverless / 배포)

// 핵심 기술
Web Audio API   // 배경음악 절차적 합성
WebCodecs       // MP4 영상·오디오 인코딩
Canvas 2D / SVG // 행성 렌더링 (화면·저장 공용)
color-thief     // median-cut 색 추출
```
