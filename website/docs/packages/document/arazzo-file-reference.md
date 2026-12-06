---
title: Arazzo File Reference
description: Structure of an Arazzo 1.0, 1.1, and 1.2 document supported by php-arazzo
---

# Arazzo File Reference

`php-arazzo/arazzo-document` supports Arazzo Specification versions **1.0.x**, **1.1.x**, and **1.2.x**. For the authoritative standard, see the [OpenAPI Initiative Arazzo Specification](https://spec.openapis.org/arazzo/latest.html).

## Top-Level Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `arazzo` | `string` | Yes | Arazzo specification version (`1.0.0`, `1.1.0`, `1.2.0`). |
| `info` | `Info` | Yes | Metadata object with required `title` and `version`, plus optional `summary` and `description`. |
| `sourceDescriptions` | `SourceDescription[]` | Yes | Non-empty list of source specs (`name`, `url`, optional `type`: `openapi`, `arazzo`, `asyncapi`, `wsdl`, `protobuf`, `graphql`). |
| `workflows` | `Workflow[]` | Yes | Non-empty list of workflow definitions. |
| `components` | `Components` | No | Reusable `inputs`, `parameters`, `successActions`, and `failureActions`. |
| `$self` | `string` (URI) | No | Document identity URI (Arazzo `1.1.0+`) used to resolve relative references. |

## Live Execution Output

![Live execution of loading and validating Arazzo 1.0.0, 1.1.0, and 1.2.0 workflow fixtures](/img/demos/document-arazzo-versions.gif)

## `Workflow` Object

| Field | Type | Required | Description |
|---|---|---|---|
| `workflowId` | `string` | Yes | Unique identifier matching `[A-Za-z0-9_\-]+`. |
| `summary` / `description` | `string` | No | Human-readable documentation. |
| `inputs` | JSON Schema `object` | No | JSON Schema describing the workflow's expected runtime inputs (`$inputs.*`). |
| `dependsOn` | `string[]` | No | List of `workflowId`s that must execute before this workflow. |
| `steps` | `Step[]` | Yes | Ordered list of steps (at least one). |
| `successActions` / `failureActions` | `Action[]` | No | Default actions applied to steps unless overridden. |
| `outputs` | `map<string, expression>` | No | Named outputs mapped to runtime expressions (e.g. `$steps.fetchUser.outputs.email`). |
| `parameters` | `Parameter[]` | No | Parameters inherited by all steps in the workflow. |

## `Step` Object

| Field | Type | Required | Description |
|---|---|---|---|
| `stepId` | `string` | Yes | Unique identifier within the workflow (`[A-Za-z0-9_\-]+`). |
| `description` | `string` | No | Human-readable summary of the step. |
| `operationId` / `operationPath` / `workflowId` | `string` | One required | Target operation (scoped as `<source>.<operationId>` when multiple sources exist), JSON Pointer operation path, or sub-workflow ID. |
| `parameters` | `Parameter[]` | No | Inputs mapped by `name`, `in` (`path`, `query`, `header`, `cookie`), and `value`. |
| `requestBody` | `RequestBody` | No | `contentType`, `payload`, and optional `replacements` (`target`, `value`). |
| `dependsOn` | `string[]` | No | Explicit upstream `stepId` dependencies. |
| `successCriteria` | `Criterion[]` | No | Conditions (`condition`, optional `context`, `type`: `simple`, `regex`, `jsonpath`, `xpath`). |
| `onSuccess` / `onFailure` | `Action[]` | No | Control-flow actions (`name`, `type`: `end` \| `goto` \| `retry`, plus `stepId`, `workflowId`, `retryAfter`, `retryLimit`, `criteria`). |
| `outputs` | `map<string, expression>` | No | Outputs extracted from the response (exposed as `$steps.<stepId>.outputs.<name>`). |
| `timeout` | `number` | No | Per-step timeout (Arazzo `1.1.0+`). |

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
