# 왜 NestJS와 TypeORM을 연결하려고 했나?

대규모 트래픽 상황을 재현하려면 실제 데이터베이스와 연동된 API 서버가 필요했다. NestJS는 TypeScript 기반의 Node.js 프레임워크이고, TypeORM은 TypeScript에서 사용할 수 있는 대표적인 ORM이다. 두 가지를 조합하면 타입 안정성을 유지하면서도 빠르게 백엔드 API를 구축할 수 있다.

앞으로 부하 테스트, 캐싱 전략, DB 인덱싱 등 다양한 성능 최적화 실험을 진행할 예정이기 때문에 기본 세팅을 확실하게 잡아두는 것이 중요했다.

# 프로젝트 구조 파악하기

먼저 전체 구조를 살펴봤다. NestJS의 모듈 시스템을 이해하는 게 핵심이었다.

```javascript
src/
├── app.module.ts        # 루트 모듈
├── app.controller.ts    # 기본 컨트롤러
├── app.service.ts       # 기본 서비스
├── main.ts              # 애플리케이션 진입점
├── database/            # DB 설정 모듈
│   ├── database.module.ts
│   ├── database.config.ts
│   └── index.ts
└── entities/            # TypeORM 엔티티
    ├── board.entity.ts
    ├── comment.entity.ts
    └── index.ts
```

NestJS는 모듈 기반 아키텍처를 사용한다. `AppModule`이 최상위 모듈이고, 여기에 `DatabaseModule`을 import해서 사용하는 구조다.

# 환경 변수 설정부터 시작했다

데이터베이스 연결 정보를 하드코딩하면 안 되니까 환경 변수로 관리하기로 했다. NestJS의 `@nestjs/config` 패키지를 사용했다.

## ConfigModule 전역 설정

`app.module.ts`에서 ConfigModule을 전역으로 설정했다:

```ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

`isGlobal: true`로 설정하면 모든 모듈에서 ConfigService를 사용할 수 있다. 매번 import할 필요가 없어서 편리했다.

## database.config.ts 작성

데이터베이스 설정을 별도 파일로 분리했다. `registerAs`를 사용하면 네임스페이스별로 설정을 그룹화할 수 있다:

```ts
import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT ?? '10', 10) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'massive_traffic',
  synchronize: process.env.NODE_ENV !== 'production',
  logging: process.env.NODE_ENV !== 'production',
}));
```

여기서 중요한 부분:

- `synchronize`와 `logging`을 프로덕션에서는 끈다
- `synchronize: true`는 개발 시 편하지만 프로덕션에서는 위험하다 (자동으로 스키마를 변경하기 때문)
- 기본값을 제공해서 환경 변수가 없어도 로컬 개발이 가능하게 했다

# TypeORM 연결 설정

## DatabaseModule 구성

`database.module.ts`에서 TypeORM을 설정했다:

```ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import databaseConfig from './database.config';

