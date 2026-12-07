<!-- Canonical URL: https://php-arazzo.github.io/packages/document/validation-rules -->
<!-- Diátaxis mode: reference -->

# Validation Rules

`Alama\Arazzo\Document\Registries\ValidationRuleRegistry::make()` runs validation in two ordered phases across **72 auto-discovered rules**:

1. **Schema phase** (`schema.invalid`) validates raw structure against the official Arazzo JSON Schema.
2. **Semantic phase** runs **54 core rules** from `arazzo-document` plus **17 plugin rules** from `arazzo-expression`, `arazzo-protocol-soap`, and `arazzo-protocol-rpc`.

## Live Execution Output

_Verified live terminal demo: Live execution of auto-discovering 72 validation rules and validating an invalid fixture._
## Rule Distribution by Package

| Package | Phase | Rule Count |
|---|---|---|
| `php-arazzo/arazzo-document` | `schema` (1) + `semantic` (54) | 55 |
| `php-arazzo/arazzo-expression` | `semantic` | 15 |
| `php-arazzo/arazzo-protocol-soap` | `semantic` | 1 |
| `php-arazzo/arazzo-protocol-rpc` | `semantic` | 1 |
| **Total** | | **72** |

## Core Rules (`php-arazzo/arazzo-document` — 55 rules)

### Schema and Document (8 rules)

| Rule Code | Phase | Default Severity | What It Validates |
|---|---|---|---|
| `schema.invalid` | `schema` | `error` | Raw document matches the official Arazzo JSON Schema. |
| `document.arazzo_version` | `semantic` | `error` | `arazzo` matches a supported version (`1.0.x`, `1.1.x`, `1.2.x`). |
| `document.info_required` | `semantic` | `error` | Document defines required `info.title` and `info.version` fields. |
| `document.self_uri_syntax` | `semantic` | `error` | `$self` (Arazzo `1.1.0+`) contains a valid URI. |
| `document.source_descriptions_present` | `semantic` | `error` | Document declares at least one `sourceDescriptions` entry. |
| `doc.unknown_field` | `semantic` | `error/warning` | Document contains no unrecognized fields (error in strict mode). |
| `extensions.x_prefix` | `semantic` | `warning` | Extension fields start with `x-` (rejected under `--conformance`). |
| `components.unique_names` | `semantic` | `error` | Component keys stay unique within each `components` section. |

### Sources (6 rules)

| Rule Code | Phase | Default Severity | What It Validates |
|---|---|---|---|
| `source.unique_name` | `semantic` | `error` | Every `sourceDescriptions[].name` stays unique. |
| `source.url_syntax` | `semantic` | `error` | Each source `url` is a valid URI or relative file path. |
| `source.unreadable` | `semantic` | `error` | Declared source loads cleanly under `--resolve-sources`. |
| `source.unparseable` | `semantic` | `error` | Fetched source parses as valid YAML or JSON under `--resolve-sources`. |
| `source.type_inference_failed` | `semantic` | `error` | Source type inference succeeds when `type` omits a value. |
| `source.type_matches` | `semantic` | `error` | Declared `type` matches the fetched source content. |

### Workflows (6 rules)

| Rule Code | Phase | Default Severity | What It Validates |
|---|---|---|---|
| `workflow.at_least_one` | `semantic` | `error` | Document declares at least one workflow in `workflows`. |
| `workflow.unique_id` | `semantic` | `error` | Every `workflowId` stays unique across the document. |
| `workflow.id_pattern` | `semantic` | `error` | Every `workflowId` matches `[A-Za-z0-9_\-]+`. |
| `workflow.inputs_valid_schema` | `semantic` | `error` | `workflow.inputs` contains a valid JSON Schema object. |
| `workflow.dependson_exists` | `semantic` | `error` | Every `workflow.dependsOn` entry targets an existing `workflowId`. |
| `workflow.dependson_no_cycle` | `semantic` | `error` | `workflow.dependsOn` contains no circular workflow chains. |

### Steps, Parameters, Criteria, and Actions (35 rules)

