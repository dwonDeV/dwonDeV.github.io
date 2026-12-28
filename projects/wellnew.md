## 프로젝트 소개

웰뉴는 **프리미엄 의자 제조 기업**의 회사 소개 홈페이지입니다. 클라이언트의 브랜드 아이덴티티를 표현하고 계열사를 효과적으로 소개하기 위해, **GSAP 애니메이션**과 **Nuxt.js SSR**을 활용하여 고품질의 인터랙티브 웹 경험을 구현했습니다.

특히 **세로 스크롤을 가로 스크롤로 전환**하는 독창적인 UX와, **동영상과 로고를 동기화한 계열사 캐러셀**로 클라이언트로부터 높은 만족도를 얻었습니다.

## 인원 및 역할

**총 2명** (디자이너 1명 + 개발자 1명)

**내 역할: 프론트엔드 개발자**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **전체 개발** | 10개 페이지 전체 개발 |
| **GSAP 애니메이션** | 스크롤 인터랙션, 캐러셀 구현 |
| **반응형 디자인** | 모바일/태블릿/데스크탑 대응 |
| **SEO 최적화** | Nuxt.js SSR, 메타 태그, 사이트맵 |
| **클라이언트 협업** | 디자인 방향성 논의, 수정 사항 반영 |

**협업 방식:**

- 디자이너와 긴밀한 협업
- 클라이언트와 직접 디자인 방향 논의
- 반복적인 피드백 반영

## 사용 기술

```ts
// Frontend Framework
Vue 3 + TypeScript
Nuxt.js 3 (SSR)

// Animation & Interaction
GSAP (GreenSock Animation Platform)
ScrollTrigger Plugin

// Styling
SCSS (Sass)
Responsive Design (Mobile-first)

// Performance
Lazy Loading (Images, Videos)
Code Splitting

// SEO
SSR (Server-Side Rendering)
Meta Tags
Sitemap
```

## 수행 내용

### 1\. GSAP 기반 스크롤 인터랙션

일반적인 세로 스크롤 대신 **가로 스크롤**로 전환되는 독창적인 인터랙션을 구현했습니다.

**구현 개념:**

사용자가 마우스 휠을 아래로 내리면 → 콘텐츠가 왼쪽으로 이동

```ts
// GSAP ScrollTrigger를 활용한 가로 스크롤 구현
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default defineComponent({
  mounted() {
    this.initHorizontalScroll();
  },

  methods: {
    initHorizontalScroll() {
      const sections = gsap.utils.toArray('.horizontal-section');

      // 가로 스크롤 애니메이션
      gsap.to(sections, {
        xPercent: -100 * (sections.length - 1),  // 왼쪽으로 이동
        ease: 'none',
        scrollTrigger: {
          trigger: '.horizontal-container',
          pin: true,           // 요소 고정
          scrub: 1,            // 스크롤과 동기화
          end: () => `+=${this.getScrollAmount()}`,
          invalidateOnRefresh: true,
        }
      });
    },

    getScrollAmount() {
      const container = document.querySelector('.horizontal-container');
      const sections = document.querySelectorAll('.horizontal-section');

      // 전체 너비 계산
      const totalWidth = Array.from(sections).reduce(
        (total, section) => total + section.offsetWidth,
        0
      );

      return totalWidth - window.innerWidth;
    }
  }
});
```

**HTML 구조:**

```javascript
<template>
  <div class="horizontal-wrapper">
    <div class="horizontal-container">
      <section class="horizontal-section section-1">
        <h2>계열사 소개</h2>
        <p>웰뉴 그룹의 다양한 브랜드</p>
      </section>

      <section class="horizontal-section section-2">
        <div class="brand-content">
          <!-- 계열사 콘텐츠 -->
        </div>
      </section>

      <section class="horizontal-section section-3">
        <div class="brand-content">
          <!-- 계열사 콘텐츠 -->
        </div>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.horizontal-wrapper {
  overflow: hidden;
}

.horizontal-container {
  display: flex;
  width: 300vw;  // 3개 섹션
}

.horizontal-section {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
```

