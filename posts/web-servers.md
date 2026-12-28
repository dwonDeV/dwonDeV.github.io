![웹 서버 동작 구조](../diagram.svg)

## 시작하며

나는 컴퓨터공학을 전공하지 않았다. 그래서 CS 지식이 부족한 편인데, 이번 기회에 웹 서버 어플리케이션의 작동 방식을 제대로 정리해보기로 했다. 특히 내가 주로 사용하는 NestJS와, 많은 기업에서 사용하는 Spring Boot의 차이를 깊이 이해하고 싶었다.

HTTP나 라우팅 같은 개념은 이미 알고 있었지만, **왜 Node.js는 싱글 스레드인데 동시에 여러 요청을 처리할 수 있는지**, **Spring Boot는 왜 멀티 스레드를 사용하는지**에 대한 근본적인 이해가 부족했다.

이 글에서는 그 의문을 해결하는 과정에서 배운 CS 기초 개념들을 정리했다.

---

# 1. 프로세스와 스레드

## 프로세스란?

**실행 중인 프로그램**이다. 디스크에 저장된 프로그램 파일을 실행하면 메모리에 로드되는데, 이게 프로세스다.

```javascript
[디스크의 프로그램]
      ↓ 실행
[메모리에 로드됨] ← 이게 프로세스
```

**특징**

- 독립적인 메모리 공간 (코드, 데이터, 힙, 스택)
- 다른 프로세스와 메모리 공유 안 함
- 프로세스 하나가 죽어도 다른 프로세스는 영향 없음

**예시**

- Chrome 브라우저 실행 → 프로세스 1개
- VSCode 실행 → 또 다른 프로세스 1개
- Spring Boot 앱 실행 → 또 다른 프로세스 1개

## 스레드란?

**프로세스 안에서 실제로 실행되는 작업 단위**다.

```javascript
[프로세스]
  ├─ [스레드1]  ← 실제 일하는 단위
  ├─ [스레드2]
  └─ [스레드3]
     ↑
   메모리 공유
```

**특징**

- 같은 프로세스의 스레드들은 메모리 공유
- 가볍고 생성/전환 비용이 프로세스보다 저렴
- 하나의 스레드가 잘못되면 전체 프로세스 영향

**일상 비유**

```javascript
프로세스 = 회사
스레드 = 직원

회사(프로세스) 안에서
여러 직원(스레드)이 동시에 일함
```

### Node.js vs JVM의 차이

```javascript
[Node.js 프로세스]
  └─ [메인 스레드 1개]  ← 싱글 스레드

[JVM 프로세스]
  ├─ [스레드1]
  ├─ [스레드2]
  ├─ [스레드3]
  └─ ... (수백 개 가능)  ← 멀티 스레드
```

이게 NestJS와 Spring Boot의 **가장 근본적인 차이점**이다.

---

# 2. CPU와 코어

**CPU**: 컴퓨터의 두뇌

**코어**: CPU 안의 실제 연산 장치

```javascript
[CPU]
  ├─ [코어1]  ← 실제 계산하는 부분
  ├─ [코어2]
  ├─ [코어3]
  └─ [코어4]
```

**중요한 포인트**

- 코어 1개는 **동시에 1개의 스레드만** 실행 가능
- 4코어 CPU = 동시에 4개 스레드 실행 가능
- 스레드가 4개보다 많으면? → 빠르게 번갈아가며 실행 (컨텍스트 스위칭)

---

# 3. 컨텍스트 스위칭 (Context Switching)

**CPU가 한 스레드에서 다른 스레드로 전환하는 것**이다.

```javascript
시간 →
[코어1]
0~10ms:  [스레드A 실행]
           ↓ (저장)
10~20ms: [스레드B 실행]  ← 컨텍스트 스위칭 발생
           ↓ (저장)
20~30ms: [스레드A 재개]  ← 다시 컨텍스트 스위칭
```

## 무슨 일이 일어나나?

