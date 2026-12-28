## 프로젝트 소개

앳플리는 **IoT 스마트베드와 연동되는 모바일 어플리케이션**입니다. 사용자의 수면 패턴을 분석하고, 수면의 질에 따라 침대의 푹신함 정도를 실시간으로 자동 조절하여 최적의 수면 환경을 제공합니다.

본 프로젝트에서는 **프론트엔드 개발자**로서 전체 앱 화면을 개발하고, MQTT 통신을 통한 IoT 기기 제어 로직을 구현했습니다. 특히 **기다림 시간을 즈겁게 만드는 애니메이션**과 **매끄러운 기기 연결 UX**로 사용자 경험을 향상시켰습니다.

## 인원 및 역할

**총 3명** (기획 1명 + 개발 2명)

**내 역할: 프론트엔드 개발자**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **UI/UX 개발** | 전체 앱 화면 개발 (React Native) |
| **IoT 연동** | MQTT 통신 구현, 실시간 침대 제어 |
| **애니메이션** | 로딩, 전환, 피드백 애니메이션 구현 |
| **백엔드 연동** | API 통신, 데이터 상태 관리 |
| **클라이언트 협업** | 요구사항 조율, IoT 제품 개발 동기화 |

**협업 방식:**

- 프론트엔드(앱) 단독 개발
- 백엔드 개발자와 API 명세 협의
- 클라이언트와 수시 미팅 및 채팅

## 사용 기술

```ts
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

## 수행 내용

### 1\. MQTT 기반 실시간 IoT 제어

HTTP 대신 **MQTT 프로토콜**을 사용하여 실시간 양방향 통신을 구현했습니다.

**MQTT 선택 이유:**

| 프로토콜 | 특성 | IoT 적합성 |
| --- | --- | --- |
| **HTTP** | Request-Response | 실시간성 부족 |
| **MQTT** | Publish-Subscribe | 경량, 저전력, 실시간 |

**구현 방법:**

앱과 침대를 연결한 뒤 제어 명령을 보내고 기기 상태를 구독했습니다.

**사용 예시:**

```ts
const BedControlScreen = () => {
  const { connected, bedStatus, controlBed } = useMQTT(deviceId);

  const handleFirmnessChange = (value: number) => {
    controlBed({ firmness: value });
  };

  return (
    <View>
      <Text>연결 상태: {connected ? '연결됨' : '연결 중...'}</Text>

      <Slider
        value={bedStatus.firmness}
        onValueChange={handleFirmnessChange}
        minimumValue={0}
        maximumValue={100}
      />

      <Switch
        value={bedStatus.autoMode}
        onValueChange={(value) => controlBed({ autoMode: value })}
      />
    </View>
  );
};
```

**연결 안정성 문제 해결:**

초기에는 연결이 끊기고 다시 연결할 때 시간이 오래 걸리는 문제가 있었습니다.

연결이 복구되면 상태를 다시 받아 제어 화면을 갱신하도록 했습니다.

**성과:**

- 실시간 제어 응답 속도: **1초 이내**
- 침대 제어 명령 전달 신뢰도 향상
- 자동 재연겴 기능으로 사용자 경험 개선

### 2\. 기다림을 즐겁게 만드는 애니메이션

수면 분석이나 IoT 기기 연결 과정에서 발생하는 기다림 시간을 **즐겁고 유익하게** 만들었습니다.

**구현한 애니메이션:**

1. **수면 분석 로딩 애니메이션**
2. **배경 요소 움직임 (Parallax 효과)**
3. **기기 연결 프로그레스바**
4. **제품 설명 캐러셀**

**코드 구현 예시:**

```ts
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

// 1. 수면 분석 로딩 애니메이션
const SleepAnalysisLoading = () => {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    // 프로그레스바 애니메이션 (0% -> 100%)
    progress.value = withTiming(100, {
      duration: 5000,  // 5초 동안
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    });

    // 배경 펄스 효과
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500 }),
        withTiming(0.3, { duration: 1500 })
      ),
      -1,  // 무한 반복
      true
    );
  }, []);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.background, pulseStyle]}>
        <MoonIcon />  {/* 달 아이콘 */}
      </Animated.View>

      <Text style={styles.title}>수면 패턴 분석 중...</Text>

      <View style={styles.progressBar}>
        <Animated.View style={[styles.progress, progressStyle]} />
      </View>

      <Text style={styles.tip}>
        팁: 수면 전 30분은 침대를 빨리 조절해보세요!
      </Text>
    </View>
  );
};

