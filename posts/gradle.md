# Gradle 학습 기록

## Gradle을 시작하게 된 계기

Spring Boot 프로젝트를 만들려고 하니까 Gradle이라는 걸 만나게 됐다. Maven은 들어봤는데 Gradle은 처음이었다. 요즘은 Spring Boot 프로젝트를 생성할 때 Gradle을 기본으로 추천하더라.

**Gradle이란?**

빌드 자동화 도구다. 코드를 컴파일하고, 테스트하고, JAR/WAR 파일로 패키징하는 것들을 자동으로 해준다. Java, Kotlin, Android 등 여러 프로젝트에서 쓸 수 있다.

## 프로젝트의 Gradle 파일들을 살펴봤다

### build.gradle.kts 파일

내 프로젝트에는 `build.gradle.kts` 파일이 있었다. `.kts`는 Kotlin DSL로 작성한 거라고 한다. Groovy로 작성하면 그냥 `.gradle` 확장자를 쓴다고 한다.

```kotlin
plugins {
	kotlin("jvm") version "2.2.21"
	kotlin("plugin.spring") version "2.2.21"
	kotlin("plugin.jpa") version "2.2.21"
	id("org.springframework.boot") version "4.0.1"
	id("io.spring.dependency-management") version "1.1.7"
}

group = "com.dwon"
version = "0.0.1-SNAPSHOT"
description = "board study with Spring Boot"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(21)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter")
	implementation("org.springframework.boot:spring-boot-starter-web")
	implementation("org.jetbrains.kotlin:kotlin-reflect")
	testImplementation("org.springframework.boot:spring-boot-starter-test")
	testImplementation("org.jetbrains.kotlin:kotlin-test-junit5")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
	developmentOnly("org.springframework.boot:spring-boot-devtools")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	runtimeOnly("com.mysql:mysql-connector-j")
}

kotlin {
	compilerOptions {
		freeCompilerArgs.addAll("-Xjsr305=strict", "-Xannotation-default-target=param-property")
	}
}

tasks.withType<Test> {
	useJUnitPlatform()
}
```

처음에는 이게 다 뭐 하는 건지 모르겠더라. 하나씩 알아가보기로 했다.

## 각 부분의 역할을 이해했다

### 1. plugins 블록

```kotlin
plugins {
	kotlin("jvm") version "2.2.21"
	kotlin("plugin.spring") version "2.2.21"
	kotlin("plugin.jpa") version "2.2.21"
	id("org.springframework.boot") version "4.0.1"
	id("io.spring.dependency-management") version "1.1.7"
}
```

플러그인은 기능을 확장해주는 거다. 각각 어떤 역할을 하는지 알아봤다:

- `kotlin("jvm")` - Kotlin을 JVM에서 돌릴 수 있게 해준다
- `kotlin("plugin.spring")` - Kotlin 클래스를 Spring에 맞게 조정해준다 (open class 같은 거)
- `kotlin("plugin.jpa")` - JPA Entity를 Kotlin으로 쓸 수 있게 해준다
- `org.springframework.boot` - Spring Boot 애플리케이션을 만들 수 있게 해준다
- `io.spring.dependency-management` - Spring 라이브러리들의 버전을 자동으로 관리해준다

### 2. 프로젝트 정보

```kotlin
group = "com.dwon"
version = "0.0.1-SNAPSHOT"
description = "board study with Spring Boot"
```

프로젝트의 기본 정보다. Maven에서도 비슷한 개념이 있다고 한다.

### 3. Java 버전 설정

```kotlin
java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(21)
	}
}
```

Java 21을 사용하겠다는 설정이다. JDK를 여러 버전 깔아둔 경우 여기서 지정한 버전을 사용한다.

### 4. repositories 블록

```kotlin
repositories {
	mavenCentral()
}
```

라이브러리를 어디서 다운받을지 설정하는 거다. `mavenCentral()`은 Maven Central Repository를 사용하겠다는 의미다. 대부분의 Java/Kotlin 라이브러리가 여기에 있다.

### 5. dependencies 블록

가장 중요한 부분이다. 내 프로젝트에서 사용할 라이브러리들을 선언한다.

```kotlin
dependencies {
	implementation("org.springframework.boot:spring-boot-starter")
	implementation("org.springframework.boot:spring-boot-starter-web")
	implementation("org.jetbrains.kotlin:kotlin-reflect")
	testImplementation("org.springframework.boot:spring-boot-starter-test")
	testImplementation("org.jetbrains.kotlin:kotlin-test-junit5")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
	developmentOnly("org.springframework.boot:spring-boot-devtools")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	runtimeOnly("com.mysql:mysql-connector-j")
}
```

의존성 스코프를 이해하는 게 중요했다:

- `implementation` - 컴파일할 때도 필요하고 실행할 때도 필요하다
- `testImplementation` - 테스트 코드에서만 사용한다
- `testRuntimeOnly` - 테스트 실행할 때만 필요하다
- `developmentOnly` - 개발할 때만 사용하고 배포할 때는 포함되지 않는다 (devtools 같은 거)
- `runtimeOnly` - 컴파일할 때는 필요 없고 실행할 때만 필요하다 (DB 드라이버 같은 거)

### 6. Kotlin 컴파일러 옵션

```kotlin
kotlin {
	compilerOptions {
		freeCompilerArgs.addAll("-Xjsr305=strict", "-Xannotation-default-target=param-property")
	}
}
```

Kotlin 컴파일러의 세부 옵션이다. 정확히는 모르지만 Spring Boot와 잘 동작하도록 해주는 설정이라고 한다.

### 7. 테스트 설정

```kotlin
tasks.withType<Test> {
	useJUnitPlatform()
}
```

JUnit 5(JUnit Platform)를 사용하겠다는 설정이다.

