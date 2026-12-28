# Kotlin + Spring Boot 게시판 프로젝트 학습 기록

## 프로젝트 시작

Kotlin과 Spring Boot를 함께 사용해서 간단한 게시판을 만들어보기로 했다. 기존에 Java로 Spring Boot를 써본 적은 있지만, Kotlin은 처음이라 새롭게 배우는 기분이었다.

**개발 환경**

- Spring Boot 4.0.1
- Kotlin 2.2.21
- Gradle (Kotlin DSL)
- MySQL
- JDK 21

## Gradle 설정부터 시작했다

`build.gradle.kts` 파일을 작성하면서 Kotlin DSL의 문법에 적응해야 했다. Java와 다르게 문자열 처리나 함수 호출 방식이 조금 달랐다.

```kotlin
plugins {
    kotlin("jvm") version "2.2.21"
    kotlin("plugin.spring") version "2.2.21"
    kotlin("plugin.jpa") version "2.2.21"
    id("org.springframework.boot") version "4.0.1"
    id("io.spring.dependency-management") version "1.1.7"
}
```

Kotlin에서 JPA를 사용하려면 `kotlin-plugin-jpa` 플러그인이 필요하다는 걸 알았다. 이게 없으면 Entity 클래스가 제대로 동작하지 않는다.

주요 의존성들:

- `spring-boot-starter-web` - REST API 만들 때 필요했다
- `spring-boot-starter-data-jpa` - 데이터베이스 연동용
- `mysql-connector-j` - MySQL 드라이버
- `spring-boot-devtools` - 코드 수정하면 자동으로 재시작되는 편리한 기능

## Entity 클래스를 만들었다

처음으로 Kotlin으로 JPA Entity를 작성해봤다. Java와는 확실히 다른 느낌이었다.

```kotlin
@Entity
@Table(name = "board")
class Board(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pk")
    val id: Long? = null,

    @Column(name = "title", length = 128, nullable = false)
    var title: String,

    @Column(name = "content", columnDefinition = "TEXT", nullable = false)
    var content: String,

    @Column(name = "password", length = 32, nullable = false)
    var password: String,

    @Column(name = "view_count", nullable = false)
    var viewCount: Int = 0,

    @Column(name = "updated_at")
    var updatedAt: LocalDateTime? = null,

    @Column(name = "created_at", nullable = false, updatable = false)
    val createdAt: LocalDateTime = LocalDateTime.now()
)
```

여기서 배운 것들:

- `val`은 불변(immutable), `var`는 가변(mutable)이다
- `id: Long?`처럼 물음표를 붙이면 null이 가능하다는 의미다
- 생성자에서 바로 필드를 선언할 수 있어서 코드가 훨씬 간결했다
- 기본값 설정도 간단하게 할 수 있다 (`viewCount = 0`)

Java였다면 getter/setter를 일일이 만들어야 했을 텐데, Kotlin은 자동으로 생성해준다.

## DTO를 만들었다

Entity를 그대로 API 응답으로 보내면 안 된다는 건 알고 있었다. 그래서 DTO를 만들었는데, Kotlin의 `data class`가 정말 편리했다.

```kotlin
data class BoardRequest(
    val title: String,
    val content: String,
    val password: String
)

data class BoardResponse(
    val id: Long,
    val title: String,
    val content: String,
    val viewCount: Int,
    val createdAt: LocalDateTime,
    val updatedAt: LocalDateTime?
) {
    companion object {
        fun from(board: Board): BoardResponse {
            return BoardResponse(
                id = board.id!!,
                title = board.title,
                content = board.content,
                viewCount = board.viewCount,
                createdAt = board.createdAt,
                updatedAt = board.updatedAt
            )
        }
    }
}
```

`data class`로 선언하면 `equals()`, `hashCode()`, `toString()` 메서드를 자동으로 만들어준다. Java에서 Lombok의 `@Data`와 비슷하지만, 언어 차원에서 지원한다는 게 더 좋았다.

`companion object`는 Java의 static 메서드 같은 거다. `BoardResponse.from(board)` 형태로 Entity를 DTO로 변환할 수 있게 만들었다.

## Repository를 만들었다

Spring Data JPA의 Repository는 정말 간단했다.

```kotlin
@Repository
interface BoardRepository : JpaRepository<Board, Long>
```

이게 끝이다. 인터페이스만 선언하면 Spring이 알아서 구현체를 만들어준다. `findAll()`, `findById()`, `save()`, `delete()` 같은 기본 메서드들을 바로 사용할 수 있다.

## Service 계층을 구현했다

비즈니스 로직을 담당하는 Service를 만들었다. 여기서 트랜잭션 관리도 함께 했다.

