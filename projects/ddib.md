## 프로젝트 소개

내 주변 사람들과 필요 없는 물건을 **무료로 나눌 수 있는 위치 기반 모바일 플랫폼**입니다. 지도에서 주변의 나눔 물품을 확인하고, 선착순으로 신청하여 채팅을 통해 거래할 수 있습니다.

비록 **2개월의 짧은 기간** 동안 운영하였지만, 위치 기반 서비스, 실시간 채팅, 선착순 동시성 제어 등 **모바일 앱의 핵심 기능들을 빠르게 구현**하며 기술적 경험을 쌓았습니다.

## 인원 및 역할

**2명** (개발자 1명 + 기획자 1명)

**내 역할: 개발 총괄**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **기획 참여** | UX 흐름 설계, 기술 검증 |
| **전체 개발** | 프론트엔드(앱) & 백엔드 단독 개발 |
| **인프라** | AWS Lambda, RDS, S3 구축 |
| **핵심 기능** | 지도 클러스터링, 실시간 채팅, 선착순 로직 |

## 사용 기술

```ts
// Frontend (Mobile)
React Native + TypeScript
Expo (Build & Deployment)
Apple Maps (iOS Native Map)

// Backend
Node.js + Fastify
Objection.js (ORM)

// Infrastructure
AWS Lambda (Serverless)
AWS RDS (MySQL)
AWS S3 (Image Storage)
```

## 수행 내용

### 1\. 지도 클러스터링 최적화

위치 기반 서비스의 핵심은 지도에 많은 마커를 효율적으로 표시하는 것입니다. 수백 개의 마커를 동시에 렌더링하면 성능 문제가 발생합니다.

**문제 상황:**

- 많은 나눔 물품이 지도에 표시되면 성능 저하
- 지도를 확대/축소할 때마다 모든 마커 재렌더링
- 사용자가 보고 있는 영역 밖의 마커도 모두 렌더링

**해결 방법: Grid-Based Clustering**

```ts
import { Marker } from 'react-native-maps';
import SuperCluster from 'supercluster';

interface ClusterMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  image: string;
}

const MapScreen = () => {
  const [region, setRegion] = useState({
    latitude: 37.5665,
    longitude: 126.9780,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [clusters, setClusters] = useState<any[]>([]);

  // SuperCluster 초기화
  const clusterIndex = useMemo(() => {
    const index = new SuperCluster({
      radius: 40,        // 클러스터 반경
      maxZoom: 16,       // 최대 줌 레벨
      minZoom: 0,
      extent: 512,
      nodeSize: 64,
    });

    // GeoJSON 포맷으로 변환
    const points = items.map(item => ({
      type: 'Feature',
      properties: {
        cluster: false,
        itemId: item.id,
        title: item.title,
        image: item.image,
      },
      geometry: {
        type: 'Point',
        coordinates: [item.longitude, item.latitude],
      },
    }));

    index.load(points);
    return index;
  }, [items]);

  // 지도 영역 변경 시 클러스터 업데이트
  const updateClusters = useCallback(() => {
    const bbox = [
      region.longitude - region.longitudeDelta,
      region.latitude - region.latitudeDelta,
      region.longitude + region.longitudeDelta,
      region.latitude + region.latitudeDelta,
    ];

    // 현재 화면에 보이는 영역만 조회
    const zoom = Math.log2(360 / region.longitudeDelta);
    const newClusters = clusterIndex.getClusters(bbox, Math.floor(zoom));

    setClusters(newClusters);
  }, [region, clusterIndex]);

  useEffect(() => {
    updateClusters();
  }, [updateClusters]);

  return (
    <MapView
      region={region}
      onRegionChangeComplete={setRegion}
    >
      {clusters.map((cluster) => {
        const [longitude, latitude] = cluster.geometry.coordinates;
        const { cluster: isCluster, point_count } = cluster.properties;

        if (isCluster) {
          // 클러스터 마커
          return (
            <Marker
              key={`cluster-${cluster.id}`}
              coordinate={{ latitude, longitude }}
            >
              <ClusterMarker count={point_count} />
            </Marker>
          );
        }

        // 개별 마커
        return (
          <Marker
            key={cluster.properties.itemId}
            coordinate={{ latitude, longitude }}
            title={cluster.properties.title}
          />
        );
      })}
    </MapView>
  );
};
```

