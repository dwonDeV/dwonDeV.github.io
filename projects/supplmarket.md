## 프로젝트 소개

인플루언서 공동구매에 특화된 이커머스 플랫폼입니다. 인플루언서들이 자신의 팔로워들에게 상품을 홍보하고 판매하는 공동구매 방식을 온라인으로 구현한 서비스로, **홍보 → 링크 접속 → 구매 → 배송 → 정산**까지의 전체 프로세스를 통합 관리합니다.

관리자용 어드민과 고객용 쇼핑몰로 구성되어 있으며, 상품 등록부터 주문 처리, 결제, 배송, 인플루언서 정산까지 이커머스의 모든 과정을 구현했습니다. 특히 인플루언서별 판매 성과 추적과 투명한 정산 시스템이 핵심 기능입니다.

프로젝트 당시 **19명의 인플루언서**가 입점하여 **66개 상품**을 판매하고 있으며, **누적 거래액 5억 5천만원** 이상을 달성했습니다.

## 인원 및 역할

**총 4명 → 2명** (개발자 3명 → 1로 축소, 기획자 1명 유지)

**내 역할: 개발 팀장 (Full-stack Lead Developer)**

| 담당 영역 | 구체적 역할 |
| --- | --- |
| **기술 의사결정** | 프로젝트 기술 스택 선정, 아키텍처 설계, 인프라 구축 |
| **개발 총괄** | 프론트엔드/백엔드 전체 개발, 업무 분담 |
| **기획 협업** | 기술 검증, 구현 가능성 피드백, 기획 단계부터 참여 |
| **직접 개발** | 인프라 구축, 외부 서비스 연동, 핵심 기능 개발 |

초기 3명의 개발자와 함께 시작했으나, 프로젝트 진행 중 팀원 축소로 인해 프론트엔드와 백엔드를 모두 담당하게 되었습니다. 기획자 1명과 긴밀히 협업하며 비즈니스 요구사항을 기술적으로 구현하고, 2025년 11월까지 프로젝트를 리드했습니다.

## 사용 기술

### 개발 스택

```ts
// Frontend & Backend
Next.js (React Framework)
TypeScript

// Backend
Node.js
Elysia.js (Server Framework)
Prisma ORM

// Database
AWS RDS (MySQL)
DB Triggers (Real-time Sync)
```

### 인프라 & 배포

```bash
# Server Deployment
AWS EC2

# Storage
AWS S3 (미디어 파일)

# CDN & DNS
Cloudflare
```

### 외부 서비스 연동

| 서비스 | 용도 | 핵심 기능 |
| --- | --- | --- |
| **Toss Payments** | 결제 시스템 | 상품 결제, 정기결제 |
| **Aligo** | 알림톡, SMS | 주문 확인, 배송 알림 |
| **스마트택배 API** | 배송 추적 | 실시간 배송 상태 조회 |
| **Cloudflare** | CDN, DNS | 이미지 최적화, 도메인 관리 |

## 수행 내용

### 1\. 주문 데이터 구조 설계

이커머스에서 가장 복잡한 부분은 주문 데이터 관리입니다. 특히 공동구매의 특성상 한 명의 고객이 여러 상품을 다양한 옵션으로 구매하는 경우가 많아, 주문 정보를 어떻게 구조화할지가 핵심 과제였습니다.

**문제 상황:**

- 한 번의 결제로 다양한 상품/옵션 구매
- 각 상품별로 다른 배송 상태
- 인플루언서별 수수료 및 정산 금액 계산 필요
- 고객이 주문 내역을 쉽게 이해해야 함

**해결 방법: 주문건 vs 상세 주문건 분리 (예시)**

