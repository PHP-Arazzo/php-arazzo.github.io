<!-- Canonical URL: https://php-arazzo.github.io/packages/document/arazzo-file-reference -->
<!-- Diátaxis mode: reference -->

# Arazzo File Reference

`php-arazzo/arazzo-document` supports Arazzo Specification versions **1.0.x**, **1.1.x**, and **1.2.x**. For the normative standard, read the [OpenAPI Initiative Arazzo Specification](https://spec.openapis.org/arazzo/latest.html).

## Top-Level Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `arazzo` | `string` | Yes | Arazzo specification version (`1.0.0`, `1.1.0`, `1.2.0`). |
| `info` | `Info` | Yes | Metadata with required `title` and `version`, plus optional `summary` and `description`. |
| `sourceDescriptions` | `SourceDescription[]` | Yes | Non-empty list of source specs (`name`, `url`, optional `type`: `openapi`, `arazzo`, `asyncapi`, `wsdl`, `protobuf`, `graphql`). |
| `workflows` | `Workflow[]` | Yes | Non-empty list of workflow definitions. |
| `components` | `Components` | No | Reusable `inputs`, `parameters`, `successActions`, and `failureActions`. |
| `$self` | `string` (URI) | No | Document identity URI (Arazzo `1.1.0+`) for resolving relative references. |

## Live Execution Output

_Verified live terminal demo: Live execution of loading and validating Arazzo 1.0.0, 1.1.0, and 1.2.0 workflow fixtures._
## `Workflow` Object

| Field | Type | Required | Description |
|---|---|---|---|
| `workflowId` | `string` | Yes | Unique identifier matching `[A-Za-z0-9_\-]+`. |
| `summary` / `description` | `string` | No | Human-readable summary or long description. |
| `inputs` | JSON Schema `object` | No | JSON Schema describing expected runtime inputs (`$inputs.*`). |
| `dependsOn` | `string[]` | No | List of `workflowId` values that execute before this workflow. |
| `steps` | `Step[]` | Yes | Ordered list of steps (at least one). |
| `successActions` / `failureActions` | `Action[]` | No | Default actions applied to steps unless a step overrides them. |
| `outputs` | `map<string, expression>` | No | Named outputs mapped to runtime expressions (for example, `$steps.fetchUser.outputs.email`). |
| `parameters` | `Parameter[]` | No | Parameters inherited by every step in the workflow. |

## `Step` Object

| Field | Type | Required | Description |
|---|---|---|---|
| `stepId` | `string` | Yes | Unique identifier within the workflow (`[A-Za-z0-9_\-]+`). |
| `description` | `string` | No | Human-readable summary of the step. |
| `operationId` / `operationPath` / `workflowId` | `string` | One required | Target operation (`<source>.<operationId>` for multi-source docs), JSON Pointer path, or sub-workflow ID. |
| `parameters` | `Parameter[]` | No | Inputs mapped by `name`, `in` (`path`, `query`, `header`, `cookie`), and `value`. |
| `requestBody` | `RequestBody` | No | `contentType`, `payload`, and optional `replacements` (`target`, `value`). |
| `dependsOn` | `string[]` | No | Explicit upstream `stepId` dependencies. |
| `successCriteria` | `Criterion[]` | No | Conditions (`condition`, optional `context`, `type`: `simple`, `regex`, `jsonpath`, `xpath`). |
| `onSuccess` / `onFailure` | `Action[]` | No | Control-flow actions (`name`, `type`: `end` \| `goto` \| `retry`, `stepId`, `workflowId`, `retryAfter`, `retryLimit`, `criteria`). |
| `outputs` | `map<string, expression>` | No | Outputs extracted from the response (exposed as `$steps.<stepId>.outputs.<name>`). |
| `timeout` | `number` | No | Per-step timeout in seconds (Arazzo `1.1.0+`). |

## Policy Defaults Reference

### `Document::DecodePolicy`

Class: `Alama\Arazzo\Document\Parser\DecodePolicy`.

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$maxBytes` | `int` | `5242880` (5 MiB) | `withMaxBytes(int $maxBytes)` |
| `$maxDepth` | `int` | `64` | `withMaxDepth(int $maxDepth)` |
| `$maxNodes` | `int` | `100000` | `withMaxNodes(int $maxNodes)` |
| `$yaml` | `YamlPolicy` | `new YamlPolicy()` | `withYamlPolicy(YamlPolicy $yaml)` |

### `Document::YamlPolicy`

Class: `Alama\Arazzo\Document\Parser\YamlPolicy`.

| Parameter | Type | Default | Builder Method |
|---|---|---|---|
| `$maxAliases` | `int` | `100` | `withMaxAliases(int $maxAliases)` |
| `$allowCustomTags` | `bool` | `false` | `withAllowCustomTags(bool $allowCustomTags)` |
| `$allowObjectDeserialization` | `bool` | `false` | `withAllowObjectDeserialization(bool $allowObjectDeserialization)` |

### `Contracts::ValidatorPolicy`

Class: `Alama\Arazzo\Contracts\Validation\ValidatorPolicy`.

| Option | Type | Default | Builder Method |
|---|---|---|---|
| `strict` | `bool` | `true` | `withStrict(bool $strict)` |
| `conformance` | `bool` | `false` | `withConformance(bool $conformance)` |
| Per-rule severity | `Severity` | Rule default | `withSeverity(string $code, Severity $severity)` |
| Disabled rules | `string[]` | `[]` | `withDisabled(string $code)` |

## Minimal Valid Document

```yaml
arazzo: 1.0.0
info:
  title: Petstore Order Flow
  version: 1.0.0
sourceDescriptions:
  - name: petstore
    url: https://petstore.example.com/openapi.yaml
    type: openapi
workflows:
  - workflowId: place-order
    inputs:
      type: object
      required: [petId]
      properties:
        petId:
          type: integer
    steps:
      - stepId: getPet
        operationId: petstore.getPetById
        parameters:
          - name: petId
            in: path
            value: $inputs.petId
        successCriteria:
          - condition: $statusCode == 200
        outputs:
          petStatus: $response.body#/status
    outputs:
      status: $steps.getPet.outputs.petStatus
```

---
Canonical page: https://php-arazzo.github.io/packages/document/arazzo-file-reference
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
