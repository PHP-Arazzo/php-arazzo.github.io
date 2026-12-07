<!-- Canonical URL: https://php-arazzo.github.io/packages/contracts/dto-and-ports-reference -->
<!-- Diátaxis mode: reference -->

# DTOs & Ports Reference

`php-arazzo/arazzo-contracts` is the zero-infrastructure contract layer shared by every package in the `php-arazzo` ecosystem.

## Package Metadata

| Property | Value |
|---|---|
| Composer package | `php-arazzo/arazzo-contracts` |
| PSR-4 namespace | `Alama\Arazzo\Contracts\` |
| PHP requirement | `^8.4` |
| Monorepo dependencies | None (leaf contract package) |

## Plugin Attributes (`Contracts::Attributes`)

Namespace: `Alama\Arazzo\Contracts\Attributes\*`.

| Attribute | Constructor | Target Interface |
|---|---|---|
| `#[AsProtocolPlugin]` | `OperationProtocol\|string $protocol` | `ProtocolExtensionInterface` |
| `#[AsValidationRulePlugin]` | `ValidationPhase $phase = ValidationPhase::Semantic` | `ValidationRuleInterface` |
| `#[AsExpressionPlugin]` | `ExpressionType $type` | `ExpressionEvaluatorPluginInterface` |
| `#[AsCriterionPlugin]` | `CriterionType $type` | `CriterionEvaluatorPluginInterface` |
| `#[AsSelectorPlugin]` | `ExpressionType $type` | `SelectorEvaluatorPluginInterface` |

## Composition (`Contracts::Composition`)

Namespace: `Alama\Arazzo\Contracts\Composition\*`.

| Class | Key Builders / Methods |
|---|---|
| `ProtocolExtensionInterface` | `register(ProtocolContext $context, ProtocolBindings $bindings): ProtocolBindings` |
| `ProtocolBindings` | `withExecutor(OperationExecutorPluginInterface $executor)`, `withSourceNormalizer(SourceNormalizerInterface $normalizer)` |
| `ProtocolContext` | `ProtocolContext::from(...)`, `withPolicies(ProtocolPolicies $policies)`, `policy(string $policyClass): ?object` |
| `TransportContext` | `TransportContext::fromPsrClient(...)`, `withHttpClient(ClientInterface $client)`, `withCorrelations(?PendingCorrelationRegistryInterface $correlations)` |
| `ObservabilityContext` | `ObservabilityContext::make()`, `withLogger(...)`, `withTracer(...)`, `withEventDispatcher(...)`, `withClock(...)` |

## Spec DTOs & State (`Contracts::Spec`)

Namespaces: `Alama\Arazzo\Contracts\Spec\*`, `Data\*`, and `State\*`.

| Class | Purpose |
|---|---|
| `Spec\ArazzoDocument` | Immutable parsed Arazzo 1.0–1.2 document (`$arazzo`, `$info`, `$sourceDescriptions`, `$workflows`, `$components`, `$self`). |
| `Spec\Workflow` | Workflow definition (`$workflowId`, `$inputs`, `$dependsOn`, `$steps`, `$outputs`, `$parameters`, `$successActions`, `$failureActions`). |
| `Spec\Step` | Step definition (`$stepId`, `$io`, `$dependsOn`, `$parameters`, `$requestBody`, `operationReference()`). |
| `Data\EvaluationContext` | Expression evaluation context wrapping `WorkflowContext`, status code, request/response headers, and body. |
| `Data\KnownOperations` | Indexed set of normalized operation references passed to `Document::validate()`. |
| `Data\ResolvedOperationCollection` | Collection of `ResolvedOperation` items produced by `Sources::normalizeSources()`. |
| `State\WorkflowContext` | Immutable runtime state of workflow inputs, step outputs, and nested workflow results. |
| `State\ExecutionState` | Serializable execution snapshot for durable `WorkflowStateRepositoryInterface` stores. |

## Port Interfaces (`Contracts::Interfaces`)

Namespace: `Alama\Arazzo\Contracts\Interfaces\*`.

| Interface | Implemented By |
|---|---|
| `DocumentInterface` | `Alama\Arazzo\Document\Document` |
| `ExpressionInterface` | `Alama\Arazzo\Expression\Expression` |
| `SourcesInterface` / `SourceResolverInterface` / `SourceFetcherInterface` | `Alama\Arazzo\Sources\Sources` and scheme fetchers |
| `SourceNormalizerInterface` | `OpenApi30Normalizer`, `OpenApi31Normalizer`, `AsyncApi20Normalizer`, `AsyncApi30Normalizer`, `WsdlSourceNormalizer`, `ProtoSourceNormalizer` |
| `OperationExecutorPluginInterface` | `HttpStepExecutor`, `AsyncApiStepExecutor`, `SoapOperationExecutor`, `RpcOperationExecutor`, `SubWorkflowStepExecutor` |
| `ValidationRuleInterface` | All 72 `#[AsValidationRulePlugin]` rule classes |
| `QueueDriverInterface` | `SyncQueueDriver`, `LaravelQueueDriver` |
| `LockManagerInterface` / `LockStrategyInterface` | `InMemoryLockManager`, `FileLockStrategy`, `PessimisticLockStrategy`, `LaravelRedisLockManager` |
| `PendingCorrelationRegistryInterface` | `ExecutionStoreCorrelationBridge`, `DatabasePendingCorrelationRegistry` |
| `WorkflowStateRepositoryInterface` | `StoredWorkflowStateRepository` |

## Live Execution Output

_Verified live terminal demo: Live execution inspecting plugin attributes, TransportContext, ObservabilityContext, and ProtocolBindings in arazzo-contracts._

---
Canonical page: https://php-arazzo.github.io/packages/contracts/dto-and-ports-reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