```kotlin
@Service
@Transactional(readOnly = true)
class BoardService(
    private val boardRepository: BoardRepository
) {
    fun findAll(): List<BoardResponse> {
        return boardRepository.findAll().map { BoardResponse.from(it) }
    }

    fun findById(id: Long): BoardResponse {
        val board = boardRepository.findById(id)
            .orElseThrow { NoSuchElementException("Board not found with id: $id") }
        return BoardResponse.from(board)
    }

    @Transactional
    fun create(request: BoardRequest): BoardResponse {
        val board = Board(
            title = request.title,
            content = request.content,
            password = request.password
        )
        val saved = boardRepository.save(board)
        return BoardResponse.from(saved)
    }

    @Transactional
    fun update(id: Long, request: BoardUpdateRequest): BoardResponse {
        val board = boardRepository.findById(id)
            .orElseThrow { NoSuchElementException("Board not found with id: $id") }

        if (board.password != request.password) {
            throw IllegalArgumentException("Password does not match")
        }

        board.title = request.title
        board.content = request.content
        board.updatedAt = LocalDateTime.now()

        return BoardResponse.from(board)
    }

    @Transactional
    fun delete(id: Long, password: String) {
        val board = boardRepository.findById(id)
            .orElseThrow { NoSuchElementException("Board not found with id: $id") }

        if (board.password != password) {
            throw IllegalArgumentException("Password does not match")
        }

        boardRepository.delete(board)
    }
}
```

여기서 배운 것들:

- 클래스 레벨에 `@Transactional(readOnly = true)`를 붙이면 모든 메서드가 읽기 전용 트랜잭션으로 동작한다
- 쓰기 작업(create, update, delete)에는 별도로 `@Transactional`을 붙여서 덮어쓴다
- Kotlin의 `.map { }` 같은 람다 표현식이 정말 간결하고 읽기 좋았다
- 생성자 주입은 `private val`로 간단하게 할 수 있다

update 메서드를 보면 `board.title = request.title`처럼 직접 값을 변경만 하는데도 DB에 반영된다. 이게 JPA의 Dirty Checking(변경 감지) 기능이다. 트랜잭션이 끝날 때 자동으로 UPDATE 쿼리가 나간다.

## Controller를 만들었다

REST API의 진입점인 Controller를 작성했다.

```kotlin
@RestController
@RequestMapping("/board")
class BoardController(
    private val boardService: BoardService
) {
    @GetMapping
    fun findAll(): ResponseEntity<List<BoardResponse>> {
        return ResponseEntity.ok(boardService.findAll())
    }

    @GetMapping("/{id}")
    fun findById(@PathVariable id: Long): ResponseEntity<BoardResponse> {
        return ResponseEntity.ok(boardService.findById(id))
    }

    @PostMapping
    fun create(@RequestBody request: BoardRequest): ResponseEntity<BoardResponse> {
        return ResponseEntity.status(HttpStatus.CREATED).body(boardService.create(request))
    }

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @RequestBody request: BoardUpdateRequest
    ): ResponseEntity<BoardResponse> {
        return ResponseEntity.ok(boardService.update(id, request))
    }

    @DeleteMapping("/{id}")
    fun delete(
        @PathVariable id: Long,
        @RequestParam password: String
    ): ResponseEntity<Void> {
        boardService.delete(id, password)
        return ResponseEntity.noContent().build()
    }
}
```

RESTful API 설계 원칙대로 만들었다:

- GET `/board` - 전체 목록 조회
- GET `/board/{id}` - 단건 조회
- POST `/board` - 생성 (201 Created 반환)
- PUT `/board/{id}` - 수정
- DELETE `/board/{id}` - 삭제 (204 No Content 반환)

Kotlin에서는 함수의 파라미터가 여러 줄이면 읽기 좋게 정렬할 수 있다.

## CORS 설정을 추가했다

프론트엔드와 연동할 때 CORS 에러가 나는 걸 대비해서 미리 설정했다.

```kotlin
@Configuration
class CorsConfig {
    @Bean
    fun corsFilter(): CorsFilter {
        val config = CorsConfiguration()
        config.allowCredentials = true
        config.addAllowedOriginPattern("*")
        config.addAllowedHeader("*")
        config.addAllowedMethod("*")

        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", config)

        return CorsFilter(source)
    }
}
```

개발 환경에서는 편하게 모든 출처를 허용했다. 하지만 실제 서비스할 때는 보안을 위해 특정 도메인만 허용해야 한다는 걸 알고 있다.

## 데이터베이스 연결 설정

