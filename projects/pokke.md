## 프로젝트 소개

포크는 **숏폼 광고를 시청하고 리워드 포인트를 획등하여 상품을 구매할 수 있는 광고보상형 플랫폼**입니다. 사용자는 틱톡과 같은 숏폼 형식의 광고를 스와이프하며 시청하고, 일정 시간 시청 완료 시 포인트를 획등합니다.

본 프로젝트는 **민간 외주 사업**으로, 클라이언트 업체의 백엔드와 연동하여 전체 앱 프론트엔드를 개발했습니다. 특히 **AWS Cognito를 통한 간소화된 인증 시스템**, **끊김없는 숏폼 영상 재생을 위한 5개 프리로딩 전략**, **게스트 계정 데이터 지속성** 등의 기술적 과제를 해결했습니다.

## 인원 및 역할

**총 4명** (기획 1명 + 디자이너 1명 + 앱 개발 2명)

**내 역할: 앱 프론트엔드 개발자**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **전체 개발** | React Native로 앱 전체 개발 |
| **AWS Cognito 연동** | 소셜 로그인 통합 인증 |
| **숏폼 영상 로직** | 5개 프리로딩 전략 구현 |
| **리워드 UI** | 영상 재생 진행률 애니메이션 |
| **기획 피드백** | 게스트 로직 필요성 제안 |
| **백엔드 연동** | 클라이언트 API 연동 |

**협업 구조:**

- 클라이언트 업체: 백엔드 개발 및 API 제공
- IBRDOS 팀: 앱 프론트엔드 개발
- 소통 방식: 수시 채팅 + 정기 미팅

## 사용 기술

```ts
// Frontend
React Native + TypeScript
Expo (Cross-platform build & deployment)

// Authentication
AWS Cognito
Social Login Integration

// Animation
react-native-reanimated

// Video
React Native Video (Native Module)
Custom Preloading Strategy

// State Management
React Context API
AsyncStorage (Guest data persistence)
```

## 수행 내용

### 1\. AWS Cognito 통합 인증 시스템

클라이언트 요구사항에 따라 **AWS Cognito**를 활용하여 소셜 로그인을 통합 관리하는 인증 시스템을 구축했습니다.

**Cognito 선택의 장점:**

1. **통합 관리**: 구글, 애플, 카카오 등 여러 소셜 로그인을 한 곳에서 관리
2. **보안**: AWS의 엔터프라이즈급 보안 기능
3. **토큰 관리**: JWT 토큰 자동 발급 및 갱신
4. **빠른 구현**: 복잡한 인증 로직을 직접 구현하지 않아도 됨

**구현 방법:**

소셜 로그인 요청을 Cognito로 전달하고 같은 화면에서 인증 결과를 처리했습니다.

**토큰 관리:**

서버 요청을 보내는 공통 모듈이 인증 상태를 확인하고 필요한 경우 토큰을 갱신합니다.

**효과:**

- 복잡한 인증 로직을 AWS에 위임하여 개발 시간 단축
- 소셜 로그인 통합 관리로 사용자 편의성 향상
- 토큰 자동 갱신으로 안정적인 인증 상태 유지

### 2\. 끊김없는 숏폼 영상 재생

가장 큰 기술적 과제는 **틱톡처럼 끊김없이 영상을 재생**하는 것이었습니다.

**초기 문제:**

- 모든 영상을 미리 로딩 → 메모리 부족 및 앱 충돌
- 현재 영상만 로딩 → 스와이프 시 로딩 대기 시간 발생

**해결: 5개 프리로딩 전략**

현재 영상 기준 위아래 2개씩 총 5개만 로딩하고, 나머지는 초기화하여 메모리를 관리합니다.