```ts
// 주문건 (Order) - 고객의 한 번의 결제
interface Order {
  id: string;
  customerId: string;
  orderNumber: string;        // 주문번호 (ORD-20260203-0001)
  totalAmount: number;         // 총 결제 금액
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  createdAt: Date;

  // 관계
  orderItems: OrderItem[];     // 상세 주문건 목록
}

// 상세 주문건 (OrderDetail) - 각 상품별 주문
interface OrderDetail {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  optionName: string;          // 상품 옵션
  quantity: number;
  price: number;

  // 공동구매 특화
  influencerId: string;        // 홍보한 인플루언서
  commission: number;          // 수수료

  // 배송 관리
  deliveryStatus: 'preparing' | 'shipped' | 'delivered';
  trackingNumber: string;
  courierCompany: string;
}
```

**효과:**

- 고객은 "주문번호 ORD-20260203-0001로 3개 상품 구매" 형태로 쉽게 이해
- 각 상품별로 독립적인 배송 처리 가능
- 인플루언서별 판매 성과 집계 용이

### 2\. DB 트리거를 활용한 실시간 통계 시스템

이커머스에서는 실시간으로 다양한 통계를 보여줘야 합니다. 매출, 판매량, 재고, 수수료 등을 매번 복잡한 쿼리로 계산하면 성능 저하가 불가피합니다.

**기존 방식의 문제:**

```sql
-- 통계 페이지 로딩 시 매번 복잡한 집계 쿼리 실행
SELECT
  product_id,
  SUM(quantity) as total_sales,
  SUM(price * quantity) as total_amount,
  SUM(commission) as total_commission,
  SUM(discount) as total_discount
FROM order_items
JOIN orders ON orders.id = order_items.order_id
WHERE orders.payment_status = 'completed'
  AND orders.created_at >= '2024-01-01'
GROUP BY product_id;
-- 로딩 시간: 약 5초
```

**개선된 방식: 통계 전용 테이블 + DB 트리거**

```sql
-- 통계 전용 테이블
CREATE TABLE sales_statistics (
  id VARCHAR(36) PRIMARY KEY,
  stat_type VARCHAR(50),      -- 'product_sales', 'influencer_commission' 등
  target_id VARCHAR(36),       -- product_id 혹은 influencer_id
  stat_date DATE,

  -- 통계 데이터
  sales_count INT DEFAULT 0,
  sales_amount DECIMAL(15,2) DEFAULT 0,
  commission_amount DECIMAL(15,2) DEFAULT 0,
  discount_amount DECIMAL(15,2) DEFAULT 0,
  delivery_fee DECIMAL(15,2) DEFAULT 0,

  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 결제 완료 시 통계 자동 업데이트 트리거
DELIMITER $$
CREATE TRIGGER update_sales_statistics
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
  IF NEW.payment_status = 'completed' AND OLD.payment_status != 'completed' THEN
    -- 각 주문 상품에 대해 통계 업데이트
    INSERT INTO sales_statistics (stat_type, target_id, stat_date, sales_count, sales_amount)
    SELECT
      'product_sales',
      product_id,
      CURDATE(),
      SUM(quantity),
      SUM(price * quantity)
    FROM order_items
    WHERE order_id = NEW.id
    GROUP BY product_id
    ON DUPLICATE KEY UPDATE
      sales_count = sales_count + VALUES(sales_count),
      sales_amount = sales_amount + VALUES(sales_amount),
      updated_at = CURRENT_TIMESTAMP;

    -- 인플루언서 수수료 통계
    INSERT INTO sales_statistics (stat_type, target_id, stat_date, commission_amount)
    SELECT
      'influencer_commission',
      influencer_id,
      CURDATE(),
      SUM(commission)
    FROM order_items
    WHERE order_id = NEW.id
    GROUP BY influencer_id
    ON DUPLICATE KEY UPDATE
      commission_amount = commission_amount + VALUES(commission_amount),
      updated_at = CURRENT_TIMESTAMP;
  END IF;
END$$
DELIMITER ;
```

**통계 조회 쿼리 (개선후)**

