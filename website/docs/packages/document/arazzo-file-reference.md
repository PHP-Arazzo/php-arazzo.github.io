---
title: Arazzo file reference
sidebar_label: Arazzo file reference
---

A php-arazzo `document` parses an Arazzo 1.0/1.1 file into this structure:

### Top level

| Field | Type | Required | Description |
|---|---|---|---|
| `aazzoVersion` | string | Yes | Arazzo version (`1.0.0` or `1.1.0`) |
| `info` | object | Yes | Workflow metadata (title, version, description) |
| `workflows` | object[] | Yes | One or more workflows |
| `security` | object[] | No | Default security schemes |
| `tags` | object[] | No | Tags for grouping workflows |

### Workflow

| Field | Type | Required | Description |
|---|---|---|---|
| `workflowId` | string | Yes | Unique workflow identifier |
| `steps` | object[] | Yes | Sequence of steps |
| `inputs` | object[] | No | Workflow-level inputs |
| `outputs` | object[] | No | Workflow-level outputs |

### Step

| Field | Type | Required | Description |
|---|---|---|---|
| `stepId` | string | Yes | Unique step identifier |
| `operationId` | string | No | OpenAPI operation to call |
| `requestBody` | object | No | Request body definition |
| `onSuccess` | object[] | No | Steps to run on success |
| `onFailure` | object[] | No | Steps to run on failure |

See the [Arazzo specification](https://spec.arazzo.org/) for full details.