```ts
interface Video {
  id: string;
  url: string;
  duration: number;
  rewardPoint: number;
}

const ShortFormPlayer = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRefs = useRef<{ [key: number]: VideoRef }>({});

  // 5개 프리로딩 로직
  const preloadVideos = useCallback((centerIndex: number) => {
    const indicesToLoad = [
      centerIndex - 2,
      centerIndex - 1,
      centerIndex,
      centerIndex + 1,
      centerIndex + 2,
    ].filter((i) => i >= 0 && i < videos.length);

    // 현재 범위에 있는 영상만 로드
    indicesToLoad.forEach((index) => {
      const video = videoRefs.current[index];
      if (video) {
        video.load();
      }
    });

    // 범위 밖 영상은 언로드 (메모리 해제)
    Object.keys(videoRefs.current).forEach((key) => {
      const index = parseInt(key);
      if (!indicesToLoad.includes(index)) {
        const video = videoRefs.current[index];
        if (video) {
          video.unload();
        }
      }
    });
  }, [videos]);

  // 스와이프 이벤트
  const handleSwipe = (direction: 'up' | 'down') => {
    let newIndex = currentIndex;

    if (direction === 'up' && currentIndex < videos.length - 1) {
      newIndex = currentIndex + 1;
    } else if (direction === 'down' && currentIndex > 0) {
      newIndex = currentIndex - 1;
    }

    setCurrentIndex(newIndex);
    preloadVideos(newIndex);

    // 새 영상 재생
    videoRefs.current[newIndex]?.play();

    // 이전 영상 정지
    videoRefs.current[currentIndex]?.pause();
  };

  // 초기 로딩
  useEffect(() => {
    preloadVideos(0);
  }, [videos]);

  return (
    <FlatList
      data={videos}
      renderItem={({ item, index }) => (
        <VideoPlayer
          ref={(ref) => (videoRefs.current[index] = ref)}
          video={item}
          isActive={index === currentIndex}
          onSwipe={handleSwipe}
        />
      )}
      pagingEnabled
      vertical
      showsVerticalScrollIndicator={false}
    />
  );
};
```

**메모리 관리:**

```ts
// Native Module을 활용한 영상 언로드
class VideoRef {
  private player: any;

  load() {
    // 영상 프리로드
    this.player.load();
  }

  unload() {
    // 메모리 해제
    this.player.pause();
    this.player.unload();
    this.player = null;
  }

  play() {
    this.player?.play();
  }

  pause() {
    this.player?.pause();
  }
}

// 메모리 모니터링
useEffect(() => {
  const interval = setInterval(() => {
    // 메모리 사용량 확인
    if (__DEV__) {
      console.log('Loaded videos:', Object.keys(videoRefs.current).length);
    }
  }, 5000);

  return () => clearInterval(interval);
}, []);
```

**효과:**

- 스와이프 시 즉각적인 재생 (로딩 대기 시간 0초)
- 메모리 사용량 안정적 유지 (앱 충돌 방지)
- 부드러운 사용자 경험

### 3\. 리워드 진행률 애니메이션

영상 재생 길이에 맞춰 **센터 하단 버튼의 게이지가 차는 커스텀 로딩바**를 구현했습니다.

```ts
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';

const RewardButton = ({ videoDuration, onComplete }: Props) => {
  const progress = useSharedValue(0);
  const [watchedTime, setWatchedTime] = useState(0);
  const [rewardEarned, setRewardEarned] = useState(false);

  // 영상 재생 시간에 따른 진행률 업데이트
  useEffect(() => {
    const interval = setInterval(() => {
      setWatchedTime((prev) => {
        const newTime = prev + 0.1;
        const percentage = (newTime / videoDuration) * 100;

        // 진행률 애니메이션
        progress.value = withTiming(percentage, {
          duration: 100,
        });

        // 100% 시청 시 리워드 획듹
        if (percentage >= 100 && !rewardEarned) {
          setRewardEarned(true);
          onComplete();
        }

        return newTime;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [videoDuration, rewardEarned]);

  // 진행률 스타일
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <View style={styles.container}>
      {/* 배경 바 */}
      <View style={styles.background} />

      {/* 진행률 바 */}
      <Animated.View style={[styles.progress, progressStyle]} />

      {/* 리워드 완료 표시 */}
      {rewardEarned && (
        <Animated.View
          entering={FadeIn.duration(300)}
          exiting={FadeOut.duration(300)}
          style={styles.rewardComplete}
        >
          <Image source={require('./check.png')} style={styles.checkIcon} />
          <Text style={styles.rewardText}>+{rewardPoint} 포인트</Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    width: 200,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  progress: {
    position: 'absolute',
    height: '100%',
    backgroundColor: '#FF6B6B',
    borderRadius: 30,
  },
  rewardComplete: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
  },
});
```