// 2. 배경 요소 움직임 (Parallax)
const FloatingElements = () => {
  const translateY1 = useSharedValue(0);
  const translateY2 = useSharedValue(0);

  useEffect(() => {
    // 서로 다른 속도로 움직이는 요소들
    translateY1.value = withRepeat(
      withSequence(
        withTiming(-20, { duration: 2000 }),
        withTiming(0, { duration: 2000 })
      ),
      -1,
      true
    );

    translateY2.value = withRepeat(
      withSequence(
        withTiming(-30, { duration: 3000 }),
        withTiming(0, { duration: 3000 })
      ),
      -1,
      true
    );
  }, []);

  const style1 = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY1.value }],
  }));

  const style2 = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY2.value }],
  }));

  return (
    <>
      <Animated.View style={[styles.cloud1, style1]}>
        <CloudIcon />
      </Animated.View>
      <Animated.View style={[styles.star, style2]}>
        <StarIcon />
      </Animated.View>
    </>
  );
};

// 3. 기기 연결 프로그레스
const DeviceConnectionProgress = ({ currentStep }: { currentStep: number }) => {
  const steps = [
    { label: 'Wi-Fi 연결', icon: 'wifi' },
    { label: '기기 검색', icon: 'search' },
    { label: '인증 중', icon: 'key' },
    { label: '연결 완료', icon: 'check' },
  ];

  return (
    <View>
      {steps.map((step, index) => (
        <StepIndicator
          key={index}
          label={step.label}
          icon={step.icon}
          active={index === currentStep}
          completed={index < currentStep}
        />
      ))}

      {/* 연결 중 제품 설명 표시 */}
      <TipCarousel tips={[
        '스마트베드는 2.4GHz Wi-Fi만 지원합니다',
        '침대 아래에 있는 컨트롤러를 확인하세요',
        '최초 연결 시 약 30초 소요됩니다',
      ]} />
    </View>
  );
};
```

**타이밍 조절의 어려움:**

모바일 화면에서 애니메이션을 처음 구현해보며 여러 어려움이 있었습니다:

1. **60 FPS 유지**: JS 쓰레드가 아닌 UI 쓰레드에서 실행되도록 `useAnimatedStyle` 사용
2. **타이밍 동기화**: 여러 애니메이션이 동시에 실행되도록 조정
3. **자연스러운 이징**: Bezier easing 함수로 부드러운 효과

**효과:**

- 기다림 시간이 지루하지 않게 느껴짐
- 제품 설명을 자연스럽게 전달
- 부드러운 애니메이션으로 프리미엄 느낌

### 3\. 매끄러운 기기 연결 UX

최초 기기 연결은 사용자에게 **가장 중요한 첫 경험**입니다. 이 과정을 최대한 간편하고 명확하게 만들었습니다.

**기존 문제점:**

- 연결 과정이 길고 복잡함
- 시리얼 번호를 어디서 찾는지 모름
- 기다리는 동안 방치됨

**개선된 UX 플로우:**

```ts
const DeviceSetupFlow = () => {
  const [step, setStep] = useState<'welcome' | 'locate' | 'scan' | 'connecting' | 'success'>('welcome');

  return (
    <View>
      {step === 'welcome' && (
        <WelcomeScreen
          onNext={() => setStep('locate')}
          features={[
            '수면 패턴 분석',
            '자동 푹신함 조절',
            '수면 보고서 제공'
          ]}
        />
      )}

      {step === 'locate' && (
        <LocateSerialScreen
          onNext={() => setStep('scan')}
          guide={{
            title: '시리얼 번호 확인',
            description: '침대 아래 컨트롤러에서 확인하세요',
            image: require('./controller-location.png'),
            // 현장 사진으로 위치 명확히 표시
          }}
        />
      )}

      {step === 'scan' && (
        <ScanScreen
          onScanned={(serial) => {
            setStep('connecting');
            connectDevice(serial);
          }}
          supportQRCode  // QR 코드도 지원
          supportManualInput  // 수동 입력도 가능
        />
      )}

      {step === 'connecting' && (
        <ConnectingScreen
          steps={[
            'Wi-Fi 연결',
            '기기 검색',
            '인증 중',
            '연결 완료'
          ]}
          tips={[
            '스마트베드는 2.4GHz Wi-Fi만 지원합니다',
            '침대와 휴대폰이 같은 Wi-Fi에 연결되어 있는지 확인하세요',
          ]}
          onComplete={() => setStep('success')}
        />
      )}

      {step === 'success' && (
        <SuccessScreen
          onStart={() => navigation.navigate('Home')}
          celebrationAnimation  // 축하 애니메이션
        />
      )}
    </View>
  );
};
```

**주요 개선 사항:**

1. **시각적 가이드**: 실제 제품 사진으로 시리얼 번호 위치 표시
2. **다양한 입력 방식**: QR 코드, 카메라 스캠, 수동 입력
3. **진행 상황 표시**: 4단계 프로그레스로 현재 상태 명확히 전달
4. **유용한 팁**: 기다리는 동안 제품 사용법 안내
5. **오류 대응**: 2.4GHz Wi-Fi 필수 사항 미리 안내

### 4\. 수면 데이터 기반 자동 조절

사용자의 수면의 질을 분석하여 침대의 푹신함을 자동으로 조절하는 기능을 구현했습니다.

```ts
interface SleepData {
  quality: 'poor' | 'fair' | 'good' | 'excellent';
  deepSleepRatio: number;  // 깊은 수면 비율 (0-100)
  movements: number;       // 움직임 횟수
  heartRate: number;       // 평균 심박수
}

