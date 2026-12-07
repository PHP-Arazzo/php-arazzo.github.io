<!-- Canonical URL: https://php-arazzo.github.io/packages/engine/policies-and-telemetry -->
<!-- Diátaxis mode: reference -->

# Policies & Telemetry Reference

This reference lists the runtime policies, storage implementations, lock strategies, and OpenTelemetry instrumentation classes in `php-arazzo/arazzo-engine`.

## `Runtime::RetryPolicy`

Class: `Alama\Arazzo\Runtime\Policy\RetryPolicy`.

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$maxAttempts` | `int` | `10` | `withMaxAttempts(int $maxAttempts)` |
| `$backoffMultiplier` | `float` | `1.0` | `withBackoffMultiplier(float $multiplier)` |
| `$calculator` | `?BackoffCalculatorInterface` | `null` (uses `ExponentialBackoffCalculator`) | `withCalculator(BackoffCalculatorInterface $calculator)` |
| `$clock` | `?ClockInterface` | `null` (uses `SystemClock`) | `withClock(ClockInterface $clock)` |

### Methods

- `calculateDelay(RetryAction $action, Step $step, WorkflowContext $context, int $upcomingAttempt): int` — returns delay in seconds.
- `isExhausted(int $attemptsSoFar, ?int $limit): bool` — compares attempt count against the lower of `$limit` and `$maxAttempts`.

## `Engine::IdempotencyKeyInjector`

Class: `Alama\Arazzo\Engine\Execution\IdempotencyKeyInjector`.

| Signature | Behavior |
|---|---|
| `__construct(bool $enabledDefault, string $headerDefault)` | Sets global enablement flag and default header name (for example, `'Idempotency-Key'`). |
| `inject(RequestInterface $request, Step $step, WorkflowContext $context): InjectionResult` | Computes a deterministic SHA-256 key and attaches it to mutating requests (`POST`, `PATCH`, `PUT`, `DELETE`). |

## Built-In State Stores and Lock Strategies

| Class | Interface | Scope |
|---|---|---|
| `Alama\Arazzo\Runtime\State\InMemoryStateStore` | `StateStoreInterface` | Process-local array storage for unit tests and CLI runs |
| `Alama\Arazzo\Runtime\State\FileStateStore` | `StateStoreInterface` | Atomic JSON files in a target directory |
| `Alama\Arazzo\Runtime\State\StoredWorkflowStateRepository` | `WorkflowStateRepositoryInterface` | Serializes `ExecutionState` onto any `StateStoreInterface` with TTL |
| `Alama\Arazzo\Runtime\Infrastructure\NullLockStrategy` | `LockStrategyInterface` | No-op lock for single-process execution |
| `Alama\Arazzo\Runtime\Infrastructure\FileLockStrategy` | `LockStrategyInterface` | `flock`-backed local file locks |
| `Alama\Arazzo\Runtime\Infrastructure\PessimisticLockStrategy` | `LockStrategyInterface` | Delegates to a distributed `LockManagerInterface` |

## OpenTelemetry (`Runtime::Telemetry`)

Namespace: `Alama\Arazzo\Runtime\Telemetry\*`.

| Class | Responsibility |
|---|---|
| `OtelSetup` | Initializes global OpenTelemetry SDK (`initialize()`, `isInitialized()`, `getTracer()`, `propagator()`, `shutdown()`, `reset()`). |
| `OtelTracer` | Implements `TracerInterface` with default instrumentation name `'alama.arazzo.runner'`, creating spans and propagating context (`startSpan()`, `injectContext()`, `extractContext()`). |
| `OtelSpan` | Wraps an active OpenTelemetry span (`setAttribute()`, `addEvent()`, `recordException()`, `setStatus()`, `end()`). |
| `TraceContextPropagator` | Injects and extracts W3C `traceparent` headers (`inject()`, `extract()`, `traceparentOf()`). |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting RetryPolicy backoff schedules, StoredWorkflowStateRepository, and TraceContextPropagator._

---
Canonical page: https://php-arazzo.github.io/packages/engine/policies-and-telemetry
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