**체크포인트 애니메이션:**

```ts
// 리워드 획듹 시 애니메이션
const showRewardAnimation = () => {
  // 1. 막대 사라짐
  Animated.timing(progressOpacity, {
    toValue: 0,
    duration: 300,
    useNativeDriver: true,
  }).start();

  // 2. 체크 아이콘 + 텍스트 표시
  Animated.parallel([
    Animated.spring(checkScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }),
    Animated.timing(checkOpacity, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }),
  ]).start();

  // 3. 2초 후 사라짐
  setTimeout(() => {
    Animated.timing(checkOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, 2000);
};
```

### 4\. 게스트 계정 데이터 지속성

기획 피드백을 통해 **게스트 로직의 필요성**을 제안했고, 게스트로 시청한 데이터가 로그인 후에도 지속되도록 구현했습니다.

**기획 피드백:**

"로그인 없이도 광고를 볼 수 있어야 진입 장벽이 낮아집니다. 그러나 나중에 로그인하면 그 데이터가 사라지면 사용자 경험이 나빠지 않을까요?"

**구현 전략:**

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';

interface GuestData {
  watchedVideos: string[];  // 시청한 영상 ID 목록
  earnedPoints: number;     // 획듹한 포인트
  guestId: string;          // 게스트 고유 ID
}

// 게스트 데이터 관리
class GuestDataManager {
  private static GUEST_DATA_KEY = '@pokke_guest_data';

  // 게스트 ID 생성
  static async getOrCreateGuestId(): Promise<string> {
    let guestId = await AsyncStorage.getItem('@guest_id');

    if (!guestId) {
      guestId = `guest_${Date.now()}_${Math.random()}`;
      await AsyncStorage.setItem('@guest_id', guestId);
    }

    return guestId;
  }

  // 게스트 데이터 저장
  static async saveGuestData(data: GuestData): Promise<void> {
    await AsyncStorage.setItem(
      this.GUEST_DATA_KEY,
      JSON.stringify(data)
    );
  }

  // 게스트 데이터 불러오기
  static async getGuestData(): Promise<GuestData | null> {
    const data = await AsyncStorage.getItem(this.GUEST_DATA_KEY);
    return data ? JSON.parse(data) : null;
  }

  // 로그인 시 게스트 데이터 서버로 전송
  static async syncGuestDataToServer(
    userId: string
  ): Promise<void> {
    const guestData = await this.getGuestData();

    if (!guestData) return;

    try {
      // 서버로 데이터 전송
      await apiClient.post('/user/sync-guest-data', {
        userId,
        guestId: guestData.guestId,
        watchedVideos: guestData.watchedVideos,
        earnedPoints: guestData.earnedPoints,
      });

      // 동기화 성공 후 게스트 데이터 삭제
      await AsyncStorage.removeItem(this.GUEST_DATA_KEY);
      await AsyncStorage.removeItem('@guest_id');
    } catch (error) {
      console.error('Guest data sync failed:', error);
      // 실패 시 데이터 보존 (재시도 가능)
    }
  }
}

