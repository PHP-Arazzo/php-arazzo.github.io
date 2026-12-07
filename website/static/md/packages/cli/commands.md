<!-- Canonical URL: https://php-arazzo.github.io/packages/cli/commands -->
<!-- Diátaxis mode: reference -->

# Commands Reference

This reference reflects the live `Alama\Arazzo\Cli\Console\Application` command definitions in `php-arazzo/arazzo-cli`.

## Global Options

| Option | Shortcut | Value | Description |
|---|---|---|---|
| `--working-dir` | `-d` | path | Set the working directory before executing the command. |
| `--help` | `-h` | flag | Show command help (or `list` help when you omit a command). |
| `--quiet` | `-q` | flag | Print errors only and suppress normal output. |
| `--silent` | — | flag | Suppress all output including errors. |
| `--verbose` | `-v\|vv\|vvv` | flag | Increase output verbosity (`-v` normal, `-vv` verbose, `-vvv` debug). |
| `--version` | `-V` | flag | Print the CLI application version. |
| `--ansi` / `--no-ansi` | — | flag | Force or disable ANSI color output. |
| `--no-interaction` | `-n` | flag | Disable interactive prompts. |

## Exit Codes

| Exit Code | Meaning |
|---|---|
| `0` | Command succeeded (`validate` passed with zero errors, or `run` succeeded). |
| `1` | Validation failed, workflow execution failed, or runtime error occurred. |
| `2` | Invalid CLI usage, missing required argument, or unreadable input file. |

## `validate`

Parse and validate an Arazzo 1.0–1.2 YAML or JSON document.

```bash
vendor/bin/arazzo validate <file> [options]
```

| Argument | Required | Description |
|---|---|---|
| `file` | Yes | Path to an Arazzo YAML or JSON document. |

| Option | Shortcut | Type | Default | Description |
|---|---|---|---|---|
| `--severity` | `-s` | `string[]` | `[]` | Override rule severity using `<code>:<error\|warning\|off>` (repeatable). |
| `--disable-rule` | — | `string[]` | `[]` | Disable one or more validation rules by code (repeatable). |
| `--enable-rule` | — | `string[]` | `[]` | Re-enable one or more validation rules by code (overrides config). |
| `--strict` | — | flag | `false` | Turn on strict validation mode. |
| `--no-strict` | — | flag | `false` | Turn off strict validation mode. |
| `--conformance` | — | flag | `false` | Enforce strict Arazzo spec conformance and reject beyond-spec extensions. |
| `--config` | `-c` | path | `null` | Path to a validator config file (`arazzo.validate.php` or `arazzo.json`). |
| `--resolve-sources` | — | flag | `false` | Fetch and validate reachability, parseability, and declared type of every source description. |

_Verified live terminal demo: Live execution of `arazzo validate` on AsyncAPI 1.1, hybrid v1.2.0, and invalid WSDL steps._
### Validator Config File (`arazzo.json`)

```json
{
  "strict": true,
  "conformance": false,
  "rules": {
    "step.http_missing_success_criteria": "warning",
    "doc.unknown_field": "off"
  }
}
```

## `run`

Execute a workflow or targeted step from an Arazzo document.

```bash
vendor/bin/arazzo run <file> [options]
```

| Argument | Required | Description |
|---|---|---|
| `file` | Yes | Path to an Arazzo YAML or JSON document. |

| Option | Shortcut | Type | Default | Description |
|---|---|---|---|---|
| `--workflow` | `-w` | `string` | first workflow | Target `workflowId` to execute. |
| `--step` | `-s` | `string` | `null` | Target `stepId` to execute (runs transitive dependencies by default). |
| `--no-deps` | — | flag | `false` | Execute only `--step` and skip upstream dependencies. |
| `--parallel` | — | flag | `false` | Execute independent steps in parallel. |
| `--input` | `-i` | `string` | `null` | Workflow inputs as inline JSON (`'{"id":1}'`) or `@file.json`. |
| `--rate-limit` | — | `float` | `null` | Outbound requests per second cap (for example, `10`). |
| `--rate-burst` | — | `int` | `1` | Outbound rate-limit burst capacity. |
| `--max-concurrency` | — | `int` | `4` | Maximum concurrent in-flight outbound requests. |
| `--rate-limit-scope` | — | `string` | `host` | Rate-limit scope (`host` or `run`). |
| `--rate-limit-fail-fast` | — | flag | `false` | Fail immediately with `transport.rate_limited` instead of waiting. |

## `list-workflows`

List every workflow and step declared in an Arazzo document.

```bash
vendor/bin/arazzo list-workflows <file>
```

| Argument | Required | Description |
|---|---|---|
| `file` | Yes | Path to an Arazzo YAML or JSON document. |

## `explain`

Print the topological dependency graph and execution order of a workflow.

```bash
vendor/bin/arazzo explain <file> [options]
```

| Argument | Required | Description |
|---|---|---|
| `file` | Yes | Path to an Arazzo YAML or JSON document. |

| Option | Shortcut | Type | Default | Description |
|---|---|---|---|---|
| `--workflow` | `-w` | `string` | first workflow | Target `workflowId` to explain. |

## `render`

Render an Arazzo document as Markdown documentation or a Mermaid flowchart.

```bash
vendor/bin/arazzo render <file> [options]
```

| Argument | Required | Description |
|---|---|---|
| `file` | Yes | Path to an Arazzo YAML or JSON document. |

| Option | Shortcut | Type | Default | Description |
|---|---|---|---|---|
| `--format` | `-f` | `string` | `markdown` | Output format: `markdown` or `mermaid`. |
| `--workflow` | `-w` | `string` | `null` | Restrict Mermaid output to one `workflowId`. |
| `--output` | `-o` | path | stdout | Write rendered output to a file path. |

_Verified live terminal demo: Live CLI demo rendering a Mermaid flowchart from petstore-workflow.arazzo.yaml._
_Verified live terminal demo: Live CLI demo rendering Markdown workflow documentation from petstore-workflow.arazzo.yaml._

---
Canonical page: https://php-arazzo.github.io/packages/cli/commands
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