[`application.properties`](http://application.properties) 파일에 MySQL 연결 정보를 설정했다.

```javascript
spring.datasource.url=jdbc:mysql://localhost:3306/dwonslog?useSSL=false&serverTimezone=Asia/Seoul&characterEncoding=UTF-8
spring.datasource.username=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

`ddl-auto=update`로 설정하면 Entity 클래스를 수정할 때마다 자동으로 테이블 스키마가 변경된다. 개발할 때는 편하지만, 실제 운영 환경에서는 `validate`나 `none`으로 설정해야 한다.

`show-sql=true`는 JPA가 실행하는 SQL 쿼리를 콘솔에 보여준다. 어떤 쿼리가 나가는지 확인하면서 공부하기 좋았다.

## 실행해보고 테스트했다

Postman으로 API를 하나씩 테스트해봤다.

**게시글 생성 (POST /board)**

```json
{
  "title": "첫 번째 게시글",
  "content": "Kotlin과 Spring Boot로 만들어봤습니다.",
  "password": "1234"
}
```

**전체 조회 (GET /board)**

응답으로 게시글 목록이 잘 나왔다.

**수정 (PUT /board/1)**

비밀번호 검증이 제대로 동작하는지 확인했다. 틀린 비밀번호를 넣으면 400 에러가 나왔다.

**삭제 (DELETE /board/1?password=1234)**

삭제도 비밀번호를 확인한 후 진행됐다.

## Kotlin을 써보니 좋았던 점

### 1. 코드가 짧아졌다

Java에 비해 보일러플레이트 코드가 확실히 줄었다. getter/setter, equals, hashCode 같은 걸 일일이 만들거나 Lombok을 쓸 필요가 없었다.

### 2. Null 안전성

`String?`처럼 명시적으로 nullable을 표시하니까 NPE(NullPointerException) 걱정이 줄었다. 컴파일 타임에 null 체크를 강제하는 게 마음에 들었다.

### 3. 함수형 프로그래밍

```kotlin
boardRepository.findAll().map { BoardResponse.from(it) }
```

이런 식으로 람다와 고차 함수를 쓰니까 코드가 훨씬 읽기 쉬웠다.

### 4. Named Arguments

```kotlin
val board = Board(
    title = request.title,
    content = request.content,
    password = request.password
)
```

파라미터 이름을 명시할 수 있어서 코드의 가독성이 좋아졌다.

## 프로젝트 구조

최종적으로 만든 구조는 다음과 같다:

```javascript
com.dwon.KotlinSpringBoot/
├── config/
│   └── CorsConfig.kt
├── controller/
│   ├── BoardController.kt
│   └── HelloController.kt
├── dto/
│   └── BoardDto.kt
├── entity/
│   ├── Board.kt
│   └── Comment.kt
├── repository/
│   ├── BoardRepository.kt
│   └── CommentRepository.kt
└── service/
    └── BoardService.kt
```

전형적인 레이어드 아키텍처다. Controller → Service → Repository → Entity 순으로 의존한다.

## 배운 점 정리

1. **Kotlin으로 Spring Boot를 사용하는 방법** - Java와 거의 비슷하지만 문법이 더 간결했다
2. **JPA Entity 설계** - `val`/`var`, nullable 타입을 적절히 활용하는 법
3. **DTO 패턴** - Entity와 API 응답을 분리하는 이유를 이해했다
4. **RESTful API 설계** - HTTP 메서드와 상태 코드를 올바르게 사용하는 법
5. **트랜잭션 관리** - `@Transactional`을 언제 어떻게 써야 하는지
6. **Dirty Checking** - JPA가 자동으로 변경사항을 감지하고 UPDATE 쿼리를 날리는 원리

## 아쉬운 점과 개선할 부분

### 1. 비밀번호 평문 저장

지금은 비밀번호를 그대로 DB에 저장하고 있다. 실제로는 BCrypt 같은 해시 알고리즘으로 암호화해야 한다.

### 2. 전역 예외 처리

지금은 Service에서 예외를 던지면 그대로 클라이언트에게 전달된다. `@ControllerAdvice`를 사용해서 전역 예외 처리를 추가하면 더 깔끔한 에러 응답을 만들 수 있을 것 같다.

### 3. 페이징 처리

게시글이 많아지면 전체 조회가 느려질 수 있다. Spring Data JPA의 `Pageable`을 사용해서 페이징을 구현해야 한다.

### 4. 조회수 증가

조회수(viewCount) 필드는 만들어뒀지만 실제로 증가시키는 로직은 아직 구현하지 않았다.

### 5. 테스트 코드

단위 테스트나 통합 테스트를 전혀 작성하지 않았다. 실무에서는 테스트가 필수인데, 다음에는 꼭 추가해봐야겠다.

### 6. API 문서화

Swagger나 SpringDoc을 사용해서 API 문서를 자동으로 생성하면 좋을 것 같다.

## 마치며

Kotlin과 Spring Boot를 함께 사용해보니 확실히 Java보다 생산성이 높다는 걸 느꼈다. 코드도 간결하고 null 안전성도 보장되니까 안심하고 개발할 수 있었다.

다음에는 더 복잡한 기능들(파일 업로드, 댓글, 인증/인가 등)을 추가해보고 싶다. 그리고 테스트 코드도 제대로 작성해봐야겠다.