## Gradle 명령어를 사용해봤다

### gradlew란?

프로젝트 루트에 `gradlew`(Linux/Mac)와 `gradlew.bat`(Windows) 파일이 있다. 이걸 Gradle Wrapper라고 한다.

Gradle을 따로 설치하지 않아도 프로젝트에 포함된 Gradle을 사용할 수 있게 해준다. 팀 프로젝트에서 모두 같은 Gradle 버전을 사용할 수 있어서 좋다고 한다.

### 자주 사용하는 명령어들

#### 1. 프로젝트 빌드

```bash
./gradlew build
```

컴파일, 테스트, 패키징까지 전부 다 해준다. `build/libs` 폴더에 JAR 파일이 생성된다.

#### 2. 클린 빌드

```bash
./gradlew clean build
```

이전 빌드 결과물을 전부 지우고 새로 빌드한다. 뭔가 꼬였을 때 유용하다.

#### 3. 테스트 제외 빌드

```bash
./gradlew build -x test
```

테스트를 건너뛰고 빌드한다. 테스트가 오래 걸릴 때 임시로 사용할 수 있다. 하지만 실제로는 테스트를 항상 돌려야 한다.

#### 4. Spring Boot 실행

```bash
./gradlew bootRun
```

Spring Boot 애플리케이션을 바로 실행해준다. JAR 파일로 패키징하지 않고 바로 돌려볼 수 있어서 개발할 때 편하다.

#### 5. 테스트 실행

```bash
./gradlew test
```

모든 테스트를 실행한다.

#### 6. 의존성 확인

```bash
./gradlew dependencies
```

프로젝트가 사용하는 모든 라이브러리와 그 의존성들을 트리 구조로 보여준다. 의존성 충돌이 생겼을 때 확인하기 좋다.

## settings.gradle.kts 파일

```kotlin
rootProject.name = "KotlinSpringBoot"
```

프로젝트의 루트 이름을 지정하는 파일이다. 멀티 모듈 프로젝트를 만들 때는 여기서 모듈들을 추가한다고 한다.

## gradle.properties 파일

내 프로젝트에는 없었지만, 이 파일로 Gradle 실행 옵션을 설정할 수 있다고 한다.

```javascript
# 병렬 빌드
org.gradle.parallel=true

# 데몬 사용 (빌드 속도 향상)
org.gradle.daemon=true

# 메모리 설정
org.gradle.jvmargs=-Xmx2048m

# 빌드 캠시
org.gradle.caching=true
```

빌드 속도를 빠르게 하려면 이런 설정들을 추가하면 좋다고 한다.

## Gradle의 장점을 느껴다

### 1. 빠른 빌드 속도

증분 빌드(Incremental Build)라는 기능이 있다. 변경된 파일만 다시 컴파일하기 때문에 빌드 속도가 빠르다. Maven보다 확실히 빠르다는 의견이 많았다.

### 2. 유연한 설정

Groovy나 Kotlin 코드로 빌드 스크립트를 작성하기 때문에 복잡한 로직도 구현할 수 있다. XML로 작성하는 Maven보다 훨씬 유연하다.

### 3. 플러그인 시스템

필요한 기능을 플러그인으로 추가할 수 있다. 커뮤니티에서 만든 플러그인도 많아서 대부분의 작업은 플러그인으로 해결할 수 있다.

### 4. Gradle Wrapper

Gradle을 따로 설치하지 않아도 된다. 프로젝트만 받아서 `./gradlew` 명령어를 치면 자동으로 Gradle을 다운받고 실행해준다.

## 트러블슈팅 경험

### 문제 1: 빌드가 안 되는 경우

때때로 캐시 문제로 빌드가 안 될 때가 있었다. 이럴 때는 캐시를 지우면 해결됐다.

```bash
./gradlew clean
./gradlew build --refresh-dependencies
```

혹은 `~/.gradle/caches` 폴더를 통째로 지워버리기도 했다.

### 문제 2: 의존성 충돌

여러 라이브러리가 같은 라이브러리의 다른 버전을 요구할 때 충돌이 날 수 있다. `./gradlew dependencies`로 확인하고, 필요하면 강제로 버전을 지정할 수 있다.

```kotlin
configurations.all {
    resolutionStrategy {
        force("org.springframework:spring-core:6.0.0")
    }
}
```

## Groovy vs Kotlin DSL

두 가지 방식으로 빌드 스크립트를 작성할 수 있다는 걸 알았다.

### Groovy (build.gradle)

```groovy
plugins {
    id 'java'
    id 'org.springframework.boot' version '3.2.0'
}

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
}
```

### Kotlin DSL (build.gradle.kts)

```kotlin
plugins {
    java
    id("org.springframework.boot") version "3.2.0"
}

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
}
```

**Kotlin DSL의 장점:**

- IDE의 자동 완성 기능이 더 잘 동작한다
- 컴파일 시점에 문법 오류를 잡을 수 있다
- Kotlin 프로젝트라면 통일성이 있다

**Groovy의 장점:**

- 코드가 조금 더 짧다
- 오래된 예제들이 대부분 Groovy로 되어 있다

나는 Kotlin을 사용하니까 Kotlin DSL을 선택했다.

## 마치며

Gradle을 처음 접했을 때는 복잡해 보였는데, 하나씩 사용하다 보니 굉장히 편리하다는 걸 느꼈다. 특히 Spring Boot 프로젝트를 개발할 때는 Gradle이 거의 표준이 된 것 같다.

아직도 고급 기능들(커스텀 Task, 멀티 모듈 프로젝트 등)은 잘 모르지만, 기본적인 빌드와 라이브러리 관리는 할 수 있게 됐다. 다음에는 멀티 모듈 프로젝트를 만들어보고 싶다.
