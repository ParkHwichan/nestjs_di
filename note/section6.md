# Section 6: NestJS 의존성 주입(Dependency Injection) 프로젝트

## 프로젝트 개요

이 프로젝트는 NestJS 프레임워크를 사용한 의존성 주입(Dependency Injection) 예제 프로젝트입니다. 컴퓨터 시스템의 컴포넌트들(CPU, Disk, Power)을 모듈화하여 서로 간의 의존성을 관리하는 방법을 보여줍니다.

## 프로젝트 구조

```
di/
├── src/
│   ├── main.ts                    # 애플리케이션 진입점
│   ├── power/                     # 전원 공급 모듈
│   │   ├── power.module.ts
│   │   ├── power.service.ts
│   │   └── power.service.spec.ts
│   ├── cpu/                       # CPU 모듈
│   │   ├── cpu.module.ts
│   │   ├── cpu.service.ts
│   │   └── cpu.service.spec.ts
│   ├── disk/                      # 디스크 모듈
│   │   ├── disk.module.ts
│   │   ├── disk.service.ts
│   │   └── disk.service.spec.ts
│   └── computer/                  # 컴퓨터 통합 모듈
│       ├── computer.module.ts
│       ├── computer.controller.ts
│       └── computer.controller.spec.ts
├── test/
│   └── app.e2e-spec.ts
├── package.json
├── tsconfig.json
└── README.md
```

## 기술 스택

- **프레임워크**: NestJS 11.0.1
- **언어**: TypeScript 5.7.3
- **플랫폼**: Node.js (Express)
- **테스팅**: Jest

## 모듈 구조 및 의존성 관계

### 의존성 그래프

```
ComputerModule
  ├── CpuModule
  │     └── PowerModule (PowerService 사용)
  └── DiskModule
        └── PowerModule (PowerService 사용)
```

### 1. PowerModule (전원 공급 모듈)

**역할**: 전원 공급 서비스를 제공하는 기본 모듈

**파일**: `src/power/power.module.ts`

```typescript
@Module({
  providers: [PowerService],
  exports: [PowerService]  // 다른 모듈에서 사용 가능하도록 export
})
export class PowerModule {}
```

**PowerService**: `src/power/power.service.ts`

- `supplyPower(watts: number)`: 전원을 공급하는 메서드
- 콘솔에 전원 공급 메시지 출력

### 2. CpuModule (CPU 모듈)

**역할**: CPU 연산을 수행하는 모듈, PowerService에 의존

**파일**: `src/cpu/cpu.module.ts`

```typescript
@Module({
  imports: [PowerModule],      // PowerModule을 import하여 PowerService 사용
  providers: [CpuService],
  exports: [CpuService]        // ComputerModule에서 사용 가능하도록 export
})
export class CpuModule {}
```

**CpuService**: `src/cpu/cpu.service.ts`

- `PowerService`를 생성자에서 주입받음 (의존성 주입)
- `compute(a: number, b: number)`: 두 수를 더하고 전원을 공급받아 연산 수행
- 연산 시 10와트의 전원 필요

### 3. DiskModule (디스크 모듈)

**역할**: 디스크 데이터 읽기를 수행하는 모듈, PowerService에 의존

**파일**: `src/disk/disk.module.ts`

```typescript
@Module({
  imports: [PowerModule],      // PowerModule을 import하여 PowerService 사용
  providers: [DiskService],
  exports: [DiskService]       // ComputerModule에서 사용 가능하도록 export
})
export class DiskModule {}
```

**DiskService**: `src/disk/disk.service.ts`

- `PowerService`를 생성자에서 주입받음 (의존성 주입)
- `getData()`: 디스크에서 데이터를 읽고 전원을 공급받음
- 데이터 읽기 시 20와트의 전원 필요

### 4. ComputerModule (컴퓨터 통합 모듈)

**역할**: CPU와 Disk를 통합하여 사용하는 최상위 모듈

**파일**: `src/computer/computer.module.ts`

```typescript
@Module({
  controllers: [ComputerController],
  imports: [CpuModule, DiskModule],  // CpuModule과 DiskModule을 import
})
export class ComputerModule {}
```

**ComputerController**: `src/computer/computer.controller.ts`

