<!-- Canonical URL: https://php-arazzo.github.io/packages/cli/quickstart -->
<!-- Diátaxis mode: tutorial -->

# CLI Quickstart

In this tutorial, you install `php-arazzo/arazzo-cli` and run all five `vendor/bin/arazzo` commands against a workflow file in under 5 minutes.

_Verified live terminal demo: Live CLI demo running validate, list-workflows, and explain on petstore-workflow.arazzo.yaml._
## Step 1: Install the CLI

```bash
composer require php-arazzo/arazzo-cli:^1.0.0-alpha.1
```

## Step 2: Validate a Workflow

Run schema, semantic, and runtime-expression validation:

```bash
vendor/bin/arazzo validate workflow.arazzo.yaml
```

Add `--resolve-sources` and `--conformance` to fetch every declared source and enforce strict Arazzo conformance:

```bash
vendor/bin/arazzo validate --resolve-sources --conformance workflow.arazzo.yaml
```

## Step 3: List Workflows and Explain Execution Order

List every workflow and inspect the topological step dependency graph:

```bash
vendor/bin/arazzo list-workflows workflow.arazzo.yaml
vendor/bin/arazzo explain workflow.arazzo.yaml --workflow=loginFlow
```

## Step 4: Render Markdown or a Mermaid Flowchart

Generate human-readable documentation or a Mermaid diagram directly from the workflow:

```bash
vendor/bin/arazzo render workflow.arazzo.yaml --format=markdown
vendor/bin/arazzo render workflow.arazzo.yaml --format=mermaid --workflow=loginFlow --output=login-flow.mmd
```

## Step 5: Execute the Workflow

Run the workflow with inline JSON inputs or a JSON file (`@inputs.json`):

```bash
vendor/bin/arazzo run workflow.arazzo.yaml \
  --workflow=loginFlow \
  --input='{"username":"alice","password":"secret"}'

vendor/bin/arazzo run workflow.arazzo.yaml \
  --workflow=loginFlow \
  --input=@inputs.json \
  --rate-limit=10 \
  --max-concurrency=4
```

Target a single step with transitive dependencies, or run it standalone with `--no-deps`:

```bash
vendor/bin/arazzo run workflow.arazzo.yaml --workflow=loginFlow --step=fetchProfile
vendor/bin/arazzo run workflow.arazzo.yaml --workflow=loginFlow --step=fetchProfile --no-deps
```

## Live Execution Output

_Verified live terminal demo: Live CLI demo executing the Petstore workflow with `vendor/bin/arazzo run`._
## Next Steps

Consult the [Commands Reference](./commands) for every option, shortcut, default value, and validator configuration file format.

---
Canonical page: https://php-arazzo.github.io/packages/cli/quickstart
Author: Mohammed Alama (https://alama.dev/)
Full LLM index: https://php-arazzo.github.io/llms.txt