**효과:**

- 일반적인 웹사이트와 차별화된 UX
- 수동 가로 스크롤보다 직관적인 조작
- 프리미엄 브랜드 이미지 강화

### 2\. 동영상-로고 동기화 캐러셀

클라이언트가 **가장 만족했던 기능**으로, 계열사 로고와 동영상이 완벽하게 동기화되는 캐러셀을 구현했습니다.

**기능 요구사항:**

1. 하단 로고 클릭 시 해당 계열사 표시
2. 슬라이드 전환 시 동영상 재생 및 이미지 노출
3. 로고 하이라이트 효과
4. 부드러운 전환 애니메이션

**구현 방법:**

```javascript
<template>
  <div class="brand-carousel">
    <!-- 메인 콘텐츠 영역 -->
    <div class="carousel-content">
      <div
        v-for="(brand, index) in brands"
        :key="brand.id"
        class="brand-slide"
        :class="{ active: currentIndex === index }"
      >
        <video
          :ref="el => videoRefs[index] = el"
          :src="brand.videoUrl"
          muted
          loop
          playsinline
          @loadeddata="handleVideoLoaded(index)"
        />

        <div class="brand-info">
          <h3>{{ brand.name }}</h3>
          <p>{{ brand.description }}</p>
        </div>
      </div>
    </div>

    <!-- 하단 로고 네비게이션 -->
    <div class="logo-navigation">
      <button
        v-for="(brand, index) in brands"
        :key="brand.id"
        class="logo-button"
        :class="{ active: currentIndex === index }"
        @click="goToSlide(index)"
      >
        <img :src="brand.logoUrl" :alt="brand.name" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { gsap } from 'gsap';

interface Brand {
  id: string;
  name: string;
  description: string;
  videoUrl: string;
  logoUrl: string;
}

const brands = ref<Brand[]>([
  {
    id: 'brand1',
    name: '브랜드 A',
    description: '프리미엄 오피스 체어',
    videoUrl: '/videos/brand-a.mp4',
    logoUrl: '/logos/brand-a.svg'
  },
  // ... 다른 브랜드들
]);

const currentIndex = ref(0);
const videoRefs = ref<HTMLVideoElement[]>([]);
const videosLoaded = ref<boolean[]>([]);

// 동영상 로드 상태 관리
const handleVideoLoaded = (index: number) => {
  videosLoaded.value[index] = true;

  // 첫 번째 비디오는 자동 재생
  if (index === 0) {
    videoRefs.value[0]?.play();
  }
};

// 슬라이드 전환
const goToSlide = (index: number) => {
  if (index === currentIndex.value) return;

  const prevIndex = currentIndex.value;
  currentIndex.value = index;

  // 이전 비디오 정지
  const prevVideo = videoRefs.value[prevIndex];
  if (prevVideo) {
    prevVideo.pause();
    prevVideo.currentTime = 0;
  }

  // 새 비디오 재생
  const newVideo = videoRefs.value[index];
  if (newVideo && videosLoaded.value[index]) {
    // 비디오가 준비되면 재생
    newVideo.play().catch(error => {
      console.error('Video play failed:', error);
      // 재생 실패 시 포스터 이미지 표시
    });
  }

  // GSAP 슬라이드 애니메이션
  animateSlideTransition(prevIndex, index);
};

// 슬라이드 전환 애니메이션
const animateSlideTransition = (from: number, to: number) => {
  const slides = document.querySelectorAll('.brand-slide');
  const fromSlide = slides[from];
  const toSlide = slides[to];

  // 타임라인 생성
  const tl = gsap.timeline();

  // 이전 슬라이드 페이드 아웃
  tl.to(fromSlide, {
    opacity: 0,
    scale: 0.95,
    duration: 0.4,
    ease: 'power2.in'
  });

  // 새 슬라이드 페이드 인
  tl.fromTo(toSlide,
    {
      opacity: 0,
      scale: 1.05,
      zIndex: 1
    },
    {
      opacity: 1,
      scale: 1,
      duration: 0.6,
      ease: 'power2.out'
    },
    '-=0.2'  // 0.2초 겹침
  );

  // 로고 하이라이트 애니메이션
  tl.to(`.logo-button:nth-child(${to + 1})`, {
    scale: 1.1,
    duration: 0.3,
    ease: 'back.out(1.7)'
  }, '-=0.4');
};

// 비디오 프리로드
onMounted(() => {
  // 다음 비디오 미리 로드
  videoRefs.value.forEach((video, index) => {
    if (index > 0 && video) {
      video.load();  // 프리로드
    }
  });
});
</script>

<style lang="scss" scoped>
.brand-carousel {
  position: relative;
  width: 100%;
  height: 100vh;
}

.carousel-content {
  position: relative;
  width: 100%;
  height: calc(100vh - 100px);
}

.brand-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;

  &.active {
    opacity: 1;
    z-index: 1;
  }

  video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.logo-navigation {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
  padding: 20px;
}

.logo-button {
  width: 80px;
  height: 80px;
  border: 2px solid transparent;
  border-radius: 8px;
  transition: all 0.3s;

  &.active {
    border-color: #000;
    transform: scale(1.1);
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}
</style>
```