1. **현재 스레드A 상태 저장**
   - 레지스터 값
   - 프로그램 카운터 (어디까지 실행했는지)
   - 스택 포인터
2. **다음 스레드B 상태 복원**
   - 이전에 저장한 레지스터 값 로드
   - 실행 위치로 이동
3. **스레드B 실행**

## 비용

- 시간: 수 마이크로초 (μs)
- 캐시 미스: CPU 캐시가 무효화됨

**예시로 이해하기**

```javascript
책 A를 읽다가 (스레드A)
  ↓
책갈피 끼우고 (상태 저장)
  ↓
책 B를 펼쳐서 (스레드B 상태 복원)
  ↓
책 B를 읽음 (스레드B 실행)
  ↓
다시 책 A로... (컨텍스트 스위칭)
```

## 왜 문제가 되나?

스레드가 1,000개면...

```javascript
코어가 4개밖에 없는데
1,000개 스레드를 빠르게 전환하며 실행
  ↓
컨텍스트 스위칭 비용이 엄청남
  ↓
실제 작업보다 전환하는데 시간 소모
```

---

# 4. 동기 vs 비동기

## 동기 (Blocking)

**작업이 끝날 때까지 기다림**

```ts
// 동기 예시
console.log('1. 시작');
const result = database.query('SELECT * FROM users');  // 끝날 때까지 대기
console.log('2. 결과:', result);
console.log('3. 끝');

// 출력 순서: 1 → 2 → 3 (순차적)
```

**시간 흐름**

```javascript
0초: console.log('1. 시작')
1초: database.query() 시작 → 결과 기다림... 🛑
4초: database.query() 완료
4초: console.log('2. 결과')
4초: console.log('3. 끝')
```

## 비동기 (Non-blocking)

**작업을 시작하고 기다리지 않음**

```ts
// 비동기 예시
console.log('1. 시작');
database.query('SELECT * FROM users', (result) => {
  console.log('2. 결과:', result);  // 나중에 실행됨
});
console.log('3. 끝');

// 출력 순서: 1 → 3 → 2 (비순차적!)
```

**시간 흐름**

```javascript
0초: console.log('1. 시작')
0초: database.query() 시작 (백그라운드)
0초: console.log('3. 끝')  ← 기다리지 않고 바로 실행
3초: database.query() 완료 → 콜백 실행
3초: console.log('2. 결과')
```

---

# 5. I/O Bound vs CPU Bound

## I/O Bound

**대부분 시간을 I/O 대기에 사용하는 작업**

I/O란? Input/Output

- 디스크 읽기/쓰기
- 네트워크 통신 (API 호출, DB 조회)
- 파일 처리

```ts
// I/O Bound 작업
async function getUser(id: string) {
  const user = await db.query('SELECT * FROM users WHERE id = ?', id);
  // ↑ CPU는 거의 안 쓰고 DB 응답만 기다림
  
  const posts = await api.get(`/posts?userId=${id}`);
  // ↑ CPU는 거의 안 쓰고 API 응답만 기다림
  
  return { user, posts };
}
```

**시간 분석**

```javascript
전체 실행 시간: 5초
- 실제 CPU 사용: 0.01초 (0.2%)
- I/O 대기: 4.99초 (99.8%)
```

### Node.js가 유리한 이유

```javascript
[싱글 스레드]
요청1: DB 조회 시작 → 대기하지 않고 다음으로
요청2: API 호출 시작 → 대기하지 않고 다음으로
요청3: 파일 읽기 시작 → 대기하지 않고 다음으로
  ↓
모두 동시에 I/O 진행 중
  ↓
먼저 완료된 것부터 처리
```

## CPU Bound

**대부분 시간을 CPU 연산에 사용하는 작업**

```java
// CPU Bound 작업
public Image processImage(byte[] imageData) {
    // 픽셀별 연산
    for (int i = 0; i < imageData.length; i++) {
        // 복잡한 수학 계산
        imageData[i] = complexCalculation(imageData[i]);
    }
    return new Image(imageData);
}
```