// 사용 예시
const handleVideoComplete = async (videoId: string, points: number) => {
  const isGuest = !(await Auth.currentAuthenticatedUser().catch(() => null));

  if (isGuest) {
    // 게스트: 로컬 저장
    const guestId = await GuestDataManager.getOrCreateGuestId();
    const currentData = await GuestDataManager.getGuestData() || {
      watchedVideos: [],
      earnedPoints: 0,
      guestId,
    };

    await GuestDataManager.saveGuestData({
      ...currentData,
      watchedVideos: [...currentData.watchedVideos, videoId],
      earnedPoints: currentData.earnedPoints + points,
    });
  } else {
    // 로그인 사용자: 서버 저장
    await apiClient.post('/video/complete', { videoId, points });
  }
};

// 로그인 시 동기화
const handleSignIn = async () => {
  await signInWithGoogle();

  const user = await getCurrentUser();
  if (user) {
    // 게스트 데이터 서버로 전송
    await GuestDataManager.syncGuestDataToServer(user.id);
  }
};
```

**효과:**

- 게스트 사용자도 로그인 없이 광고 시청 가능
- 로그인 시 게스트 데이터 자동 동기화
- 낮은 진입 장벽으로 사용자 유입 증가

## 외주 프로젝트 경험

### 협업 방식

**커뮤니케이션:**

- 수시 채팅: 개발 진행 상황 공유
- 주간 미팅: 주 1회 정기 미팅
- 빠른 피드백: 문제 발생 시 즉각 논의

**역할 분담:**

- 클라이언트: 백엔드 API 제공, 비즈니스 로직
- IBRDOS: 앱 프론트엔드 전체 개발
- 명확한 역할 분담으로 효율적인 협업

**요구사항 관리:**

- 초기 요구사항 명확히 정의
- 변경 사항 최소화
- 안정적인 개발 진행

## 프로젝트 성과 및 회고

### 프로젝트 현황

| 지표 | 내용 |
| --- | --- |
| **개발 기간** | 2개월 |
| **프로젝트 타입** | 민간 외주 |
| **플랫폼** | iOS + Android (크로스플랫폼) |
| **개발 상태** | 개발 완료 |

### 기술적 성과

| 기술 과제 | 해결 방법 | 결과 |
| --- | --- | --- |
| **숏폼 영상 끊김** | 5개 프리로딩 전략 | 끊김없는 재생 |
| **메모리 관리** | 범위 밖 영상 언로드 | 앱 안정성 |
| **게스트 데이터** | AsyncStorage + 서버 동기화 | 데이터 지속성 |
| **인증 시스템** | AWS Cognito 통합 | 간편한 소셜 로그인 |
| **리워드 UI** | react-native-reanimated | 부드러운 애니메이션 |

### 개인적 성장

1. **성능 최적화 전략**: 초기에는 모든 영상을 로딩하거나 현재 영상만 로딩하는 극단적인 방법을 시도했지만, **5개 프리로딩 전략**으로 사용자 경험과 메모리 효율의 최적 균형점을 찾았습니다. 이를 통해 **성능 문제는 트레이드오프**라는 것을 배웠습니다.
2. **AWS Cognito 활용**: 처음으로 AWS 서비스를 사용하며 **관리형 서비스의 강력함**을 경험했습니다. 복잡한 인증 로직을 직접 구현하지 않고도 엔터프라이즈급 보안과 편의성을 동시에 얻을 수 있었습니다.
3. **기획 기여**: 개발자로서 기술적 관점에서 게스트 로직의 필요성을 제안하고 반영되는 경험을 통해, **제품 기획에 기여하는 개발자**의 역할을 배웠습니다.
4. **외주 프로젝트 경험**: 처음으로 외주 프로젝트를 진행하며 클라이언트와의 효율적인 커뮤니케이션 방법을 배웠습니다. 명확한 역할 분담과 정기적인 진행 상황 공유가 프로젝트 성공의 핵심임을 체감했습니다.
5. **React Native 심화**: Expo를 활용하여 2개월 만에 iOS/Android 크로스플랫폼 앱을 완성하며, **크로스플랫폼 개발의 효율성**을 경험했습니다. 특히 Native Module을 활용한 영상 최적화를 통해 React Native의 한계를 극복하는 법을 배웠습니다.