@Module({
  imports: [
    ConfigModule.forFeature(databaseConfig),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get('database.username'),
        password: configService.get('database.password'),
        database: configService.get('database.database'),
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        synchronize: configService.get('database.synchronize'),
        logging: configService.get('database.logging'),
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
```

## 왜 forRootAsync를 사용했나?

처음에는 `forRoot`를 쓸까 고민했는데, `forRootAsync`를 선택한 이유:

1. ConfigService를 주입받아 환경 변수를 읽을 수 있다
2. 비동기 설정이 필요한 경우를 대비할 수 있다
3. 의존성 주입 패턴을 일관되게 유지할 수 있다

## entities 경로 설정 주의점

```ts
entities: [__dirname + '/../**/*.entity{.ts,.js}']
```

이 부분이 중요했다. `**/*.entity{.ts,.js}` 패턴을 사용하면:

- 개발 환경에서는 `.ts` 파일을 찾는다
- 프로덕션 빌드 후에는 `.js` 파일을 찾는다
- `**`는 모든 하위 디렉토리를 재귀적으로 탐색한다

# 엔티티 작성하기

## Board 엔티티

게시판 테이블을 표현하는 엔티티를 작성했다:

```ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('board')
export class Board {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  pk: number;

  @Column({ type: 'varchar', length: 128 })
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'varchar', length: 32, select: false })
  password: string;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;
}
```

### 엔티티 작성 시 배운 점들

**1. @PrimaryGeneratedColumn vs @PrimaryColumn**

- `@PrimaryGeneratedColumn`을 사용하면 자동 증가하는 ID를 만들 수 있다
- `bigint` 타입을 사용한 이유는 대규모 트래픽에서 int 범위를 초과할 수 있기 때문이다

**2. select: false 옵션**

```ts
@Column({ type: 'varchar', length: 32, select: false })
password: string;
```

비밀번호 같은 민감한 정보는 기본 조회에서 제외하는 게 보안상 좋다. 필요할 때만 명시적으로 select해서 가져온다.

**3. 컬럼명 매핑**

```ts
@Column({ name: 'view_count', type: 'int', default: 0 })
viewCount: number;
```

DB에는 snake\_case로 저장하고, TypeScript에서는 camelCase로 사용할 수 있다. `name` 옵션으로 매핑한다.

**4. CreateDateColumn과 UpdateDateColumn**

- `@CreateDateColumn`: 레코드 생성 시 자동으로 현재 시간 저장
- `@UpdateDateColumn`: 레코드 수정 시 자동으로 현재 시간 갱신
- 수동으로 관리하지 않아도 되니 편리하다

## Comment 엔티티

간단한 댓글 엔티티도 만들었다:

```ts
import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('comment')
export class Comment {
  @PrimaryColumn({ type: 'bigint' })
  pk: number;

  @Column({ type: 'text' })
  content: string;
}
```

아직은 단순하게 구성했다. 나중에 대규모 트래픽 테스트하면서 필요한 필드를 추가할 예정이다.

# 기본 컨트롤러와 서비스

## AppController

가장 기본적인 엔드포인트를 제공하는 컨트롤러:

```ts
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
```

NestJS의 의존성 주입이 작동하는 부분이다. `AppService`를 생성자에서 주입받아 사용한다.

## AppService

```ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
```

`@Injectable()` 데코레이터를 붙이면 NestJS의 IoC 컨테이너가 관리하는 프로바이더가 된다.

# 애플리케이션 실행

## main.ts

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

간단하다. `NestFactory.create()`로 애플리케이션 인스턴스를 생성하고, `listen()`으로 서버를 시작한다.

# 테스트 코드 살펴보기

NestJS는 기본적으로 테스트 코드를 제공한다:

```ts
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});
```

`Test.createTestingModule()`을 사용하면 실제 모듈 구조를 그대로 테스트 환경에서 재현할 수 있다. 대규모 트래픽 테스트를 진행하기 전에 단위 테스트로 기본 동작을 검증하는 게 중요하다.

# 다음 단계는?

이제 기본 세팅이 완료됐다. 앞으로 진행할 작업들:

1. **Board API 구현** - CRUD 엔드포인트 작성
2. **대량 데이터 생성** - 부하 테스트용 더미 데이터 삽입
3. **부하 테스트 시나리오 작성** - K6나 Artillery 같은 도구 사용
4. **성능 병목 지점 파악** - DB 쿼리, 메모리 사용량 모니터링
5. **최적화 적용** - 인덱싱, 캐싱, 커넥션 풀 튜닝
6. **결과 비교 및 분석** - 최적화 전후 성능 차이 측정

TypeORM의 `synchronize` 옵션으로 개발 초기에는 빠르게 스키마를 동기화하지만, 실제 프로덕션에서는 마이그레이션을 사용해야 한다. 이 부분도 나중에 정리할 예정이다.

# 핵심 포인트 정리

- NestJS는 **모듈 기반 아키텍처**를 사용한다
- TypeORM 연결은 **forRootAsync**를 사용해 환경 변수를 주입받는다
- 엔티티 작성 시 **select: false, CreateDateColumn** 같은 옵션을 잘 활용한다
- **synchronize는 개발용**, 프로덕션에서는 마이그레이션을 사용한다
- 대규모 트래픽 대비 **bigint 타입** 사용을 고려한다