```sql
-- 기존 5초 → 0.1초 이내
SELECT
  target_id as product_id,
  sales_count,
  sales_amount,
  commission_amount
FROM sales_statistics
WHERE stat_type = 'product_sales'
  AND stat_date >= '2024-01-01';
-- 로딩 시간: 약 1초
```

**주요 트리거 적용 이벤트:**

- 결제 완료 → 재고 업데이트
- 결제 완료 → 상품금액 집계
- 결제 완료 → 배송비 집계
- 결제 완료 → 수수료 집계
- 결제 완료 → 판매량 집계
- 결제 완료 → 할인금액 집계
- 결제 완료 → 쿠폰금액 집계

**성과:**

| 지표 | Before | After | 개선율 |
| --- | --- | --- | --- |
| **통계 페이지 로딩** | 5초 | 1초 | **80% 감소** |
| **DB 부하** | 높음 | 낮음 | 트리거로 분산 |
| **데이터 정합성** | 수동 관리 | 자동 보장 | DB 레벨 검증 |

### 3\. 모듈화된 정산서 시스템

공돐구매 플랫폼에서 가장 중요한 것은 인플루언서에게 **투명하고 정확한 정산서**를 제공하는 것입니다.

**구현 기능:**

판매 실적과 수수료로 정산 금액을 계산하고, 같은 정산서 모듈을 여러 화면에서 호출했습니다.

**차별점:**

- 정산서 로직을 모듈화하여 어디서나 일관된 형식으로 제공
- 권한만 있다면 어드민, 인플루언서 마이페이지, API 등에서 동일하게 사용
- PDF 생성, 이메일 발송, 데이터 조회 기능 통합
- 정산 금액 누락 방지 및 투명성 확보

### 4. 간소화된 배송 관리 프로세스

이커머스 운영에서 가장 반복적이고 실수가 잦은 작업이 배송 정보 입력입니다.

**개선 전:**

- 각 주문에 대해 택배사, 송장번호를 하나씩 입력
- 실수로 잘못된 송장번호 입력 시 고객 불만 발생
- 대량 배송 처리 시 많은 시간 소요

**개선 후: 일괄 업로드 기능**

```ts
// Excel/CSV 파일로 일괄 업로드
interface BulkDeliveryUpload {
  orderItemId: string;     // 상세 주문건 ID
  courierCompany: string;  // 택배사
  trackingNumber: string;  // 송장번호
}

const processBulkDelivery = async (file: File) => {
  const data = await parseCSV(file);

  // 유효성 검증
  const validated = data.map(row => ({
    ...row,
    isValid: validateTrackingNumber(row.trackingNumber),
    orderExists: await checkOrderExists(row.orderItemId)
  }));

  // 오류 항목 표시
  const errors = validated.filter(v => !v.isValid || !v.orderExists);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  // 일괄 업데이트
  await db.orderItem.updateMany({
    data: validated.map(v => ({
      where: { id: v.orderItemId },
      data: {
        courierCompany: v.courierCompany,
        trackingNumber: v.trackingNumber,
        deliveryStatus: 'shipped'
      }
    }))
  });

  // 자동 알림 발송
  await sendDeliveryNotifications(validated);

  return { success: true, count: validated.length };
};
```

**효과:**

- 100건의 배송 정보 입력 시간: 30분 → 3분
- 송장번호 오류율 감소
- 자동 유효성 검증으로 휴먼 에러 방지

### 5\. 동적 주문 상태 컴포넌트

어드민 페이지에서 주문을 보여줄 때, 주문 상태에 따라 다른 정보와 액션 버튼을 보여줘야 했습니다.

**15가지 주문 상태:**

1. 결제 대기
2. 결제 완료
3. 상품 준비중
4. 배송 준비중
5. 배송중
6. 배송 완료
7. 구매 확정
8. 취소 요청
9. 취소 승인
10. 취소 완료
11. 반품 요청
12. 반품 승인
13. 반품 완료
14. 교환 요청
15. 교환 완료

**기존 방식의 문제:**