| Rule Code | Phase | Default Severity | What It Validates |
|---|---|---|---|
| `step.at_least_one` | `semantic` | `error` | Every workflow defines at least one step. |
| `step.unique_id` | `semantic` | `error` | Every `stepId` stays unique within its workflow. |
| `step.id_pattern` | `semantic` | `error` | Every `stepId` matches `[A-Za-z0-9_\-]+`. |
| `step.operation_target_present` | `semantic` | `error` | Step declares a target (`operationId`, `operationPath`, `workflowId`, or protocol target). |
| `step.operationid_resolves` | `semantic` | `error` | `operationId` resolves against indexed `KnownOperations`. |
| `step.operationid_source_scoped` | `semantic` | `error` | `operationId` uses `<source>.<id>` scoping when multiple sources exist. |
| `step.dependson_validation` | `semantic` | `error` | Step `dependsOn` references valid step IDs without cycles. |
| `step.nested_workflow_exists` | `semantic` | `error` | Sub-workflow `workflowId` targets a known workflow. |
| `step.nested_workflow_no_cycle` | `semantic` | `error` | Sub-workflow calls contain no circular cycles. |
| `subworkflow.invoke_target_resolves` | `semantic` | `error` | Sub-workflow invocation targets resolve cleanly. |
| `step.outputs_unique` | `semantic` | `error` | Step output keys stay unique within the step. |
| `step.parameters_have_name` | `semantic` | `error` | Every parameter defines a non-empty `name`. |
| `step.parameters_duplicate` | `semantic` | `error` | Step defines no duplicate `(name, in)` parameters. |
| `step.parameter_in_valid` | `semantic` | `error` | Parameter `in` is `path`, `query`, `header`, or `cookie`. |
| `step.parameter_requires_in` | `semantic` | `error` | Non-workflow step parameters specify `in`. |
| `parameter.reusable_ref_resolves` | `semantic` | `error` | Reusable `$components.parameters.*` references resolve. |
| `parameter.querystring_operation_shape` | `semantic` | `warning` | Querystring parameter shape matches operation constraints. |
| `step.request_body_workflow` | `semantic` | `error` | Sub-workflow steps omit `requestBody`. |
| `step.request_body_replacements_target` | `semantic` | `error` | Every `requestBody.replacements[].target` uses valid target syntax. |
| `step.request_body_replacements_duplicate_target` | `semantic` | `error` | `requestBody.replacements` defines no duplicate targets. |
| `step.success_criteria_condition` | `semantic` | `error` | Every criterion defines a non-empty `condition`. |
| `step.criteria_type_context` | `semantic` | `error` | Criteria `type` and `context` fields form a valid pair. |
| `step.http_missing_success_criteria` | `semantic` | `warning` | Warns when an HTTP operation step omits `successCriteria`. |
| `step.receive_missing_success_criteria` | `semantic` | `error/warning` | Warns or errors when an AsyncAPI `receive` step omits `successCriteria`. |
| `step.actions_duplicate` | `semantic` | `error` | `onSuccess` and `onFailure` lists contain no duplicate action names. |
| `action.type_valid` | `semantic` | `error` | Action `type` is `end`, `goto`, or `retry`. |
| `action.goto_target_resolves` | `semantic` | `error` | `goto` action targets an existing `stepId` or `workflowId`. |
| `action.target_ambiguous` | `semantic` | `error` | Action does not specify both `stepId` and `workflowId`. |
| `action.retry_limits` | `semantic` | `error` | `retryAfter` and `retryLimit` use non-negative values. |
| `action.reusable_ref_resolves` | `semantic` | `error` | Reusable `$components.{success,failure}Actions.*` references resolve. |
| `action.parameter_in_forbidden` | `semantic` | `error` | Action parameters obey Arazzo placement constraints. |
| `asyncapi.fields_require_11` | `semantic` | `error` | AsyncAPI step fields require Arazzo `1.1.0+`. |
| `step.timeout_requires_11` | `semantic` | `error` | Step `timeout` requires Arazzo `1.1.0+`. |
| `step.graphql_step` | `semantic` | `error` | GraphQL step fields satisfy GraphQL step constraints. |
| `step.interaction_step` | `semantic` | `error` | Actor interaction step fields satisfy interaction constraints. |

## Plugin Rules (`php-arazzo/arazzo-expression` — 15 rules)

| Rule Code | Phase | Default Severity | What It Validates |
|---|---|---|---|
| `action.output_target_ambiguous` | `semantic` | `error` | `workflow.outputs` expressions avoid ambiguous action output targets. |
| `expr.context_misuse` | `semantic` | `error` | Runtime expression roots match valid evaluation contexts. |
| `expr.jsonpath_condition` | `semantic` | `error` | `jsonpath` criterion conditions parse under RFC 9535 syntax. |
| `expr.jsonpointer_syntax` | `semantic` | `error` | JSON Pointer fragments (`#/...`) obey RFC 6901 escaping rules. |
| `expr.message_requires_receive` | `semantic` | `error` | `$message` root appears only inside AsyncAPI `receive` steps. |
| `expr.syntax` | `semantic` | `error` | Every runtime expression parses against Arazzo expression grammar. |
| `expr.unresolved_component_ref` | `semantic` | `error` | `$components.*` references resolve to declared components. |
| `expr.unresolved_input_ref` | `semantic` | `error` | `$inputs.*` references resolve to workflow input properties. |
| `expr.unresolved_source_ref` | `semantic` | `error` | `$sourceDescriptions.*` references target declared sources. |
| `expr.unresolved_step_ref` | `semantic` | `error/warning` | `$steps.<id>.*` references target declared upstream steps. |
| `expr.unresolved_workflow_ref` | `semantic` | `error` | `$workflows.<id>.*` references target declared workflows. |
| `selector.type_supported` | `semantic` | `error` | Selector types match registered `#[AsSelectorPlugin]` evaluators. |
| `step.operationpath_resolves` | `semantic` | `error` | `operationPath` resolves against indexed source operations. |
| `step.operationpath_syntax` | `semantic` | `error` | `operationPath` uses valid `{sourceDescriptions.<name>.url}#/...` syntax. |
| `step.success_criteria_version_supported` | `semantic` | `error` | `xpath` and `jsonpath` criterion `version` fields match supported versions. |

## Protocol Plugin Rules (2 rules)

| Rule Code | Package | Phase | Default Severity | What It Validates |
|---|---|---|---|---|
| `step.wsdl_step` | `php-arazzo/arazzo-protocol-soap` | `semantic` | `error` | SOAP/WSDL step target, binding, and XPath payload fields. |
| `step.rpc_step` | `php-arazzo/arazzo-protocol-rpc` | `semantic` | `error` | Protobuf RPC service, method, and wire-profile step fields. |

## Policy and CLI Overrides

Every error and warning exposes `$code`, `$path`, `$message`, `$line`, and `$severity`. Configure overrides programmatically with `ValidatorPolicy` (see [Usage](./usage)) or via CLI flags (`--severity`, `--disable-rule`, `--enable-rule`, `--conformance`) in [`vendor/bin/arazzo validate`](https://php-arazzo.github.io/packages/cli/commands#validate).

---
Canonical page: https://php-arazzo.github.io/packages/document/validation-rules
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
