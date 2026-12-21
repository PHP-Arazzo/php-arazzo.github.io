<!-- Canonical URL: https://php-arazzo.github.io/architecture-and-execution -->
<!-- Diátaxis mode: explanation -->

# Architecture & Execution Models

`php-arazzo` splits workflow execution into immutable specification parsing, pure expression evaluation, format-agnostic source normalization, and pluggable transport execution.

## C4 Component Pipeline

Every workflow run passes through five deterministic stages regardless of transport protocol:

```mermaid
flowchart LR
    YAML["Arazzo YAML/JSON"] --> Doc["arazzo-document<br/>DecodePolicy + 72 Rules"]
    Doc --> Src["arazzo-sources<br/>FetchPolicy + Normalizers"]
    Src --> Plan["arazzo-contracts<br/>DependencyGraph"]
    Plan --> Eng["arazzo-engine<br/>RequestCompiler + StepStateMachine"]
    Eng --> Plug["Protocol Plugin<br/>HTTP / AsyncAPI / SOAP / RPC"]
    Plug --> Crit["arazzo-expression<br/>CriteriaEvaluator + Outputs"]
```

## Synchronous (`Runner`) vs. Durable (`AsyncRunner`)

Choose between in-process execution and durable queue execution based on step latency, external callbacks, and failure tolerance.

| Dimension | `Runner` (Synchronous) | `AsyncRunner` (Durable) |
|---|---|---|
| Execution model | Single PHP process loop | Step-by-step queued jobs (`QueueDriverInterface`) |
| State persistence | In-memory `WorkflowContext` | Persisted `ExecutionStoreInterface` + `DefinitionStoreInterface` |
| Concurrency control | Single-run call stack | Distributed lock (`LockManagerInterface`) per `executionId` |
| Retries (`retryAfter`) | In-process delay | Delayed queue dispatch (`dispatch($job, $delaySeconds)`) |
| External callbacks / webhooks | Not suited for long waits | Suspends on correlation ID and resumes via `resumeCorrelation()` |
| Best fit | CLI runs, API tests, fast sub-second orchestrations | Billing pipelines, human approvals, AsyncAPI webhooks, Laravel Horizon |

## Trust Boundaries and Security Surface

Untrusted inputs cross three explicit security boundaries before reaching downstream APIs:

1. **Document decode boundary (`DecodePolicy`, `YamlPolicy`)**: Caps file size (`5 MiB`), nesting depth (`64`), node count (`100,000`), and YAML aliases (`100`). It blocks custom tags and object deserialization by default.
2. **Source fetch boundary (`FetchPolicy`)**: Restricts URI schemes (`http`, `https`, `file`), connect timeout (`2.0s`), total timeout (`5.0s`), and source byte cap (`5 MiB`).
3. **Outbound protocol boundary (`OutboundSafetyPolicy`, `RateLimitPolicy`)**: Blocks link-local metadata IPs (`169.254.169.254`) and HTTPS-to-HTTP redirect downgrades. It also caps redirect hops (`10`), response bytes (`10 MiB`), and outbound request rates.

## Failure Modes and Budget Guardrails

`ExecutionPolicy` protects long-running or cyclic workflows against runaway execution:

- **Step budget (`maxSteps`, default `1000`)**: Throws `StepBudgetExceededException` when `goto` or `retry` loops exceed the budget.
- **Sub-workflow call depth (`maxWorkflowDepth`, default `32`)**: Prevents unbounded recursive sub-workflow invocation.
- **Wall-clock timeout (`executionTimeout`, default `300.0s`)**: Stops stalled synchronous runs cleanly.
- **Secret redaction (`Credential`)**: Masks API keys, bearer tokens, basic auth passwords, and OAuth2 tokens in logs and exception traces.

## Live Execution Output

_Verified live terminal demo: Live execution comparing synchronous Runner preflight, durable AsyncRunner start, and policy guardrails._
## Related Pages

- [Engine Architecture](https://php-arazzo.github.io/packages/engine/architecture)
- [Step Lifecycle](https://php-arazzo.github.io/packages/runner/step-lifecycle)
- [Plugin Discovery](https://php-arazzo.github.io/packages/contracts/plugin-discovery)
- [Framework Bridges Overview](https://php-arazzo.github.io/integrations/overview)
- [Laravel Bridge Architecture](https://php-arazzo.github.io/integrations/laravel/architecture-and-cli)
- [Drupal Bridge Architecture](https://php-arazzo.github.io/integrations/drupal/architecture-and-cli)

---
Canonical page: https://php-arazzo.github.io/architecture-and-execution
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
