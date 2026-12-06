---
title: Architecture overview
sidebar_label: Overview
---

php-arazzo is a set of PHP packages for working with [Arazzo](https://spec.arazzo.org/) workflow descriptions.

## How packages fit together

```mermaid
flowchart LR
    subgraph T1["Tier 1: Products"]
        document[document<br/>Arazzo parser & linter]
        expression[expression<br/>Runtime expressions]
        core[core<br/>Full engine + facade]
        cli[cli<br/>PHAR tool]
    end
    subgraph T2["Tier 2: Extensions"]
        http[protocol-http<br/>HTTP transport]
        rpc[protocol-rpc<br/>RPC transport]
        soap[protocol-soap<br/>SOAP transport]
    end
    subgraph T3["Tier 3: Plugin authors"]
        contracts[contracts<br/>Plugin SPIs]
    end
    subgraph T4["Tier 4: Internal"]
        engine[engine<br/>Step state machine]
        evaluation[evaluation<br/>Criteria evaluation]
        sources[sources<br/>Fetch & normalize specs]
        runner[runner<br/>Execute workflows]
    end

    document -->|parses| runner
    expression -->|evaluates| runner
    sources -->|feeds| runner
    runner -->|needs| http
    runner -->|needs| rpc
    runner -->|needs| soap
    contracts -->|plugins| engine
    engine -->|powers| runner
    evaluation -->|criteria| engine
```

| Package | What it does |
|---|---|
| `document` | Parses + validates Arazzo 1.0/1.1 files (~75 validation rules) |
| `expression` | Evaluates runtime expressions (`$response.body#/…`, JSON Pointer, JSONPath, XPath) |
| `sources` | Fetches and normalizes OpenAPI, AsyncAPI and WSDL specs |
| `runner` | Executes workflows step by step (needs a protocol package) |
| `protocol-*` | HTTP / RPC / SOAP transport |

### Two entry points

- **Validate only:** install `document` — lint Arazzo files in CI without Guzzle or OTel.
- **Run workflows:** install `runner` + a protocol package (e.g. `protocol-http`).

All packages are versioned together at `1.0.0-alpha.1` and installed via Composer `path` repositories. Nothing is on Packagist yet — see [versioning](./versioning).