**시간 분석**

```javascript
전체 실행 시간: 5초
- 실제 CPU 사용: 4.99초 (99.8%)
- I/O 대기: 0.01초 (0.2%)
```

### JVM이 유리한 이유

```javascript
[4코어 CPU]
[스레드1] → 코어1에서 이미지 처리
[스레드2] → 코어2에서 이미지 처리
[스레드3] → 코어3에서 이미지 처리
[스레드4] → 코어4에서 이미지 처리
  ↓
4배 빠르게 처리
```

---

# 6. 동시성 vs 병렬성

## 동시성 (Concurrency)

**여러 작업을 번갈아가며 처리 (실제론 하나씩)**

```javascript
[싱글 코어]
시간 →
작업A: ■□□■□□■□□
작업B: □■□□■□□■□
작업C: □□■□□■□□■

한 번에 하나씩 빠르게 전환
→ 동시에 진행되는 것처럼 보임
```

**Node.js가 이 방식**

```ts
// 동시성: 빠르게 번갈아가며 처리
async function handleRequests() {
  const task1 = fetchUser();     // 시작
  const task2 = fetchPosts();    // 시작
  const task3 = fetchComments(); // 시작
  
  // 세 작업 모두 진행 중
  // 하나의 스레드가 번갈아가며 체크
}
```

## 병렬성 (Parallelism)

**여러 작업을 실제로 동시에 처리 (코어 여러 개 사용)**

```javascript
[4코어 CPU]
시간 →
코어1: ■■■■■■■■■  ← 작업A
코어2: ■■■■■■■■■  ← 작업B
코어3: ■■■■■■■■■  ← 작업C
코어4: ■■■■■■■■■  ← 작업D

정말로 동시에 실행됨
```

**JVM이 이 방식**

```java
// 병렬성: 실제로 동시 실행
ExecutorService executor = Executors.newFixedThreadPool(4);

executor.submit(() -> processImage1());  // 코어1
executor.submit(() -> processImage2());  // 코어2
executor.submit(() -> processImage3());  // 코어3
executor.submit(() -> processImage4());  // 코어4

// 4개 이미지를 정말로 동시에 처리
```

---

# 7. 이벤트 루프 (Event Loop)

**Node.js의 핵심 메커니즘**

```javascript
┌───────────────────────────┐
│      Call Stack           │ ← 현재 실행 중인 코드
└───────────────────────────┘
            ↓
┌───────────────────────────┐
│      Event Loop           │ ← 계속 돌면서 체크
└───────────────────────────┘
     ↙         ↓        ↘
[Timer]   [I/O Poll]  [Check]
Queue      Queue       Queue
```

## 동작 순서

```ts
console.log('1');

setTimeout(() => {
  console.log('2');
}, 0);

Promise.resolve().then(() => {
  console.log('3');
});

console.log('4');

// 출력: 1 → 4 → 3 → 2
```

**왜 이 순서인가?**

```javascript
1. Call Stack: console.log('1') 실행
2. Call Stack: setTimeout은 Timer Queue로
3. Call Stack: Promise는 Microtask Queue로
4. Call Stack: console.log('4') 실행
5. Call Stack 비었음
6. Event Loop: Microtask Queue 확인 → '3' 출력
7. Event Loop: Timer Queue 확인 → '2' 출력
```

---

# 8. 스레드 풀 (Thread Pool)

**미리 생성해둔 스레드들의 집합**

```javascript
[스레드 풀] (크기: 200)
  ├─ [스레드1] 대기 중
  ├─ [스레드2] 대기 중
  ├─ [스레드3] 요청 처리 중
  └─ ...

요청 들어옴 → 대기 중인 스레드 할당
처리 완료 → 스레드 다시 풀로 반환
```

## 왜 사용하나?

- 스레드 생성/삭제 비용이 큼
- 미리 만들어두고 재사용
- 개수 제한으로 리소스 관리

**Spring Boot 설정**