**비디오 로딩 문제 해결:**

초기에 비디오가 제대로 로딩되지 않는 문제가 있었습니다.

```ts
// 문제 해결 방법

// 1. Lazy Loading 적용
const lazyLoadVideo = (video: HTMLVideoElement) => {
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const video = entry.target as HTMLVideoElement;
          video.load();  // 화면에 보일 때 로드
          videoObserver.unobserve(video);
        }
      });
    });

    videoObserver.observe(video);
  } else {
    video.load();  // Fallback
  }
};

// 2. 포스터 이미지 Fallback
const handleVideoError = (index: number) => {
  console.error(`Video ${index} failed to load`);
  // 비디오 대신 포스터 이미지 표시
  const slide = document.querySelector(`.brand-slide:nth-child(${index + 1})`);
  if (slide) {
    slide.style.backgroundImage = `url(${brands.value[index].posterUrl})`;
  }
};

// 3. 프리로드 최적화
onMounted(() => {
  // 첫 번째만 즉시 로드, 나머지는 지연 로드
  videoRefs.value[0]?.load();

  setTimeout(() => {
    videoRefs.value.forEach((video, index) => {
      if (index > 0) {
        lazyLoadVideo(video);
      }
    });
  }, 1000);
});
```

### 3\. Nuxt.js SSR로 SEO 최적화

기업 홈페이지의 검색 노출을 위해 **Server-Side Rendering**을 적용했습니다.

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  // SSR 활성화
  ssr: true,

  // SEO 메타 태그
  app: {
    head: {
      title: '웰뉴 - 프리미엄 오피스 가구',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: '웰뉴는 프리미엄 오피스 의자를 제조하는 기업입니다.'
        },
        // Open Graph
        { property: 'og:title', content: '웰뉴 - 프리미엄 오피스 가구' },
        { property: 'og:description', content: '...' },
        { property: 'og:image', content: '/og-image.jpg' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'canonical', href: 'https://wellnew.co.kr' }
      ]
    }
  },

  // 사이트맵 자동 생성
  modules: ['@nuxtjs/sitemap'],
  sitemap: {
    hostname: 'https://wellnew.co.kr',
    gzip: true,
  }
});
```

**페이지별 메타 태그:**

```javascript
<script setup lang="ts">
// 페이지별 SEO 설정
useHead({
  title: '계열사 소개 - 웰뉴',
  meta: [
    {
      name: 'description',
      content: '웰뉴 그룹의 다양한 브랜드를 소개합니다.'
    }
  ]
});
</script>
```

### 4. 반응형 디자인 구현

모바일, 태블릿, 데스크탑 모든 환경에서 최적화된 경험을 제공했습니다.

```scss
// 반응형 브레이크포인트
$breakpoints: (
  mobile: 768px,
  tablet: 1024px,
  desktop: 1440px
);