**핵심 기술:**

- **SuperCluster 라이브러리**: Mapbox에서 개발한 고성능 클러스터링 알고리즘
- **Grid-Based Filtering**: 화면 바운딩 박스 내의 마커만 렌더링
- **Zoom Level 기반 조절**: 지도 확대 수준에 따라 클러스터 크기 자동 조정

**효과:**

- 화면에 보이는 마커만 렌더링하여 성능 개선
- 지도 조작 시 부드러운 UX 제공
- 마커 수가 증가해도 일정한 성능 유지

### 2\. 폴링 기반 실시간 채팅

나눔 물품을 받을 사람과 채팅을 통해 소통해야 합니다. WebSocket 대신 **HTTP Polling 방식**을 선택하여 구현 복잡도를 낮췄습니다.

**기술 선택: Polling vs WebSocket**

| 기준 | Polling (선택) | WebSocket |
| --- | --- | --- |
| **구현 복잡도** | 낮음 | 높음 |
| **AWS Lambda 호환** | 우수 | 어려움 |
| **실시간성** | 최대 1초 지연 | 즉시 |
| **서버 부하** | 높음 | 낮음 |

**구현 방법:**

채팅방을 열 때 1초 간격으로 새 메시지를 확인하고 나가면 타이머를 정리했습니다.

**메모리 누수 방지 전략:**

```ts
// 잘못된 방식 - 메모리 누수 발생!
const BadChatRoom = () => {
  useEffect(() => {
    const interval = setInterval(fetchMessages, 1000);
    // cleanup 없음 - interval이 계속 실행됨!
  }, []);
};

// 올바른 방식 - cleanup으로 정리
const GoodChatRoom = () => {
  useEffect(() => {
    const interval = setInterval(fetchMessages, 1000);

    return () => {
      clearInterval(interval); // 컴포넌트 언마운트 시 정리
    };
  }, [fetchMessages]);
};
```

**특징:**

- 1초 주기 폴링으로 준실시간 채팅 구현
- `useEffect` cleanup으로 메모리 누수 방지
- Serverless(Lambda) 환경에 적합한 구조
- WebSocket보다 간단한 구현으로 개발 속도 향상

### 3\. 선착순 동시성 제어

무료나눔 신청은 **선착순**으로 처리됩니다. 여러 명이 동시에 신청할 경우 순서를 정확히 구분해야 합니다.

**요구사항:**

- 동시에 여러 명이 신청해도 순서 보장
- 공정한 선착순 처리
- 중복 신청 방지

**해결 방법: Millisecond 단위 Timestamp**

```ts
interface Application {
  id: string;
  itemId: string;
  userId: string;
  appliedAt: Date;  // ms 단위 timestamp
  status: 'pending' | 'accepted' | 'rejected';
}

// 신청 API
const applyForItem = async (req, res) => {
  const { itemId, userId } = req.body;

  try {
    // 현재 시간을 ms 단위로 저장
    const appliedAt = new Date(); // JavaScript Date는 ms 단위

    // DB에 저장
    const application = await db.applications.create({
      itemId,
      userId,
      appliedAt,  // DATETIME(3) - MySQL ms 단위 저장
      status: 'pending'
    });

    return res.json(application);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to apply' });
  }
};

// 신청자 목록 조회 (선착순 정렬)
const getApplications = async (itemId: string) => {
  const applications = await db.applications.findAll({
    where: { itemId },
    order: [
      ['appliedAt', 'ASC']  // ms 단위로 정확한 정렬
    ]
  });

  return applications;
};
```

