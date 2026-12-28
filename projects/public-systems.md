## 프로젝트 소개

정부 부처 산하 공공기관의 디지털 전환 사업에 참여하여, 전자정부 표준 프레임워크(eGovFrame)를 기반으로 한 웹 서비스 및 통합 관리 시스템을 개발했습니다. 축산물 이력 관리, 식품 안전 인증(HACCP) 데이터 통합 등 높은 보안성과 데이터 정합성이 요구되는 비즈니스 로직을 구현했습니다.

## 인원 및 역할

- **나의 역할**: **백엔드 개발자 (Back-end Developer)**

| **담당 영역** | **구체적 역할 및 성과** |
| --- | --- |
| **비즈니스 로직** | **Spring MVC** 패턴 기반의 서비스 레이어 설계 및 복잡한 정산/인증 로직 구현 |
| **데이터 설계** | **MyBatis/JPA**를 활용한 효율적인 쿼리 작성 및 RDBMS(Oracle/PostgreSQL) 연동 |
| **API 고도화** | 타 기관 데이터 연계를 위한 **RESTful API** 설계 및 공공데이터 포털 Open API 연동 |
| **인증 및 보안** | **Spring Security**를 이용한 권한 관리 및 SSO(Single Sign-On) 통합 인증 구현 |

## 사용 기술 (Tech Stack)

### **Backend Framework**

- **Java 11/17**: 객체지향 프로그래밍(OOP) 기반의 견고한 비즈니스 로직 구현
- **Spring Boot / eGovFrame**: 공공기관 표준 아키텍처 준수 및 개발 생산성 향상
- **Spring Security**: Role 기반 접근 제어(RBAC)를 통한 보안 강화

### **Persistence & Data**

- **MyBatis / QueryDSL**: 복잡한 통계 쿼리 최적화 및 동적 SQL 처리
- **Oracle / PostgreSQL**: 대용량 행정 데이터의 안정적인 저장 및 트랜잭션 관리

### **Infrastructure & DevOps**

- **Apache Tomcat**: WAS 배포 및 운영 환경 최적화
- **Jenkins**: 지속적 통합/배포(CI/CD) 환경을 통한 효율적인 형상 관리

## 수행 내용 (핵심 기술 사례)

### 1. Spring MVC 기반의 계층형 아키텍처 구현

공공 시스템 특유의 복잡한 승인 절차와 검증 로직을 **Controller - Service - Repository** 계층으로 분리하여 유지보수성을 극대화했습니다.

- **Layered Architecture**: 비즈니스 로직을 서비스 레이어에 집중시켜 코드의 재사용성을 높이고 단위 테스트(JUnit) 효율을 증대시켰습니다.
- **Dependency Injection (DI)**: Spring의 의존성 주입을 통해 구성 요소 간 결합도를 낮추고 유연한 시스템 확장을 가능케 했습니다.

### 2. 효율적인 대용량 데이터 처리 및 통계 기능

축산물 이력 정보 및 식품 안전 인증 데이터와 같은 대규모 데이터를 처리하기 위해 DB 최적화를 진행했습니다.

- **Batch Processing**: 매일 대량으로 발생하는 이력 데이터를 배치 작업을 통해 통계 테이블로 가공하여 사용자 조회 성능을 **30% 이상 개선**했습니다.
- **Transaction Management**: `@Transactional` 어노테이션을 활용하여 다수의 테이블에 걸친 데이터 삽입/수정 시 데이터 무결성을 보장했습니다.

코드예시

```java
// Spring 트랜잭션 관리를 통한 데이터 정합성 보장 예시
@Service
public class HaccpCertificationService {

    @Transactional(rollbackFor = Exception.class)
    public void processCertification(CertificationDto dto) {
        // 1. 심사 기록 저장
        repository.saveReview(dto);

        // 2. 인증서 상태 업데이트
        repository.updateStatus(dto.getId());

        // 3. 외부 시스템(축평원 등) 연동 로그 기록
        logRepository.insertSyncLog(dto);

        // 예외 발생 시 전체 롤백으로 데이터 무결성 보호
    }
}
```

### 3. RESTful API를 통한 기관 간 데이터 연계

한국식품안전관리인증원과 축산물품질평가원 간의 유기적인 데이터 교환을 위해 표준화된 인터페이스를 구축했습니다.

- **JSON API Design**: 공공데이터 표준 규격을 준수하는 API를 설계하여 외부 연계 시스템과의 호환성을 확보했습니다.
- **Exception Handling**: `@ControllerAdvice`를 활용한 전역 예외 처리를 통해 시스템 오류 시에도 표준화된 에러 메시지를 응답하도록 구현했습니다.

## 프로젝트 성과 및 회고

### **1. 기술적 성과**

- **표준 프레임워크 준수**: 전자정부 표준 프레임워크를 완벽히 숙지하여 공공 사업 가이드라인에 부합하는 고품질 코드 생산.
- **성능 최적화**: 인덱스 튜닝 및 MyBatis 동적 쿼리 최적화를 통해 복잡한 통계 페이지 로딩 속도 대폭 단축.
- **보안성 강화**: SQL Injection 방지 및 개인정보 암호화 적용으로 보안 취약점 점검 통과.

### **2. 핵심 역량 정리**

| **항목** | **상세 내용** |
| --- | --- |
| **Java/Spring 전문성** | 어노테이션 기반 설정 및 Spring Boot의 자동 설정(Auto-configuration) 활용 능력 |
| **데이터베이스 핸들링** | 복잡한 Join 및 서브쿼리를 포함한 대규모 RDBMS 설계 및 튜닝 역량 |
| **문서화 능력** | 산출물(ERD, API 명세서, 클래스 설계서) 작성 및 요구사항 정의서 반영 능력 |

### **3. 개인적 성장**

- **대규모 시스템 시야**: 수백만 건 이상의 공공 데이터를 다루며 데이터 정합성과 트랜잭션 관리의 중요성을 깊이 체감했습니다.
- **협업 프로세스 체득**: 현업 담당자(공무원/심사관)의 요구사항을 기술적 사양으로 변환하는 **커뮤니케이션 능력**을 배양했습니다.