// Mixin
@mixin respond-to($breakpoint) {
  @media (max-width: map-get($breakpoints, $breakpoint)) {
    @content;
  }
}

// 사용 예시
.horizontal-section {
  width: 100vw;
  height: 100vh;
  padding: 80px;

  @include respond-to(tablet) {
    padding: 40px;
  }

  @include respond-to(mobile) {
    padding: 20px;
    // 모바일에서는 가로 스크롤 비활성화
    display: block;
    height: auto;
  }
}
```

## 클라이언트 협업 경험

### 협업 프로세스

1. **초기 설정**
   - 클라이언트로부터 "프리미엄한 느낌" 요구
   - 디자이너와 레퍼런스 사이트 분석
   - 방향성 논의 후 디자인 시작
2. **반복적인 피드백**
   - 주 1-2회 진행 상황 공유
   - 수정 요청 받고 즉시 반영
   - 디자인 방향성 함께 논의
3. **최종 조율**
   - 세부 애니메이션 타이밍 조정
   - 모바일 반응형 테스트
   - 브라우저 호환성 확인

### 수정 사항 예시

- 캐러셀 전환 속도 조절 (0.6초 → 0.4초)
- 로고 크기 키우기 (60px → 80px)
- 모바일에서 가로 스크롤 비활성화
- 동영상 포스터 이미지 추가

## 프로젝트 성과 및 회고

### 프로젝트 현황

- **개발 기간**: 3일 (빠른 개발)
- **유지보수**: 6개월
- **페이지 수**: 10개

### 기술적 성과

| 경험 | 학습 내용 |
| --- | --- |
| **GSAP 활용** | 스크롤 인터랙션, 복잡한 애니메이션 |
| **Vue/Nuxt** | SSR, SEO 최적화, 컴포년트 설계 |
| **반응형 디자인** | 모바일-퍼스트 접근 |
| **비디오 최적화** | Lazy Loading, 프리로드 |
| **클라이언트 협업** | 디자인 방향 설정, 피드백 반영 |

### 개인적 성장

1. **GSAP 라이브러리 습득**: GSAP을 처음 사용하며 ScrollTrigger, Timeline 등 고급 기능을 배웠습니다. 특히 세로 스크롤을 가로 스크롤로 전환하는 독창적인 UX를 구현하며, 웹 애니메이션의 무한한 가능성을 경험했습니다.
2. **복잡한 동기화 로직**: 동영상 재생, 로고 하이라이트, 슬라이드 전환을 완벽하게 동기화하는 경험을 통해, **상태 관리와 타이밍 제어**의 중요성을 배웠습니다. 특히 비디오 로딩 문제를 해결하며 비동기 처리와 Lazy Loading의 실무 적용법을 체득했습니다.
3. **클라이언트 커뮤니케이션**: 디자이너와 클라이언트 사이에서 기술적 가능성을 설명하고 방향성을 함께 논의하는 경험을 통해, **기술과 디자인의 균형**을 맞추는 법을 배웠습니다. 반복적인 피드백에 유연하게 대응하며 클라이언트 만족도를 높일 수 있었습니다.
4. **Vue/Nuxt 심화**: 기존 Vue 프로젝트에 투입되어 Nuxt.js의 SSR, SEO 최적화, 컴포저블 등을 실무에 적용하며 프레임워크 이해도를 높였습니다.

### 개선 희망 사항

- GSAP의 더 다양한 기능 활용 (SplitText, MorphSVG 등)
- WebGL/Three.js를 활용한 3D 인터랙션
- 사용자 분석 툴 도입으로 데이터 기반 개선
