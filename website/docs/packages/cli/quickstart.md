---
title: Quickstart
description: Validate, list, explain, render, and execute an Arazzo workflow with vendor/bin/arazzo
---

# CLI Quickstart

This walkthrough uses `vendor/bin/arazzo` to validate, inspect, visualize, and execute an Arazzo workflow file.

![Live CLI demo running validate, list-workflows, and explain on petstore-workflow.arazzo.yaml](/img/demos/cli-workflow.gif)

## 1. Validate a Workflow

Validate syntax, schema, referential integrity, and runtime expressions:

```bash
vendor/bin/arazzo validate workflow.arazzo.yaml
```

To also fetch and validate every declared `sourceDescriptions` entry (reachability, parseability, and declared type) and enforce strict spec conformance:

```bash
vendor/bin/arazzo validate --resolve-sources --conformance workflow.arazzo.yaml
```

## 2. List Workflows and Steps

Inspect all workflows and their steps without executing anything:

```bash
vendor/bin/arazzo list-workflows workflow.arazzo.yaml
```

## 3. Explain Execution Order

Dump the topological execution order and effective step dependencies (catches cycles before running):

```bash
vendor/bin/arazzo explain workflow.arazzo.yaml --workflow=loginFlow
```

## 4. Render Documentation or a Mermaid Flowchart

Generate Markdown documentation or a Mermaid diagram directly from the Arazzo file:

```bash
# Markdown summary to stdout
vendor/bin/arazzo render workflow.arazzo.yaml --format=markdown

# Mermaid flowchart for a single workflow written to a file
vendor/bin/arazzo render workflow.arazzo.yaml --format=mermaid --workflow=loginFlow --output=login-flow.mmd
```

## 5. Run a Workflow

Execute the workflow with inline JSON inputs or a JSON file (`@inputs.json`):

```bash
# Inline JSON inputs
vendor/bin/arazzo run workflow.arazzo.yaml \
  --workflow=loginFlow \
  --input='{"username":"alice","password":"secret"}'

# Inputs loaded from a file, with outbound rate limiting
vendor/bin/arazzo run workflow.arazzo.yaml \
  --workflow=loginFlow \
  --input=@inputs.json \
  --rate-limit=10 \
  --max-concurrency=4
```

You can also target a single step (running its transitive dependencies automatically, or skipping them with `--no-deps`):

```bash
vendor/bin/arazzo run workflow.arazzo.yaml --workflow=loginFlow --step=fetchProfile
vendor/bin/arazzo run workflow.arazzo.yaml --workflow=loginFlow --step=fetchProfile --no-deps
```

## Live Execution Output

![Live CLI demo executing the Petstore workflow with `vendor/bin/arazzo run`](/img/demos/cli-run.gif)

## Next Steps

See the full [Commands Reference](./commands) for every command flag, exit code, and validator configuration file format.
