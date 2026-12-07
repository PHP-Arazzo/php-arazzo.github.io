<!-- Canonical URL: https://php-arazzo.github.io/packages/engine/architecture -->
<!-- Diátaxis mode: explanation -->

# Engine Architecture

`php-arazzo/arazzo-engine` supplies the transport-agnostic execution machinery that both synchronous `Runner` and durable `AsyncRunner` share. Keeping state transitions, request compilation, retry math, persistence ports, and OpenTelemetry instrumentation inside `arazzo-engine` prevents protocol plugins from duplicating control flow.

## Engine Component Topology

```mermaid
flowchart TD
    Ctx["ExecutionContext & Budget<br/>maxSteps, maxWorkflowDepth, callStack"] --> FSM["StepStateMachineEngine<br/>StepState transitions"]
    FSM --> Comp["RequestCompiler<br/>StepParameterMerger + TypeCaster + SchemaValidator"]
    Comp --> Idem["IdempotencyKeyInjector<br/>Deterministic SHA-256 keys"]
    FSM --> Retry["RetryPolicy + ExponentialBackoffCalculator"]
    FSM --> State["StateStoreInterface<br/>InMemoryStateStore / FileStateStore"]
    FSM --> Lock["LockStrategyInterface<br/>Null / File / Pessimistic"]
    FSM --> OTel["OtelTracer + TraceContextPropagator<br/>W3C traceparent"]
```

## Core Responsibilities

1. **Step compilation (`Alama\Arazzo\Engine\Execution\*`)**:
   - `StepParameterMerger` merges workflow-level parameters with step-level overrides.
   - `ReusableParameterResolver` resolves `$components.parameters.*` references.
   - `ParameterSerializer`, `ParameterValueFormatter`, and `TypeCaster` encode path, query, header, and cookie values cleanly.
   - `SchemaValidator`, `ScalarSchemaValidator`, and `SchemaCompositionValidator` validate payloads against OpenAPI JSON Schema constraints.
   - `IdempotencyKeyInjector` hashes execution context into deterministic SHA-256 headers for non-idempotent HTTP mutations.
2. **State and budget tracking (`Alama\Arazzo\Runtime\State\*`)**:
   - `ExecutionContext` holds `$executionId`, `$definitionId`, `$workflowId`, `$currentStepId`, `$inputs`, `$stepResults`, `$errors`, `$stepsSpent`, `$workflowCallStack`, and `$skippedSteps`.
   - `Budget` enforces `$maxSteps` and `$maxWorkflowDepth` on every transition and sub-workflow entry.
   - `StoredWorkflowStateRepository` adapts any `StateStoreInterface` into `WorkflowStateRepositoryInterface` with configurable TTL.
3. **Retry and error classification (`Alama\Arazzo\Runtime\Policy\*`)**:
   - `ErrorClassifier` categorizes transport, HTTP, criteria, and authoring failures.
   - `RetryPolicy` and `ExponentialBackoffCalculator` compute deterministic retry delays using a PSR-20 `ClockInterface`.
4. **Distributed concurrency and tracing**:
   - `LockStrategyInterface` serializes concurrent worker steps targeting the same `executionId`.
   - `OtelTracer` and `TraceContextPropagator` emit OpenTelemetry spans and inject W3C `traceparent` headers into outbound requests.

## Live Execution Output

_Verified live terminal demo: Live execution demonstrating Budget enforcement, ExponentialBackoffCalculator, and IdempotencyKeyInjector in arazzo-engine._
## Related Pages

- [State Stores & Locks (How-To)](./state-stores-and-locks)
- [Policies & Telemetry (Reference)](./policies-and-telemetry)
- [Step Lifecycle (Explanation)](https://php-arazzo.github.io/packages/runner/step-lifecycle)

---
Canonical page: https://php-arazzo.github.io/packages/engine/architecture
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