```ts
// 주문 상태별로 별도 컴포넌트 생성 → 유지보수 지옥
const OrderPending = () => { /* ... */ };
const OrderCompleted = () => { /* ... */ };
const OrderPreparing = () => { /* ... */ };
// ... 15개 컴포넌트

// 코드 중복 많고, 새로운 상태 추가 시 컴포넌트 새로 만들어야 함
```

**개선된 방식: 동적 컴포넌트**

```ts
interface OrderCardConfig {
  status: OrderStatus;
  showPaymentInfo: boolean;
  showDeliveryInfo: boolean;
  showTrackingButton: boolean;
  showCancelButton: boolean;
  showRefundButton: boolean;
  actionButtons: {
    label: string;
    action: (orderId: string) => Promise<void>;
    variant: 'primary' | 'secondary' | 'danger';
  }[];
  badge: {
    text: string;
    color: 'blue' | 'green' | 'yellow' | 'red';
  };
}

// 설정 기반 동적 렌더링
const OrderCard: React.FC<{ order: Order }> = ({ order }) => {
  const config = getOrderCardConfig(order.status);

  return (
    <Card>
      <Badge color={config.badge.color}>{config.badge.text}</Badge>
      <OrderBasicInfo order={order} />

      {config.showPaymentInfo && <PaymentInfo order={order} />}
      {config.showDeliveryInfo && <DeliveryInfo order={order} />}
      {config.showTrackingButton && <TrackingButton order={order} />}

      <ActionButtons>
        {config.actionButtons.map(btn => (
          <Button
            key={btn.label}
            variant={btn.variant}
            onClick={() => btn.action(order.id)}
          >
            {btn.label}
          </Button>
        ))}
      </ActionButtons>
    </Card>
  );
};

// 설정 정의 (확장 용이)
const ORDER_CARD_CONFIGS: Record<OrderStatus, OrderCardConfig> = {
  'payment_pending': {
    showPaymentInfo: true,
    showDeliveryInfo: false,
    badge: { text: '결제 대기', color: 'yellow' },
    actionButtons: [
      { label: '결제 완료 처리', action: completePayment, variant: 'primary' },
      { label: '취소', action: cancelOrder, variant: 'danger' }
    ]
  },
  'shipping': {
    showPaymentInfo: false,
    showDeliveryInfo: true,
    showTrackingButton: true,
    badge: { text: '배송중', color: 'blue' },
    actionButtons: [
      { label: '배송 정보 수정', action: editDelivery, variant: 'secondary' }
    ]
  },
  // ... 13개 더 추가 가능
};
```

**효과:**

- 15개 컴포넌트 → 1개 동적 컴포넌트 + 설정 파일
- 새로운 상태 추가 시 설정만 추가하면 됨
- 공통 로직 재사용으로 유지보수성 향상
- 초기 11개에서 15개로 확장 시 문제없이 대응

## 기술적 의사결정 과정

### Why Prisma ORM?

포포넛 비즈니스에서는 Drizzle ORM을 사용했으나, 이 프로젝트에서는 Prisma를 선택했습니다.

**선택 이유:**

| 기준 | Prisma | Drizzle |
| --- | --- | --- |
| **타입 안전성** | 매우 우수 | 우수 |
| **마이그레이션** | 자동화 도구 제공 | 수동 작성 |
| **관계 관리** | 직관적 | 복잡 |
| **생산성** | 빠른 개발 | 높은 학습 곱선 |
| **커뮤니티** | 매우 크다 | 성장 중 |

이커머스는 상품-주문-고객-인플루언서 간 복잡한 관계가 많아, Prisma의 직관적인 관계 관리와 자동 마이그레이션이 큰 도움이 되었습니다.

```javascript
// Prisma의 직관적인 관계 정의
model Order {
  id        String   @id @default(uuid())
  customer  User     @relation(fields: [customerId], references: [id])
  customerId String
  items     OrderItem[]
  createdAt DateTime @default(now())
}

model OrderItem {
  id           String    @id @default(uuid())
  order        Order     @relation(fields: [orderId], references: [id])
  orderId      String
  product      Product   @relation(fields: [productId], references: [id])
  productId    String
  influencer   User      @relation(fields: [influencerId], references: [id])
  influencerId String
}
```

