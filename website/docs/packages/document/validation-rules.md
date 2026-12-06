---
title: Validation rules
sidebar_label: Validation rules
---

php-arazzo applies about 75 validation rules when parsing an Arazzo document. Rules are grouped by severity:

| Severity | Meaning |
|---|---|
| `error` | Document is invalid; parsing fails |
| `warning` | Document parses but may not behave as intended |
| `info` | Informational hint |

### Common rules

| Rule ID | Severity | Description |
|---|---|---|
| `arazzo-version-supported` | error | `aazzoVersion` must be `1.0.0` or `1.1.0` |
| `workflow-id-unique` | error | Each `workflowId` must be unique within the document |
| `step-id-unique` | error | Each `stepId` must be unique within a workflow |
| `operation-id-exists` | warning | Referenced `operationId` should exist in the OpenAPI source |
| `circular-dependency` | error | Steps must not form dependency cycles |

View the full rule set in the [`document`](https://github.com/PHP-Arazzo/arazzo-document) package source.