- `CpuService`와 `DiskService`를 생성자에서 주입받음
- `@Get('run')` 엔드포인트로 CPU 연산과 디스크 읽기를 동시에 수행

## 의존성 주입 패턴

### 1. Module-level 의존성 주입

- 모듈 간 의존성은 `@Module` 데코레이터의 `imports` 배열을 통해 관리
- 다른 모듈의 서비스를 사용하려면 해당 모듈을 `imports`에 추가하고, 해당 모듈에서 서비스를 `exports`해야 함

### 2. Service-level 의존성 주입

- 서비스는 생성자에 의존하는 서비스를 매개변수로 선언하여 자동 주입받음
- NestJS가 자동으로 의존성을 해결하여 인스턴스를 주입

### 예시: CpuService의 의존성 주입

```typescript
@Injectable()
export class CpuService {
    constructor(private powerService: PowerService) {}  // 자동 주입
    
    compute(a: number, b: number) {
        this.powerService.supplyPower(10);  // 주입받은 서비스 사용
        return a + b;
    }
}
```

## 주요 개념

### Export의 중요성

- 모듈의 서비스를 다른 모듈에서 사용하려면 반드시 `exports` 배열에 추가해야 함
- `PowerModule`에서 `PowerService`를 export하지 않으면, `CpuModule`과 `DiskModule`에서 사용할 수 없음
- 이는 NestJS의 모듈 캡슐화 메커니즘의 핵심

### 실행 흐름

1. 애플리케이션 시작 시 `ComputerModule` 로드
2. `ComputerModule`은 `CpuModule`과 `DiskModule`을 import
3. `CpuModule`과 `DiskModule`은 각각 `PowerModule`을 import
4. 각 모듈의 의존성이 자동으로 해결되어 서비스 인스턴스 생성
5. `GET /computer/run` 요청 시:
   - `CpuService.compute(1, 2)` 실행 → 10와트 전원 공급
   - `DiskService.getData()` 실행 → 20와트 전원 공급

## 실행 방법

### 개발 모드로 실행

```bash
npm run start:dev
```

### 빌드

```bash
npm run build
```

### 프로덕션 모드로 실행

```bash
npm run start:prod
```

## API 엔드포인트

### GET /computer/run

CPU 연산과 디스크 읽기를 수행합니다.

**응답 예시**:
```json
[3, "Data from disk"]
```

**콘솔 출력**:
```
Computing 1 + 2
Supplying 10 watts of power
Getting data from disk
Supplying 20 watts of power
```

## 해결된 문제

프로젝트 진행 중 다음과 같은 의존성 주입 오류가 발생했고 해결되었습니다:

**오류**: `Nest can't resolve dependencies of the CpuService (?)`

**원인**: `PowerModule`에서 `PowerService`를 `exports`하지 않아 다른 모듈에서 사용할 수 없었음

**해결**: `PowerModule`의 `@Module` 데코레이터에 `exports: [PowerService]` 추가

이는 NestJS에서 모듈 간 서비스를 공유할 때 반드시 `exports`를 통해 명시적으로 내보내야 한다는 중요한 개념을 보여줍니다.

## 테스트

각 서비스와 컨트롤러에는 Jest를 사용한 단위 테스트 파일이 포함되어 있습니다:

- `*.service.spec.ts`: 서비스 단위 테스트
- `*.controller.spec.ts`: 컨트롤러 단위 테스트

### 테스트 실행

```bash
# 모든 테스트 실행
npm run test

# 테스트 커버리지 확인
npm run test:cov

# E2E 테스트 실행
npm run test:e2e
```

## 학습 포인트

1. **모듈 캡슐화**: NestJS는 모듈을 통해 서비스를 캡슐화하고, `exports`를 통해 명시적으로 공개하는 메커니즘을 제공

2. **의존성 해결**: 생성자 주입을 통해 NestJS가 자동으로 의존성을 해결하고 인스턴스를 생성

3. **모듈 구성**: 관련된 기능들을 모듈로 그룹화하여 코드의 구조화와 재사용성을 높임

4. **의존성 관리**: 모듈 간 의존성을 명확하게 정의하여 유지보수성 향상

