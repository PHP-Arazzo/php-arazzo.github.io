---
title: Commands Reference
description: Complete reference for every vendor/bin/arazzo command, flag, exit code, and config file
---

# CLI Commands Reference

The `vendor/bin/arazzo` console application (`Alama\Arazzo\Cli\Console\Application`) registers five Arazzo commands plus Symfony Console's built-in `help`, `list`, and `completion` commands.

```mermaid
flowchart LR
    File["workflow.arazzo.yaml"] --> Validate["validate"]
    File --> List["list-workflows"]
    File --> Explain["explain"]
    File --> Render["render"]
    File --> Run["run"]
    Run --> Plugins["Arazzo::make() Plugins<br/>HTTP, AsyncAPI, SOAP, RPC"]
```

---

## `validate <file>`

Parse and validate an Arazzo YAML or JSON document.

```bash
vendor/bin/arazzo validate [options] [--] <file>
```

| Option | Description |
|---|---|
| `-s, --severity=SPEC` | Override a rule's severity using `<code>:<warn\|warning\|error\|err>`. Repeatable. |
| `--disable-rule=CODE` | Disable one or more validation rules by code. Repeatable. |
| `--enable-rule=CODE` | Re-enable one or more validation rules (overrides config file). Repeatable. |
| `--strict` | Enable strict validation mode. |
| `--no-strict` | Disable strict validation mode. |
| `--conformance` | Enforce strict Arazzo specification conformance (rejects beyond-spec extensions). |
| `-c, --config=PATH` | Path to a validator config file (`arazzo.validate.php` or `arazzo.json`). Auto-discovered in the document's directory if omitted. |
| `--resolve-sources` | Fetch and validate reachability, parseability, and declared type of all `sourceDescriptions`. Without this flag, the validator inspects only offline `file://` sources for known operations. |

### Exit Codes

| Code | Meaning |
|---|---|
| `0` | Document is valid. |
| `1` | Parse error, config error, or one or more validation errors. |
| `2` | Invalid `--severity` option format. |

## Live Execution Output

![Live execution of `arazzo validate` on AsyncAPI 1.1, hybrid v1.2.0, and invalid WSDL steps](/img/demos/cli-validate-errors-and-protocols.gif)

### Validator Configuration Files

Place an `arazzo.validate.php` or `arazzo.json` file alongside your workflow (or pass `-c, --config=PATH`):

```json
{
  "strict": true,
  "conformance": false,
  "disabled": [
    "step.http_missing_success_criteria"
  ],
  "severities": {
    "doc.unknown_field": "warning"
  }
}
```

---

## `run <file>`

Execute a workflow (or a single step) from an Arazzo document using `Arazzo::make()->runner()`.

```bash
vendor/bin/arazzo run [options] [--] <file>
```

| Option | Default | Description |
|---|---|---|
| `-w, --workflow=ID` | First workflow | `workflowId` to execute. |
| `-s, --step=ID` | — | Target `stepId` to execute (along with its transitive dependencies). |
| `--no-deps` | `false` | Execute only `--step`, skipping upstream dependencies (requires `--step`). |
| `--parallel` | `false` | Execute independent steps in parallel. |
| `-i, --input=JSON` | `{}` | Workflow inputs as inline JSON (`'{"id":1}'`) or a file path prefixed with `@` (`@inputs.json`). |
| `--rate-limit=RPS` | Unlimited | Outbound requests-per-second limit (e.g. `--rate-limit=10`). |
| `--rate-burst=N` | `1` | Outbound rate-limit burst capacity. |
| `--max-concurrency=N` | `4` | Maximum concurrent in-flight outbound requests. |
| `--rate-limit-scope=SCOPE` | `host` | Rate-limit scope: `host` or `run`. |
| `--rate-limit-fail-fast` | `false` | Fail fast with `transport.rate_limited` instead of waiting when rate limited. |

### Exit Codes

| Code | Meaning |
|---|---|
| `0` | Workflow execution succeeded (`$result->isSucceeded()`). |
| `1` | Parse error, preflight failure, invalid input JSON, or workflow execution failure. |

---

## `list-workflows <file>`

List every workflow defined in an Arazzo document along with its summary, step count, and step targets.

```bash
vendor/bin/arazzo list-workflows <file>
```

*(Named `list-workflows` to avoid colliding with Symfony Console's built-in `list` command.)*

- **Exit codes:** `0` on success, `1` if the file cannot be loaded or parsed.

---

## `explain <file>`

Print the topological execution order and effective dependencies of a workflow without executing any network requests.

```bash
vendor/bin/arazzo explain [options] [--] <file>
```

| Option | Default | Description |
|---|---|---|
| `-w, --workflow=ID` | First workflow | `workflowId` to explain. |

- **Exit codes:** `0` on success, `1` if the CLI cannot load the file, cannot find the workflow, or detects a dependency cycle.

---

## `render <file>`

Render an Arazzo document as Markdown documentation or a Mermaid flowchart.

```bash
vendor/bin/arazzo render [options] [--] <file>
```

| Option | Default | Description |
|---|---|---|
| `-f, --format=FORMAT` | `markdown` | Output format: `markdown` (`md`) or `mermaid` (`mmd`). |
| `-w, --workflow=ID` | All workflows | Restrict Mermaid output to one `workflowId`. |
| `-o, --output=PATH` | stdout | Write rendered output to a file instead of stdout. |

- **Exit codes:** `0` on success, `1` on load failure or unknown format.

![Live CLI demo rendering a Mermaid flowchart from petstore-workflow.arazzo.yaml](/img/demos/cli-render-mermaid.gif)

![Live CLI demo rendering Markdown workflow documentation from petstore-workflow.arazzo.yaml](/img/demos/cli-render-markdown.gif)

---

## Programmatic Usage

You can embed the CLI application with a custom `ArazzoFactory` (for example, custom HTTP transport, policies, or observability):

```php
<?php

declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Alama\Arazzo\Arazzo;
use Alama\Arazzo\Cli\Console\Application;

try {
    $factory = Arazzo::make();
    $app = new Application($factory);
    $app->run();
} catch (\Throwable $e) {
    fwrite(STDERR, 'CLI Error: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
```