const calculateOptimalFirmness = (sleepData: SleepData): number => {
  let firmness = 50;  // 기본값

  // 수면의 질에 따른 조정
  if (sleepData.quality === 'poor') {
    // 낮은 수면의 질 -> 더 부드럽게
    firmness -= 15;
  } else if (sleepData.quality === 'excellent') {
    // 좋은 수면 -> 현재 설정 유지
    firmness += 0;
  }

  // 움직임이 많으면 더 단단하게
  if (sleepData.movements > 20) {
    firmness += 10;
  }

  // 0-100 범위로 제한
  return Math.max(0, Math.min(100, firmness));
};

const AutoAdjustScreen = () => {
  const [sleepData, setSleepData] = useState<SleepData | null>(null);
  const [autoMode, setAutoMode] = useState(false);
  const { controlBed } = useMQTT(deviceId);

  useEffect(() => {
    if (autoMode && sleepData) {
      const optimal = calculateOptimalFirmness(sleepData);
      controlBed({ firmness: optimal, autoMode: true });
    }
  }, [autoMode, sleepData]);

  return (
    <View>
      <Text>자동 조절 모드</Text>
      <Switch value={autoMode} onValueChange={setAutoMode} />

      {sleepData && (
        <View>
          <Text>지난밤 수면의 질: {sleepData.quality}</Text>
          <Text>추천 푹신함: {calculateOptimalFirmness(sleepData)}</Text>
        </View>
      )}
    </View>
  );
};
```

## 외주 프로젝트 경험

### 프로젝트 특성

- **개발 기간**: 3개월 (빠른 개발)
- **클라이언트**: 앱플리 (스마트베드 제조사)
- **협업 방식**: 수시 미팅 및 채팅

### 주요 성과

**1. IoT 제품과 동시 개발**

앱과 IoT 하드웨어가 동시에 개발되면서 몇 가지 문제가 발생했습니다:

- **데이터 포맷 변경**: IoT 펌웨어 업데이트로 JSON 구조 변경
- **Wi-Fi 대역 이슈**: 초기에 5GHz 지원 예정이었으나 2.4GHz로 변경

**대응 방식:**

- 유연한 데이터 구조 설계
- 버전 관리로 하위 호환성 유지
- 정기적인 통합 테스트

**2. 요구사항 변경**

비록 변경이 많지는 않았지만, IoT 제품 특성상 기술적 제약이 발생했습니다:

- 2.4GHz Wi-Fi로 제한
- MQTT 프로토콜 필수
- 통신 지연 시간 고려

## 프로젝트 성과 및 회고

### 기술적 성과

| 경험 | 학습 내용 |
| --- | --- |
| **MQTT 통신** | IoT 기기 실시간 제어 경험 |
| **애니메이션** | react-native-reanimated로 UX 향상 |
| **사용자 경험** | 기다림을 즐겁게 만드는 UI/UX |
| **외주 협업** | 클라이언트 요구사항 관리 |

### 프로젝트 현황

- **개발 기간**: 3개월
- **프로젝트 상태**: 클라이언트 인도 완료
- **통신 속도**: 1초 이내 응답

### 개인적 성장

1. **IoT 통신 경험**: HTTP가 아닌 MQTT 프로토콜을 사용하여 IoT 기기와 실시간으로 통신하는 경험을 얻었습니다. Publish-Subscribe 패턴의 장점과 MQTT의 경량성, 저전력 특성을 실무에 적용하며 IoT 개발의 기초를 닦았습니다.
2. **모바일 애니메이션**: react-native-reanimated로 다양한 애니메이션을 처음 구현하며, 60 FPS를 유지하기 위한 UI 쓰레드 활용과 타이밍 조절의 중요성을 배웠습니다. 특히 기다림 시간을 즐겁게 만드는 것이 사용자 경험에 크게 기여한다는 것을 체감했습니다.
3. **UX 설계 역량**: 단순히 기능을 구현하는 것을 넘어, "사용자가 어떻게 느낄까?"를 고민하며 UI/UX를 설계했습니다. 시리얼 번호 위치를 실제 사진으로 표시하고, 연결 대기 시간에 제품 설명을 보여주는 등의 세심한 배려가 사용자 만족도를 크게 향상시킨다는 것을 배웠습니다.
4. **IoT 제품 동시 개발**: 앱과 IoT 하드웨어가 동시에 개발되는 환경에서 유연한 대응의 중요성을 배웠습니다. 데이터 포맷 변경, 통신 프로토콜 변경 등에 빠르게 대응하며 하위 호환성을 유지하는 방법을 체득했습니다.