```yaml
server:
  tomcat:
    threads:
      max: 200        # 최대 200개 스레드
      min-spare: 10   # 최소 10개는 대기
```

**요청이 200개를 넘으면?**

```javascript
201번째 요청 → 대기 큐에 추가
스레드 하나 완료 → 대기 큐에서 꺼내서 처리
```

---

# 9. NestJS vs Spring Boot 비교

## NestJS (Node.js)

### 특징

- **싱글 스레드 + 이벤트 루프 모델**
- **Non-blocking I/O**: I/O 작업 중에도 다른 요청 처리 가능
- **메모리 효율적**: 스레드가 하나라서 메모리 사용량 적음
- **컨텍스트 스위칭 없음**: 스레드 전환 비용 없음

### 장점

✅ I/O 바운드 작업에 강함

- 채팅 서버
- 실시간 알림
- API 게이트웨이

### 단점

❌ CPU 연산이 많으면 전체가 멈춤

- 이미지 처리
- 동영상 인코딩
- 복잡한 계산

## Spring Boot (JVM)

### 특징

- **멀티 스레드 모델**
- **Blocking I/O (기본)**: 각 요청이 스레드 하나를 점유
- **멀티 스레드**: CPU 연산을 여러 코어에서 병렬 처리
- **메모리 사용량 큼**: 스레드 하나당 \~1MB 메모리

### 장점

✅ CPU 바운드 작업에 강함

- 데이터 분석
- 복잡한 비즈니스 로직
- 병렬 처리가 필요한 작업

✅ 트랜잭션이 복잡할 때

- 금융 시스템
- ERP 시스템

### 단점

❌ I/O 대기 중에도 스레드 점유

❌ 컨텍스트 스위칭 비용 발생

---

# 10. 실제 비교: 동시 요청 10,000개 처리

## Node.js (NestJS)

```javascript
[메인 스레드 1개]
 ↓
요청 10,000개를 빠르게 순회하며
I/O 작업만 시작하고 넘김
 ↓
메모리: ~50MB
응답 시간: I/O 속도에 의존
```

## JVM (Spring Boot)

```javascript
[스레드 풀 200개]
 ↓
요청 200개씩 처리
나머지 9,800개는 대기
 ↓
메모리: ~200MB
응답 시간: 스레드 풀 크기에 의존
```

---

# 비교 표

| 항목 | NestJS (Node.js) | Spring Boot (JVM) |
| --- | --- | --- |
| 동시성 모델 | 싱글 스레드 + 이벤트 루프 | 멀티 스레드 |
| I/O 처리 | Non-blocking (기본) | Blocking (기본) |
| CPU 연산 | 약함 | 강함 |
| 메모리 | 효율적 | 많이 사용 |
| 비동기 | 기본 제공 | 선택 사항 |
| 적합한 작업 | I/O Bound | CPU Bound |
| 컨텍스트 스위칭 | 거의 없음 | 빈번함 |

---

# 마치며

이번 학습을 통해 **NestJS와 Spring Boot의 근본적인 차이**를 이해할 수 있었다. 단순히 "Node.js는 빠르다", "Java는 안정적이다"가 아니라, **왜 그런지**를 프로세스, 스레드, I/O, CPU 레벨에서 이해하게 됐다.

특히 "왜 Node.js는 싱글 스레드인데 동시에 여러 요청을 처리할 수 있는가?"라는 의문이 이벤트 루프와 Non-blocking I/O 개념으로 명확하게 해결됐다.

앞으로 프레임워크를 선택할 때는 단순히 "익숙함"이 아니라, **서비스의 특성(I/O Bound vs CPU Bound)**​을 고려해서 결정해야겠다는 생각이 들었다.

CS 지식이 부족하다고 생각했는데, 이렇게 하나씩 정리하다 보니 실무 경험과 연결되면서 이해가 훨씬 잘 됐다. 앞으로도 궁금한 개념들을 이렇게 정리해 나가야겠다.