**DB 스키마:**

```sql
CREATE TABLE applications (
  id VARCHAR(36) PRIMARY KEY,
  item_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  applied_at DATETIME(3) NOT NULL,  -- ms 단위 저장
  status VARCHAR(20) NOT NULL,

  INDEX idx_item_applied (item_id, applied_at),
  UNIQUE KEY uk_user_item (user_id, item_id)  -- 중복 신청 방지
);
```

**UI 구현:**

```ts
const ApplicationList = ({ itemId }: { itemId: string }) => {
  const [applications, setApplications] = useState<Application[]>([]);

  useEffect(() => {
    fetchApplications(itemId).then(setApplications);
  }, [itemId]);

  return (
    <View>
      <Text>신청자 목록 (선착순)</Text>
      {applications.map((app, index) => (
        <ApplicationCard
          key={app.id}
          order={index + 1}  // 1등, 2등, 3등...
          application={app}
        />
      ))}
    </View>
  );
};
```

**효과:**

- ms 단위 timestamp로 동시 신청 순서 정확히 구분
- DB 인덱스로 빠른 조회 성능 보장
- UNIQUE KEY로 중복 신청 방지
- 추가적인 락(Lock) 메커니즘 없이도 충분한 동시성 제어

## 기술적 의사결정

### Why Polling over WebSocket?

**Polling 선택 이유:**

1. **AWS Lambda 호환성**: Lambda는 Stateless 환경이라 WebSocket 연결 유지가 어려움
2. **구현 복잡도**: 단순한 HTTP 요청으로 구현 가능
3. **빠른 개발**: 2개월 단기 프로젝트에 적합
4. **충분한 실시간성**: 1초 지연은 나눔 채팅에 허용 가능

### Why Millisecond Timestamp?

- **선착순 공정성**: 초 단위로는 동시 신청 구분 불가
- **부가 로직 최소화**: 별도 락 메커니즘 불필요
- **DB 네이티브 지원**: MySQL DATETIME(3)로 ms 저장 가능

## 프로젝트 회고

### 프로젝트 종료 이유

기술적으로는 성공적으로 구현했으나, **사용자 선호도가 낮아** 서비스를 종료했습니다. 사내 테스트 결과 다음과 같은 피드백을 받았습니다:

- 무료나눔에 대한 신뢰도 부족
- 직거래 플랫폼의 안전 문제
- 기존 중고 거래 플랫폼으로 충분

### 기술적 성과

비록 서비스는 종료되었지만, **2개월의 짧은 기간 동안 핵심 기능들을 빠르게 구현**하며 다음을 경험했습니다:

| 경험 | 학습 내용 |
| --- | --- |
| **지도 클러스터링** | 많은 마커 최적화 기법 |
| **실시간 채팅** | Polling 방식 구현 및 라이프사이클 관리 |
| **동시성 제어** | Timestamp 기반 선착순 처리 |
| **빠른 개발** | 2개월 내 MVP 완성 |

### 개인적 성장

1. **위치 기반 서비스 경험**: Apple Maps를 활용한 위치 기반 서비스를 처음 구현하며 지도 API 사용법과 클러스터링 기법을 배웠습니다.
2. **실시간 기능 구현**: WebSocket 대신 Polling 방식으로도 충분히 실시간 UX를 제공할 수 있다는 것을 배웠고, React 라이프사이클 관리의 중요성을 체감했습니다.
3. **동시성 제어**: ms 단위 timestamp로 동시성 문제를 해결한 경험은, 복잡한 락 메커니즘 대신 **간단한 솔루션의 효과**를 보여줬습니다.
4. **제품 가설 검증**: 기술적 성공이 제품 성공으로 이어지지 않을 수 있다는 것을 배웠고, 빠른 실패와 피벗의 중요성을 이해하게 되었습니다.