### Why DB Triggers?

애플리케이션 레벨에서 통계를 계산하는 것이 아니라 DB 트리거를 사용한 이유:

**장점:**

1. **데이터 정합성 보장**: DB 레벨에서 보장되므로 애플리케이션 버그에 영향 받지 않음
2. **동기화 문제 해결**: 트랜잭션 단위로 자동 처리
3. **성능**: 네트워크 오버헤드 없이 DB 내부에서 처리
4. **중앙화**: 모든 애플리케이션(어드민, API, 배치)에서 동일하게 작동

**단점:**

- 디버깅 어려움: 트리거 로그를 별도로 확인해야 함
- 버전 관리: 마이그레이션 파일에 트리거 변경 내역 포함 필요

하지만 이커머스의 특성상 **데이터 정합성**이 가장 중요하뮼로, 트리거의 장점이 단점보다 훨씬 크다고 판단했습니다.

## 프로젝트 성과 및 회고

### 비즈니스 성과

| 지표 | 성과 |
| --- | --- |
| **입점 인플룠언서** | 19명 |
| **등록 상품** | 66개 |
| **누적 거래액** | 5억 5천만원 |

### 기술적 성과

| 지표 | Before | After | 개선율 |
| --- | --- | --- | --- |
| **통계 페이지 로딩** | 5초 | 1초 | 80% 감소 |
| **배송 정보 입력** | 30분/100건 | 3분/100건 | 90% 감소 |
| **컴포넌트 수** | 15개 | 1개 | 유지보수성 향상 |
| **데이터 정합성** | 수동 관리 | 자동 보장 | 트리거 활용 |

### 개인적 성장

이 프로젝트를 통해 **이커머스 플랫폼의 모든 측면**을 경험했습니다.

1. **복잡한 도메인 모델링**: 상품, 주문, 결제, 배송, 정산 등 이커머스의 복잡한 비즈니스 로직을 데이터 모델로 표현하는 방법을 배웠습니다. 특히 주문건과 상세 주문건을 분리하여 고객이 이해하기 쉬우면서도 시스템이 관리하기 쉬운 구조를 만든 경험이 값진 배움이었습니다.
2. **DB 트리거의 실전 활용**: 애플리케이션 레벨보다 DB 레벨에서 해결하는 것이 더 효과적인 경우가 있다는 것을 배웠습니다. 특히 데이터 정합성이 중요한 이커머스에서는 트리거를 통한 자동화가 휴먼 에러를 크게 줄여줭습니다.
3. **통계 시스템 최적화**: 기존의 "필요할 때 계산하는" 방식에서 "미리 계산해둔다" 방식으로 전환하면서 성능을 크게 개선했습니다. 이는 "쓰기 비용은 조금 증가하지만 읽기 속도를 크게 향상시킨다"는 트레이드오프의 좋은 사례였습니다.
4. **확장 가능한 컴포넌트 설계**: 초기에 확장성을 고려하여 설정 기반 동적 컴포넌트로 설계한 덮분에, 11개에서 15개로 케이스가 늘어날 때도 코드 변경 없이 설정만 추가하면 되었습니다. 이는 **추상화와 확장성의 균형**을 잘 맞췄 사례였습니다.
5. **풀 스택 개발 경험**: 팀원 축소로 인해 프론트엔드와 백엔드를 모두 담당하게 되면서, 전체 시스템을 이해하고 설계하는 능력을 키울 수 있었습니다. 비록 힘들었지만, 풀 스택 개발자로서 성장하는 귀중한 경험이었습니다.

**링크**

- 서비스: [https://supplmarket.com](https://supplmarket.com)
- 프로젝트 기간: 2024.03 ~ 2025.11
