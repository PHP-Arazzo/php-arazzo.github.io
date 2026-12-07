<!-- Canonical URL: https://php-arazzo.github.io/packages/runner/events-and-exceptions -->
<!-- Diátaxis mode: reference -->

# Events & Exceptions Reference

This reference catalogs every PSR-14 lifecycle event emitted during workflow execution and the typed exception hierarchy across all 11 packages.

## PSR-14 Lifecycle Events (10 Events)

| Event Class | Namespace | Readonly Properties | Dispatch Sites |
|---|---|---|---|
| `RunStartedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $definitionId`, `array $inputs`, `DateTimeImmutable $at` | `WorkflowExecutor` |
| `RunCompletedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `array $outputs`, `DateTimeImmutable $at` | `WorkflowExecutor`, `StepExecutionWorker`, `StepOutcomeHandler` |
| `RunFailedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `Throwable $cause`, `DateTimeImmutable $at`, `string $category` | `WorkflowExecutor`, `StepExecutionWorker`, `StepOutcomeHandler` |
| `StepStartedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `int $attempt`, `DateTimeImmutable $at` | `WorkflowExecutor`, `StepExecutionWorker` |
| `StepExecutedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `int $statusCode`, `array $outputs`, `bool $criteriaMet`, `DateTimeImmutable $at` | `WorkflowExecutor`, `StepExecutionWorker` |
| `StepRetriedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `int $attempt`, `?Throwable $lastError`, `DateTimeImmutable $at` | `WorkflowExecutor`, `StepOutcomeHandler` |
| `StepFailedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `Throwable $cause`, `DateTimeImmutable $at`, `string $category` | `WorkflowExecutor`, `StepExecutionWorker` |
| `CorrelationPendingEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `string $correlationId`, `string $channelPath`, `DateTimeImmutable $at` | `StepExecutionWorker`, `StepOutcomeHandler` |
| `CorrelationResumedEvent` | `Alama\Arazzo\Runner\Events` | `string $executionId`, `string $workflowId`, `string $stepId`, `string $correlationId`, `DateTimeImmutable $at` | `CorrelationResumer` |
| `CriterionEvaluatedEvent` | `Alama\Arazzo\Expression\Criteria\Events` | `CriterionResult $result`, `string $stepId`, `?string $documentId` | `CriteriaEvaluator` |

## Exception Hierarchy by Package

Every base domain exception extends `Alama\Arazzo\Contracts\Exceptions\ArazzoException` (or standard SPL `RuntimeException` / `InvalidArgumentException`). Execution-time failures implement `Alama\Arazzo\Contracts\Exceptions\ArazzoExecutionExceptionInterface`.

| Package | Base Exception | Concrete Exceptions |
|---|---|---|
| `arazzo-contracts` | `ArazzoException` | `AuthoringException`, `CriteriaException`, `ProtocolException`, `TransportException`, `ExpressionSyntaxException`, `InvalidSpecVersionException`, `InvalidStepTargetException`, `PluginInstantiationException`, `SchemaValidationException`, `SelectorEvaluationException`, `UnresolvableReusableReferenceException` |
| `arazzo-document` | `DecodeException` / `ArazzoException` | `DecodeLimitException`, `MaxBytesExceededException`, `MaxDepthExceededException`, `MaxNodesExceededException`, `MaxAliasesExceededException`, `CustomTagsForbiddenException`, `ObjectDeserializationForbiddenException`, `LoaderException`, `ParserException` |
| `arazzo-expression` | `ArazzoException` | `ConditionSyntaxException`, `ConditionLexException`, `CriterionEvaluationException`, `JsonPathSyntaxException`, `JsonPathLexicalException`, `JsonPathFilterSyntaxException`, `InvalidSelectorPluginException` |
| `arazzo-sources` | `SourceResolutionException` | `SourceFetchException`, `SourceParseException`, `InvalidOpenApiSourceException`, `InvalidAsyncApiSourceException`, `InvalidFetchPolicyException`, `InvalidSourceReferenceException`, `UnresolvableReferenceException`, `UnsupportedSourceVersionException` |
| `arazzo-engine` | `EngineException` | `ExecutionException`, `LockException`, `StateStoreException`, `ParameterResolutionException`, `TelemetrySetupException`, `InvalidRetryPolicyException`, `TypeCastException`, `DefinitionHydrationException` |
| `arazzo-runner` | `RunnerException` | `PreflightFailureException`, `UnknownWorkflowException`, `UnknownStepException`, `AmbiguousStepException`, `StepBudgetExceededException`, `WorkflowDepthExceededException`, `WorkflowCycleException`, `ExecutionTimeoutException`, `GotoTargetNotFoundException`, `OperationResolutionException`, `InvalidSourcePolicyException`, `UnsupportedStepException` |
| `arazzo-protocol-http` | `EngineException` | `HttpPolicyViolationException`, `RateLimitExceededException`, `OpenApiResolutionException`, `AsyncApiResolutionException`, `InvalidHttpPolicyException`, `AsyncApiStepException` |
| `arazzo-protocol-soap` | `ExecutionException` / `EngineException` | `SoapExecutionException`, `SoapEnvelopeException`, `WsdlResolutionException`, `InvalidWsdlDocumentException` |
| `arazzo-protocol-rpc` | `ExecutionException` / `EngineException` | `RpcExecutionException`, `RpcCodecException`, `ProtobufResolutionException`, `ProtoSyntaxException` |
| `arazzo-cli` | `CliException` | `CliExecutionException`, `GeneratorApiException` |

## Live Execution Output

_Verified live terminal demo: Live execution capturing PSR-14 RunStartedEvent, StepStartedEvent, StepExecutedEvent, RunCompletedEvent, and typed Runner exceptions._

---
Canonical page: https://php-arazzo.github.io/packages/runner/events-and-exceptions
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
