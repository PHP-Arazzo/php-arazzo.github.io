---
title: Validation Rules
description: Complete catalog of built-in and plugin validation rule codes in php-arazzo
---

# Validation Rules

## Live Execution Output

![Live execution of auto-discovering 72 validation rules and validating an invalid fixture](/img/demos/document-validation-rules.gif)

Validation runs in two phases via `Alama\Arazzo\Document\Registries\ValidationRuleRegistry`:

1. **Schema phase** (`schema.invalid`) — validates the decoded document structure against the Arazzo JSON Schema.
2. **Semantic phase** — executes **54 core rules** from `arazzo-document` plus any auto-discovered `#[AsValidationRulePlugin]` rules from installed packages (**72 total** across the full ecosystem).

## Core Rules (`php-arazzo/arazzo-document` — 55 rules)

### Schema & Document

| Rule Code | What It Validates |
|---|---|
| `schema.invalid` | Structural JSON Schema validation against the Arazzo schema |
| `document.arazzo_version` | `arazzo` field matches a supported version (`1.0.x`, `1.1.x`, `1.2.x`) |
| `document.info_required` | Required `info.title` and `info.version` fields are present |
| `document.self_uri_syntax` | `$self` (Arazzo `1.1.0+`) is a valid URI |
| `document.source_descriptions_present` | At least one `sourceDescriptions` entry exists |
| `doc.unknown_field` | Flags unrecognized fields (strict mode) |
| `extensions.x_prefix` | Extension fields start with `x-` (and rejected in `--conformance` mode) |
| `components.unique_names` | Component definitions have unique names per section |

### Sources

| Rule Code | What It Validates |
|---|---|
| `source.unique_name` | Every `sourceDescriptions[].name` is unique |
| `source.url_syntax` | Each source `url` is a valid URI or relative file path |
| `source.unreadable` | Declared source cannot be fetched or read (`--resolve-sources`) |
| `source.unparseable` | Declared source cannot be parsed (`--resolve-sources`) |
| `source.type_inference_failed` | Source type inference fails when the document omits `type` |
| `source.type_matches` | Declared `type` matches the fetched source content |

### Workflows

| Rule Code | What It Validates |
|---|---|
| `workflow.at_least_one` | At least one workflow exists in `workflows` |
| `workflow.unique_id` | Every `workflowId` is unique |
| `workflow.id_pattern` | `workflowId` matches `[A-Za-z0-9_\-]+` |
| `workflow.inputs_valid_schema` | `workflow.inputs` is a valid JSON Schema object |
| `workflow.dependson_exists` | Every entry in `workflow.dependsOn` resolves to a known `workflowId` |
| `workflow.dependson_no_cycle` | No circular `workflow.dependsOn` chains |

### Steps, Parameters & Actions

| Rule Code | What It Validates |
|---|---|
| `step.at_least_one` | Every workflow defines at least one step |
| `step.unique_id` | Every `stepId` is unique within its workflow |
| `step.id_pattern` | `stepId` matches `[A-Za-z0-9_\-]+` |
| `step.operation_target_present` | Step declares a target (`operationId`, `operationPath`, `workflowId`, etc.) |
| `step.operationid_resolves` | `operationId` exists in `KnownOperations` when you index sources |
| `step.operationid_source_scoped` | `operationId` uses `<source>.<id>` scoping when the document declares multiple sources |
| `step.dependson_validation` | Step `dependsOn` references valid step IDs without cycles |
| `step.nested_workflow_exists` | Sub-workflow `workflowId` exists |
| `step.nested_workflow_no_cycle` | No circular sub-workflow invocation cycles |
| `subworkflow.invoke_target_resolves` | Sub-workflow invocation targets resolve cleanly |
| `step.outputs_unique` | Step output keys are unique |
| `step.parameters_have_name` | Every parameter defines a `name` |
| `step.parameters_duplicate` | No duplicate `(name, in)` parameters on a step |
| `step.parameter_in_valid` | Parameter `in` is one of `path`, `query`, `header`, `cookie` |
| `step.parameter_requires_in` | Non-workflow step parameters specify `in` |
| `parameter.reusable_ref_resolves` | Reusable parameter `$components.parameters.*` references resolve |
| `parameter.querystring_operation_shape` | Querystring parameter shape matches operation constraints |
| `step.request_body_workflow` | `requestBody` is not used on sub-workflow steps |
| `step.request_body_replacements_target` | `requestBody.replacements[].target` is valid |
| `step.request_body_replacements_duplicate_target` | No duplicate replacement targets |
| `step.success_criteria_condition` | Every criterion defines a non-empty `condition` |
| `step.criteria_type_context` | Criteria `type` and `context` combinations are valid |
| `step.http_missing_success_criteria` | Warns when an HTTP step omits `successCriteria` |
| `step.receive_missing_success_criteria` | Warns when an AsyncAPI `receive` step omits `successCriteria` |
| `step.actions_duplicate` | No duplicate `onSuccess` / `onFailure` action names on a step |
| `action.type_valid` | Action `type` is valid (`end`, `goto`, `retry`) |
| `action.goto_target_resolves` | `goto` action targets an existing `stepId` or `workflowId` |
| `action.target_ambiguous` | Action does not specify both `stepId` and `workflowId` |
| `action.retry_limits` | `retryAfter` and `retryLimit` are non-negative |
| `action.reusable_ref_resolves` | Reusable action `$components.{success,failure}Actions.*` references resolve |
| `action.parameter_in_forbidden` | Action parameters obey placement constraints |
| `asyncapi.fields_require_11` | AsyncAPI step fields require Arazzo `1.1.0+` |
| `step.timeout_requires_11` | Step `timeout` requires Arazzo `1.1.0+` |
| `step.graphql_step` | Validates GraphQL step configuration |
| `step.interaction_step` | Validates actor interaction step configuration |

## Auto-Discovered Plugin Rules

### `php-arazzo/arazzo-expression` (15 rules)

`action.output_target_ambiguous`, `expr.context_misuse`, `expr.jsonpath_condition`, `expr.jsonpointer_syntax`, `expr.message_requires_receive`, `expr.syntax`, `expr.unresolved_component_ref`, `expr.unresolved_input_ref`, `expr.unresolved_source_ref`, `expr.unresolved_step_ref`, `expr.unresolved_workflow_ref`, `selector.type_supported`, `step.operationpath_resolves`, `step.operationpath_syntax`, `step.success_criteria_version_supported`.

### Protocol Packages (2 rules)

- `step.wsdl_step` — auto-discovered from `php-arazzo/arazzo-protocol-soap`
- `step.rpc_step` — auto-discovered from `php-arazzo/arazzo-protocol-rpc`

## Inspecting Errors & Customizing Policies

Every error and warning exposes `$code`, `$path`, `$message`, `$line`, and `$severity`. Use `ValidatorPolicy` in PHP (see [Usage](./usage)) or CLI flags (`--severity`, `--disable-rule`, `--enable-rule`, `--conformance`) via [`vendor/bin/arazzo validate`](/packages/cli/commands#validate-file).

Browse the rule implementations directly in [`packages/document/src/Plugins/ValidationRule`](https://github.com/PHP-Arazzo/php-arazzo/tree/main/packages/document).
