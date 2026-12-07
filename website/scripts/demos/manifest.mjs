/**
 * Declarative catalog of 24 live-execution demo GIFs for php-arazzo docs.
 *
 * Every single demo executes REAL PHP 8.4 / CLI code against the php-arazzo
 * repository so the output shown in every GIF is a verified live artifact.
 */

export const DEMOS = [
  // =========================================================================
  // 1. OVERVIEW / CORE COMPOSITION (1)
  // =========================================================================
  {
    id: 'overview-arazzo-core',
    title: 'php-arazzo/arazzo-core — Arazzo::make() & auto-discovered plugins',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/core-discovery.php',
        codePreview: [
          '$arazzo = Arazzo::make(); // auto-discovers #[AsProtocolPlugin]',
          '$doc    = $arazzo->document()->load("petstore-workflow.arazzo.yaml");',
          '$ops    = $arazzo->sources()->knownOperations($doc);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Attributes\\AsProtocolPlugin;
use Alama\\Arazzo\\Contracts\\Discovery\\PluginDiscovery;

$plugins = PluginDiscovery::instantiate(AsProtocolPlugin::class);
$arazzo = Arazzo::make();
$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$known = $arazzo->sources()->knownOperations($doc, ${JSON.stringify(repo)});
$valid = $arazzo->document()->validate($doc, $known);

echo "Discovered #[AsProtocolPlugin] extensions: " . count($plugins) . "\\n";
foreach ($plugins as $plugin) {
    echo "  ✔ " . basename(str_replace('\\\\', '/', $plugin::class)) . "\\n";
}
echo "Loaded:    {$doc->info->title} (Arazzo {$doc->arazzo})\\n";
echo "Preflight: " . ($valid->isValid() ? "✔ valid (0 errors)" : "✖ invalid") . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 2. ARAZZO-DOCUMENT (6)
  // =========================================================================
  {
    id: 'document-validate',
    title: 'php-arazzo/arazzo-document — load & validate with KnownOperations',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/validate-workflow.php',
        codePreview: [
          '$doc    = Document::make()->load("petstore-workflow.arazzo.yaml");',
          '$known  = Sources::make()->knownOperations($doc);',
          '$result = Document::make()->validate($doc, $known);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Sources\\Sources;

$facade = Document::make();
$doc = $facade->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$known = Sources::make()->knownOperations($doc, ${JSON.stringify(repo)});
$result = $facade->validate($doc, $known);

echo "Title:      {$doc->info->title}\\n";
echo "Spec:       Arazzo {$doc->arazzo}\\n";
echo "Workflows:  " . count($doc->workflows) . "\\n";
echo "Operations: " . count(current($known->toArray()) ?: []) . " indexed from OpenAPI source\\n";
echo "Valid:      " . ($result->isValid() ? "✔ true (0 errors, " . count($result->warnings) . " warnings)" : "✖ false") . "\\n";
`,
        holdMs: 2400,
      },
    ],
  },
  {
    id: 'document-decode-policy',
    title: 'php-arazzo/arazzo-document — DecodePolicy & YamlPolicy hardening',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/decode-policy.php',
        codePreview: [
          '$policy = DecodePolicy::default()->withMaxBytes(128)->withMaxDepth(8);',
          '$facade = Document::make()->withDecodePolicy($policy);',
          '$facade->load("petstore-workflow.arazzo.yaml"); // throws MaxBytesExceededException',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Document\\Parser\\DecodePolicy;
use Alama\\Arazzo\\Document\\Parser\\Exceptions\\LoaderException;
use Alama\\Arazzo\\Document\\Parser\\YamlPolicy;

$defaults = DecodePolicy::default();
echo "Defaults:  maxBytes={$defaults->maxBytes}, maxDepth={$defaults->maxDepth}, maxNodes={$defaults->maxNodes}, maxAliases={$defaults->yaml->maxAliases}\\n";

$strict = DecodePolicy::default()
    ->withMaxBytes(128)
    ->withMaxDepth(8)
    ->withYamlPolicy(YamlPolicy::default()->withMaxAliases(10));

try {
    Document::make()->withDecodePolicy($strict)->load('petstore-workflow.arazzo.yaml');
} catch (LoaderException $e) {
    $cause = $e->getPrevious();
    echo "✖ Blocked: " . ($cause ? basename(str_replace('\\\\', '/', $cause::class)) : 'LoaderException') . "\\n";
    echo "  Reason:  " . ($cause?->getMessage() ?? $e->getMessage()) . "\\n";
}

$ok = Document::make()->withDecodePolicy($defaults)->load('petstore-workflow.arazzo.yaml');
echo "✔ Allowed with default policy: {$ok->info->title}\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'document-validate-inputs',
    title: 'php-arazzo/arazzo-document — JSON Schema workflow input validation',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/validate-inputs.php',
        codePreview: [
          '$good = $docFacade->validateInputs($doc, "get-user", ["userId" => "42"]);',
          '$bad  = $docFacade->validateInputs($doc, "get-user", ["userId" => 999]);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;

$yaml = <<<'YAML'
arazzo: 1.0.0
info: { title: User Lookup, version: 1.0.0 }
sourceDescriptions:
  - { name: api, url: https://api.example.com/openapi.yaml, type: openapi }
workflows:
  - workflowId: get-user
    inputs:
      type: object
      required: [userId]
      properties:
        userId: { type: string }
    steps:
      - { stepId: fetch, operationId: api.getUser, successCriteria: [{ condition: '$statusCode == 200' }] }
YAML;

$facade = Document::make();
$doc = $facade->loadFromYaml($yaml);

$good = $facade->validateInputs($doc, 'get-user', ['userId' => '42']);
echo "Input {userId: \\"42\\"}:  " . ($good->isValid() ? "✔ valid" : "✖ invalid") . "\\n";

$bad = $facade->validateInputs($doc, 'get-user', ['userId' => 999]);
echo "Input {userId: 999}:   " . ($bad->isValid() ? "✔ valid" : "✖ invalid (" . count($bad->errors) . " error)") . "\\n";
foreach ($bad->errors as $err) {
    echo "  ✖ [{$err->code}] {$err->path}: {$err->message}\\n";
}
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'document-validation-rules',
    title: 'php-arazzo/arazzo-document — 72 auto-discovered validation rules',
    width: 900,
    height: 500,
    steps: [
      {
        displayCommand: 'php examples/list-validation-rules.php',
        codePreview: [
          '$registry = ValidationRuleRegistry::make(); // auto-discovers #[AsValidationRulePlugin]',
          '$policy   = ValidatorPolicy::default()->withConformance(true);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Validation\\ValidatorPolicy;
use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Document\\Registries\\ValidationRuleRegistry;

$registry = ValidationRuleRegistry::make();
$codes = array_map(static fn ($r) => $r->code(), $registry->all());
sort($codes);

echo "✔ Total auto-discovered validation rules: " . count($codes) . "\\n";
echo "  Sample core rules:     " . implode(', ', array_slice($codes, 0, 4)) . "\\n";
echo "  Expression plugin:     " . ($registry->has('expr.syntax') ? '✔ expr.syntax' : 'missing') . ", " . ($registry->has('expr.unresolved_step_ref') ? '✔ expr.unresolved_step_ref' : 'missing') . "\\n";
echo "  Protocol plugins:      " . ($registry->has('step.wsdl_step') ? '✔ step.wsdl_step' : 'missing') . ", " . ($registry->has('step.rpc_step') ? '✔ step.rpc_step' : 'missing') . "\\n";

$broken = Document::make()->load(${JSON.stringify(`${repo}/packages/core/tests/fixtures/invalid/circular-workflow-reference.arazzo.yaml`)});
$res = Document::make()->withValidatorPolicy(ValidatorPolicy::default()->withStrict(true))->validate($broken);
echo "Invalid fixture check: ✖ " . count($res->errors) . " error(s)\\n";
foreach (array_slice($res->errors, 0, 2) as $e) {
    echo "  ✖ [{$e->code}] {$e->message}\\n";
}
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'document-ci-lint',
    title: 'CI Integration — strict validation pass (exit 0) vs failure (exit 1)',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo validate --strict --conformance petstore-workflow.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'validate', '--strict', '--conformance', `${repo}/petstore-workflow.arazzo.yaml`],
        }),
        showExitCode: true,
        holdMs: 900,
      },
      {
        displayCommand: 'vendor/bin/arazzo validate --strict fixtures/invalid/invalid-runtime-expression.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [
            `${repo}/packages/cli/bin/arazzo`,
            'validate',
            '--strict',
            `${repo}/packages/core/tests/fixtures/invalid/invalid-runtime-expression.arazzo.yaml`,
          ],
        }),
        allowNonZeroExit: true,
        maxLines: 5,
        showExitCode: true,
        holdMs: 2400,
      },
    ],
  },
  {
    id: 'document-inspect-model',
    title: 'php-arazzo/arazzo-document — inspect workflows & steps model',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/inspect-document.php',
        codePreview: [
          '$doc = Document::make()->load("multi-step-bnpl.arazzo.yaml");',
          'foreach ($doc->workflows as $wf) { foreach ($wf->steps as $s) { ... } }',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;

$doc = Document::make()->load(${JSON.stringify(`${repo}/packages/core/tests/fixtures/valid/multi-step-bnpl.arazzo.yaml`)});
echo "Document: {$doc->info->title} (Arazzo {$doc->arazzo})\\n";
echo "Sources:  " . count($doc->sourceDescriptions) . "\\n";
foreach ($doc->workflows as $wf) {
    echo "Workflow: {$wf->workflowId} (" . count($wf->steps) . " steps)\\n";
    foreach ($wf->steps as $step) {
        $ref = $step->operationReference() ?? $step->target->workflowId ?? 'action';
        $outs = implode(', ', array_keys($step->io->outputs));
        echo "  ✔ {$step->stepId} -> {$ref}" . ($outs !== '' ? " [outputs: {$outs}]" : "") . "\\n";
    }
}
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 3. ARAZZO-EXPRESSION (5)
  // =========================================================================
  {
    id: 'expression-evaluate',
    title: 'php-arazzo/arazzo-expression — runtime expressions, JSONPath & XPath',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/evaluate-expressions.php',
        codePreview: [
          '$expr = Expression::make();',
          '$expr->interpolate("Bearer {$steps.login.outputs.token}", $ctx);',
          '$expr->jsonPath("$.items[?@.price > 10].name", $catalog);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Data\\EvaluationContext;
use Alama\\Arazzo\\Contracts\\Spec\\Expression as SpecExpression;
use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;
use Alama\\Arazzo\\Expression\\Expression;

$expr = Expression::make();
$ctx = new EvaluationContext(new WorkflowContext(
    definitionId: 'demo',
    inputs: ['userId' => '42'],
    steps: ['login' => ['outputs' => ['token' => 'tok_live_98a7']]],
));

$userId = $expr->evaluate(new SpecExpression('$inputs.userId'), $ctx);
$header = $expr->interpolate('Bearer {$steps.login.outputs.token}', $ctx);

$catalog = ['items' => [
    ['name' => 'Loom Thread', 'price' => 15],
    ['name' => 'Shuttle',     'price' => 8],
    ['name' => 'Frame',       'price' => 45],
]];
$first = $expr->jsonPointer($catalog, '/items/0/name');
$premium = $expr->jsonPath('$.items[?@.price > 10].name', $catalog);
$xmlId = $expr->xpath('//OrderId/text()', '<Order><OrderId>ORD-778</OrderId></Order>');

echo '✔ $inputs.userId  => ' . $userId . "\\n";
echo "✔ interpolate()   => {$header}\\n";
echo "✔ jsonPointer()   => {$first}\\n";
echo "✔ jsonPath()      => " . json_encode($premium) . "\\n";
echo "✔ xpath()         => {$xmlId}\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'expression-parse-inspect',
    title: 'php-arazzo/arazzo-expression — static parsing & 1.0 vs 1.1 embedded rules',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/parse-expressions.php',
        codePreview: [
          '$expr->test("$steps.login.outputs.token");',
          '$expr->parseEmbedded("id=${inputs.id}", SpecVersion::V1_0 /* vs V1_1 */);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Enum\\SpecVersion;
use Alama\\Arazzo\\Expression\\Expression;

$expr = Expression::make();

echo '✔ test($steps.login.outputs.token) => ' . ($expr->test('$steps.login.outputs.token') ? 'true' : 'false') . "\\n";
$bad = $expr->parseExpression('$unknownRoot.foo');
echo '✖ parseExpression($unknownRoot.foo) => ' . $bad->getMessage() . "\\n";

$extracted = $expr->extract('GET https://{$inputs.host}/users/{$steps.auth.outputs.id}');
echo '✔ extract() => ' . json_encode($extracted) . "\\n";

$legacy = 'legacy=$' . '{inputs.id}';
$v10 = $expr->parseEmbedded($legacy, SpecVersion::V1_0);
$v11 = $expr->parseEmbedded($legacy, SpecVersion::V1_1);
echo '✔ Arazzo 1.0 segments for ' . $legacy . ': ' . count($v10) . " (parsed as expression)\\n";
echo '✔ Arazzo 1.1 segments for ' . $legacy . ': ' . count($v11) . " (treated as literal text)\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'expression-criteria',
    title: 'php-arazzo/arazzo-expression — simple, regex & jsonpath successCriteria',
    width: 900,
    height: 490,
    steps: [
      {
        displayCommand: 'php examples/evaluate-criteria.php',
        codePreview: [
          '$results = $expr->evaluateCriteria($step->io->successCriteria, $step, $ctx, $doc);',
          'echo $results->criteriaMet() ? "PASS" : "FAIL";',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;
use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Expression\\Expression;

$doc = Document::make()->loadFromYaml(<<<'YAML'
arazzo: 1.0.0
info: { title: Criteria Demo, version: 1.0.0 }
sourceDescriptions:
  - { name: api, url: https://api.example.com/openapi.yaml, type: openapi }
workflows:
  - workflowId: check
    steps:
      - stepId: fetchUser
        operationId: api.getUser
        successCriteria:
          - condition: $statusCode == 200
          - context: $response.body#/email
            condition: '^.+@example\\.com$'
            type: regex
          - context: $response.body
            condition: '$.roles[?@ == "admin"]'
            type: jsonpath
YAML);

$step = $doc->workflows->firstWorkflow()->steps->firstStep();
$ctx = new WorkflowContext('criteria', steps: [
    'fetchUser' => [
        'statusCode' => 200,
        'response' => ['statusCode' => 200, 'body' => ['email' => 'ada@example.com', 'roles' => ['admin', 'editor']]],
    ],
]);

$res = Expression::make()->evaluateCriteria($step->io->successCriteria, $step, $ctx, $doc);
foreach ($res->results as $i => $item) {
    $mark = $item->isPassed() ? '✔ PASS' : '✖ FAIL';
    $type = $item->criterion->type?->value ?? 'simple';
    echo "{$mark}  #{$i} ({$type}): {$item->criterion->condition}\\n";
}
echo "Overall criteriaMet(): " . ($res->criteriaMet() ? "✔ true" : "✖ false") . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'expression-replace-payload',
    title: 'php-arazzo/arazzo-expression — requestBody.replacements mutation',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/replace-payload.php',
        codePreview: [
          '// Target: /order/userId  <-  $steps.createUser.outputs.userId',
          '$mutated = $expr->replacePayload($step, $templateBody, context: $workflowCtx);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;
use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Expression\\Expression;

$doc = Document::make()->loadFromYaml(<<<'YAML'
arazzo: 1.0.0
info: { title: Payload Replacer, version: 1.0.0 }
sourceDescriptions:
  - { name: api, url: https://api.example.com/openapi.yaml, type: openapi }
workflows:
  - workflowId: create-order
    steps:
      - stepId: submit
        operationId: api.createOrder
        requestBody:
          contentType: application/json
          payload:
            order: { userId: placeholder, sku: SKU-01, qty: 1 }
          replacements:
            - target: /order/userId
              value: $steps.createUser.outputs.userId
            - target: /order/qty
              value: $inputs.qty
        successCriteria:
          - condition: $statusCode == 201
YAML);

$step = $doc->workflows->firstWorkflow()->steps->firstStep();
$ctx = new WorkflowContext(
    definitionId: 'order-flow',
    inputs: ['qty' => 3],
    steps: ['createUser' => ['outputs' => ['userId' => 'usr_9021']]],
);

$before = $step->io->requestBody->payload;
$after = Expression::make()->replacePayload($step, $before, context: $ctx);

echo "Before: " . json_encode($before) . "\\n";
echo "✔ After:  " . json_encode($after) . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'expression-selectors',
    title: 'php-arazzo/arazzo-expression — RFC 9535 JSONPath & namespaced XPath',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/selectors-deep.php',
        codePreview: [
          '$expr->jsonPath("$.orders[?@.total >= 50].id", $data);',
          '$expr->xpath("//ns:Status/text()", $soapXml, "xpath-10", ["ns" => "..."]);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Enum\\ExpressionType;
use Alama\\Arazzo\\Expression\\Expression;

$expr = Expression::make();
$data = ['orders' => [
    ['id' => 'ORD-1', 'total' => 25, 'tags' => ['small']],
    ['id' => 'ORD-2', 'total' => 120, 'tags' => ['priority', 'vip']],
    ['id' => 'ORD-3', 'total' => 75, 'tags' => ['standard']],
]];

$bigIds = $expr->jsonPath('$.orders[?@.total >= 50].id', $data);
$secondTag = $expr->jsonPointer($data, '/orders/1/tags/1');

$xml = '<Envelope xmlns:ns="https://example.com/orders"><Body><ns:Resp><ns:Status>SHIPPED</ns:Status></ns:Resp></Body></Envelope>';
$status = $expr->xpath('//ns:Resp/ns:Status/text()', $xml, 'xpath-10', ['ns' => 'https://example.com/orders']);

echo "JSONPath versions: " . implode(', ', $expr->supportedSelectorVersions(ExpressionType::JsonPath)) . "\\n";
echo "XPath versions:    " . implode(', ', $expr->supportedSelectorVersions(ExpressionType::XPath)) . "\\n";
echo "✔ JSONPath >= 50:  " . json_encode($bigIds) . "\\n";
echo "✔ JSON Pointer:    {$secondTag}\\n";
echo "✔ XPath (ns):      {$status}\\n";
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 4. ARAZZO-SOURCES (4)
  // =========================================================================
  {
    id: 'sources-resolve',
    title: 'php-arazzo/arazzo-sources — resolve & normalize OpenAPI 3.x',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/resolve-sources.php',
        codePreview: [
          '$sourceDoc = $sources->resolve(new SourceDescription("petstore", "petstore-openapi.yaml", SourceType::Openapi));',
          '$ops       = $sources->normalizeSources($arazzoDoc);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Enum\\SourceType;
use Alama\\Arazzo\\Contracts\\Spec\\SourceDescription;
use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Sources\\Sources;

$sources = Sources::make();
$srcDoc = $sources->resolve(
    new SourceDescription('petstore', 'petstore-openapi.yaml', SourceType::Openapi),
    ${JSON.stringify(repo)},
);
echo "✔ Resolved: {$srcDoc->name} (type: {$srcDoc->type->value}, openapi: " . ($srcDoc->content['openapi'] ?? '?') . ")\\n";

$arazzo = Document::make()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$ops = $sources->normalizeSources($arazzo, ${JSON.stringify(repo)});
echo "✔ Normalized " . count($ops) . " operation references. Sample:\\n";
$shown = 0;
foreach ($ops as $ref => $op) {
    if (!str_contains($ref, '.')) continue;
    echo "  - {$ref} => {$op->normalized->method} {$op->normalized->path}\\n";
    if (++$shown >= 4) break;
}
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'sources-inspect-policy',
    title: 'php-arazzo/arazzo-sources — FetchPolicy scheme guard & inspectSources()',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/fetch-policy.php',
        codePreview: [
          '$policy = FetchPolicy::default()->withAllowedSchemes(["file"])->withTimeout(3.0);',
          '$sources = Sources::make()->withPolicy($policy);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Sources\\Exceptions\\SourceFetchException;
use Alama\\Arazzo\\Sources\\Policy\\FetchPolicy;
use Alama\\Arazzo\\Sources\\Sources;

$offlinePolicy = FetchPolicy::default()
    ->withAllowedSchemes(['file'])
    ->withMaxBytes(1_048_576);

$sources = Sources::make()->withPolicy($offlinePolicy);

try {
    $sources->fetch('https://example.com/openapi.yaml');
} catch (SourceFetchException $e) {
    echo "✖ Blocked remote fetch: {$e->getMessage()}\\n";
}

$doc = Document::make()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$inspection = $sources->inspectSources($doc, ${JSON.stringify(repo)});
echo "✔ Offline inspectSources(): " . count($inspection->resolutions->all()) . " source(s) checked\\n";
echo "✔ KnownOperations covers petstore: " . ($inspection->knownOperations->covers('petstore') ? 'yes' : 'no') . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'sources-formats-normalize',
    title: 'php-arazzo/arazzo-sources — OpenAPI, AsyncAPI, WSDL, Protobuf & Swagger 2.0 guard',
    width: 900,
    height: 500,
    steps: [
      {
        displayCommand: 'php examples/multi-format-sources.php',
        codePreview: [
          '// Built-in: OpenAPI 3.0/3.1, AsyncAPI 2.x/3.x, Arazzo',
          '// Plugins:  WsdlSourceNormalizer (.wsdl), ProtoSourceNormalizer (.proto)',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Enum\\SourceType;
use Alama\\Arazzo\\Contracts\\Spec\\SourceDescription;
use Alama\\Arazzo\\Protocol\\Rpc\\Normalizer\\ProtoSourceNormalizer;
use Alama\\Arazzo\\Protocol\\Soap\\Normalizer\\WsdlSourceNormalizer;
use Alama\\Arazzo\\Sources\\Exceptions\\UnsupportedSourceVersionException;
use Alama\\Arazzo\\Sources\\Normalizer\\DefaultNormalizers;
use Alama\\Arazzo\\Sources\\Sources;

$wsdlOps = (new WsdlSourceNormalizer())->normalize(
    new SourceDescription('calcSoap', 'calculator.wsdl', SourceType::Wsdl),
    file_get_contents(${JSON.stringify(`${repo}/packages/protocol-soap/tests/fixtures/calculator.wsdl`)}),
);
echo "✔ WSDL (SOAP):     " . count($wsdlOps) . " indexed ops (e.g. " . array_key_first($wsdlOps) . ")\\n";

$protoOps = (new ProtoSourceNormalizer())->normalize(
    new SourceDescription('calcRpc', 'calculator.proto', SourceType::Protobuf),
    file_get_contents(${JSON.stringify(`${repo}/packages/protocol-rpc/tests/Fixtures/calculator.proto`)}),
);
echo "✔ Protobuf (RPC):  " . count($protoOps) . " indexed ops (e.g. " . array_key_first($protoOps) . ")\\n";

$asyncRaw = file_get_contents(${JSON.stringify(`${repo}/packages/core/tests/fixtures/valid/v1.1.0/asyncapi.yaml`)});
$asyncSrc = new SourceDescription('events', 'asyncapi.yaml', SourceType::Asyncapi);
$asyncNorm = Sources::make()->findNormalizer(SourceType::Asyncapi);
echo "✔ AsyncAPI:        normalizer active (" . basename(str_replace('\\\\', '/', $asyncNorm::class)) . ")\\n";

try {
    Sources::make()->findNormalizer(SourceType::Openapi)->normalize(
        new SourceDescription('legacy', 'swagger.json', SourceType::Openapi),
        json_encode(['swagger' => '2.0', 'info' => ['title' => 'Old', 'version' => '1.0'], 'paths' => []]),
    );
} catch (UnsupportedSourceVersionException $e) {
    echo "✖ Swagger 2.0:     rejected (" . basename(str_replace('\\\\', '/', $e::class)) . ")\\n";
}
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'sources-operation-resolution',
    title: 'php-arazzo/arazzo-sources — ResolvedOperationCollection & parameters',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/operation-resolution.php',
        codePreview: [
          '$op = $collection->get("getPetById");',
          'echo "{$op->binding()} {$op->normalized->method} {$op->normalized->path}";',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Sources\\Sources;

$doc = Document::make()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$collection = Sources::make()->normalizeSources($doc, ${JSON.stringify(repo)});

$op = $collection->get('getPetById');
$norm = $op->normalized;
echo "✔ Reference:   getPetById\\n";
echo "  Binding:     {$op->binding()}\\n";
echo "  Endpoint:    {$norm->method} {$norm->path}\\n";
echo "  Server URL:  " . ($norm->resolvedServerUrl ?? '(none)') . "\\n";
echo "  Path params: " . implode(', ', array_keys($norm->pathParameters)) . "\\n";
echo "  Responses:   " . implode(', ', array_keys($norm->responses)) . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 5. ARAZZO-RUNNER & PROTOCOLS (5)
  // =========================================================================
  {
    id: 'runner-execute-workflow',
    title: 'php-arazzo/arazzo-runner — live 3-step Petstore workflow execution',
    width: 900,
    height: 490,
    steps: [
      {
        displayCommand: 'php examples/run-petstore-workflow.php',
        codePreview: [
          '$arazzo = Arazzo::make()->withTransport(TransportContext::fromPsrClient($client, $factory));',
          '$result = $arazzo->runner()->run($doc, "loginAndRetrievePets", $inputs);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'text/plain'], '"tok_petstore_99"'),
    new Response(200, ['Content-Type' => 'application/json'], json_encode([['id' => 101, 'name' => 'Doggie', 'status' => 'available', 'photoUrls' => ['https://example.com/doggie.jpg']]])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 101, 'name' => 'Doggie', 'status' => 'available', 'photoUrls' => ['https://example.com/doggie.jpg']])),
]);

$client = new Client(['handler' => HandlerStack::create($mock)]);
$arazzo = Arazzo::make()->withTransport(TransportContext::fromPsrClient($client, new HttpFactory()));

$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$result = $arazzo->runner()->run($doc, 'loginAndRetrievePets', ['username' => 'alice', 'password' => 'secret']);

echo "Workflow: {$result->workflowId}\\n";
echo "Status:   ✔ {$result->status->value} ({$result->stepsSpent} steps executed)\\n";
foreach ($result->stepResults as $stepId => $sr) {
    echo "  ✔ {$stepId}: succeeded\\n";
}
echo "Output:   " . json_encode($result->outputs) . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'runner-step-and-preflight',
    title: 'php-arazzo/arazzo-runner — preflight(), runStep() & redacting Credential',
    width: 900,
    height: 490,
    steps: [
      {
        displayCommand: 'php examples/preflight-and-step.php',
        codePreview: [
          '$preflight = $runner->preflight($doc, "loginAndRetrievePets", $inputs);',
          '$stepRun   = $runner->runStep($doc, "getPetsByStatus", $inputs, "loginAndRetrievePets");',
          '$cred      = Credential::bearer("sk_live_super_secret"); // redacted in debugInfo',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use Alama\\Arazzo\\Contracts\\Policy\\Credential;
use Alama\\Arazzo\\Contracts\\Policy\\SourcePolicy;
use Alama\\Arazzo\\Runner\\Policy\\ExecutionPolicy;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$cred = Credential::bearer('sk_live_super_secret');
echo "Credential debug: " . json_encode($cred->__debugInfo()) . "\\n";

$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'text/plain'], '"tok_99"'),
    new Response(200, ['Content-Type' => 'application/json'], json_encode([['id' => 7, 'name' => 'Rex', 'status' => 'available', 'photoUrls' => ['https://example.com/rex.jpg']]])),
]);
$arazzo = Arazzo::make()->withTransport(TransportContext::fromPsrClient(new Client(['handler' => HandlerStack::create($mock)]), new HttpFactory()));
$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});

$policy = ExecutionPolicy::default()->withSourcePolicy('petstore', SourcePolicy::default()->withCredential('auth', $cred));
$runner = $arazzo->runner()->withPolicy($policy);

$pre = $runner->preflight($doc, 'loginAndRetrievePets', ['username' => 'alice', 'password' => 'pw']);
echo "Preflight:  " . ($pre->isValid() ? '✔ valid' : '✖ failed') . "\\n";

$res = $runner->runStep($doc, 'getPetsByStatus', ['username' => 'alice', 'password' => 'pw'], 'loginAndRetrievePets');
echo "✔ runStep(getPetsByStatus) ran: " . implode(' -> ', $res->executedStepIds()) . " (stopped before getPetById)\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'runner-protocols-soap-rpc',
    title: 'Protocol Plugins — HTTP Policy, SOAP WSDL & Protobuf RPC wire codec',
    width: 900,
    height: 490,
    steps: [
      {
        displayCommand: 'php examples/protocol-plugins.php',
        codePreview: [
          '$httpPolicy = HttpPolicy::default()->withIdempotency(IdempotencyPolicy::enabled());',
          '$bytes      = (new RpcMessageCodec())->encodeBinary($fields, ["a" => 12, "b" => 30]);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Protocol\\Http\\Enum\\RateLimitScope;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\HttpPolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\IdempotencyPolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\RateLimitPolicy;
use Alama\\Arazzo\\Protocol\\Rpc\\Protocol\\RpcMessageCodec;

$httpPolicy = HttpPolicy::default()
    ->withStrictValidation(true)
    ->withIdempotency(IdempotencyPolicy::enabled('Idempotency-Key'))
    ->withRateLimit(RateLimitPolicy::default()->withRateLimit(10.0, 2)->withScope(RateLimitScope::Host));

$factory = Arazzo::make()->withProtocolPolicy($httpPolicy);
echo "✔ HTTP Policy:   strict=true, idempotency=Idempotency-Key, rps=10/host\\n";

$codec = new RpcMessageCodec();
$fields = [
    ['name' => 'a', 'type' => 'int32', 'number' => 1, 'repeated' => false],
    ['name' => 'b', 'type' => 'int32', 'number' => 2, 'repeated' => false],
];
$wire = $codec->encodeBinary($fields, ['a' => 12, 'b' => 30]);
$decoded = $codec->decodeBinary($fields, $wire);
echo "✔ Protobuf wire: 0x" . bin2hex($wire) . " (" . strlen($wire) . " bytes)\\n";
echo "✔ Round-trip:    " . json_encode($decoded) . "\\n";
echo "✔ Runner ready:  " . $factory->runner()::class . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'runner-step-lifecycle',
    title: 'php-arazzo/arazzo-runner — PSR-14 lifecycle events & retry on HTTP 503',
    width: 900,
    height: 500,
    steps: [
      {
        displayCommand: 'php examples/lifecycle-and-retry.php',
        codePreview: [
          '// Mock returns 503 first, then 200 -> onFailure retry recovers automatically',
          '$runner = $arazzo->runner()->withEventDispatcher($recorder);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\ObservabilityContext;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use Alama\\Arazzo\\Contracts\\Spec\\Enum\\SourceType;
use Alama\\Arazzo\\Contracts\\Spec\\SourceDocument;
use Alama\\Arazzo\\Sources\\Sources;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;
use Psr\\EventDispatcher\\EventDispatcherInterface;

$events = [];
$dispatcher = new class ($events) implements EventDispatcherInterface {
    public function __construct(private array &$log) {}
    public function dispatch(object $event): object {
        $this->log[] = basename(str_replace('\\\\', '/', $event::class));
        return $event;
    }
};

$yaml = <<<'YAML'
arazzo: 1.0.0
info: { title: Retry Demo, version: 1.0.0 }
sourceDescriptions:
  - { name: api, url: https://api.example.com/openapi.json, type: openapi }
workflows:
  - workflowId: charge
    steps:
      - stepId: chargeCard
        operationId: charge
        successCriteria: [{ condition: '$statusCode == 200' }]
        onFailure:
          - { name: retry503, type: retry, retryAfter: 0, retryLimit: 2, criteria: [{ condition: '$statusCode == 503' }] }
        outputs: { receipt: '$response.body#/receipt' }
    outputs: { receipt: '$steps.chargeCard.outputs.receipt' }
YAML;

$spec = new SourceDocument('api', SourceType::Openapi, 'https://api.example.com/openapi.json', [
    'openapi' => '3.1.0',
    'info' => ['title' => 'Payments', 'version' => '1.0'],
    'servers' => [['url' => 'https://api.example.com']],
    'paths' => ['/charge' => ['post' => ['operationId' => 'charge', 'responses' => ['200' => ['description' => 'OK']]]]],
]);

$mock = new MockHandler([
    new Response(503, ['Content-Type' => 'application/json'], json_encode(['error' => 'busy'])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['receipt' => 'rcpt_42'])),
]);

$client = new Client(['handler' => HandlerStack::create($mock)]);
$arazzo = Arazzo::make()
    ->withTransport(TransportContext::fromPsrClient($client, new HttpFactory()))
    ->withObservability(ObservabilityContext::make()->withEventDispatcher($dispatcher))
    ->withSources(Sources::make()->withDocument($spec));

$doc = $arazzo->document()->loadFromYaml($yaml);
$res = $arazzo->runner()->run($doc, 'charge');

echo "Events: " . implode(' -> ', $events) . "\\n";
echo "✔ Final status: {$res->status->value} | receipt={$res->output('receipt')}\\n";
`,
        holdMs: 2800,
      },
    ],
  },
  {
    id: 'runner-error-recovery',
    title: 'php-arazzo/arazzo-runner — step budgets, errors & AsyncRunner::start()',
    width: 900,
    height: 490,
    steps: [
      {
        displayCommand: 'php examples/budgets-and-async.php',
        codePreview: [
          '$runner->withPolicy(ExecutionPolicy::default()->withMaxSteps(1))->run(...);',
          '$execId = $arazzo->asyncRunner()->start($doc, "loginAndRetrievePets", $inputs);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use Alama\\Arazzo\\Runner\\Exceptions\\StepBudgetExceededException;
use Alama\\Arazzo\\Runner\\Exceptions\\UnknownWorkflowException;
use Alama\\Arazzo\\Runner\\Policy\\ExecutionPolicy;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'text/plain'], '"tok"'),
    new Response(200, ['Content-Type' => 'text/plain'], '"tok"'),
    new Response(200, ['Content-Type' => 'application/json'], json_encode([['id' => 1, 'name' => 'Cat', 'status' => 'available', 'photoUrls' => ['https://example.com/cat.jpg']]])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 1, 'name' => 'Cat', 'status' => 'available', 'photoUrls' => ['https://example.com/cat.jpg']])),
]);

$arazzo = Arazzo::make()->withTransport(TransportContext::fromPsrClient(new Client(['handler' => HandlerStack::create($mock)]), new HttpFactory()));
$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});

try {
    $arazzo->runner()->run($doc, 'doesNotExist');
} catch (UnknownWorkflowException $e) {
    echo "✖ Caught UnknownWorkflowException: {$e->getMessage()}\\n";
}

try {
    $arazzo->runner()->withPolicy(ExecutionPolicy::default()->withMaxSteps(1))->run($doc, 'loginAndRetrievePets', ['username' => 'a', 'password' => 'b']);
} catch (StepBudgetExceededException $e) {
    echo "✖ Caught StepBudgetExceededException: {$e->getMessage()}\\n";
}

$execId = $arazzo->asyncRunner()->start($doc, 'loginAndRetrievePets', ['username' => 'a', 'password' => 'b']);
echo "✔ AsyncRunner::start() executionId => {$execId}\\n";
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 6. ARAZZO-CLI (3)
  // =========================================================================
  {
    id: 'cli-workflow',
    title: 'php-arazzo/arazzo-cli — validate, list-workflows & explain',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo validate petstore-workflow.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'validate', `${repo}/petstore-workflow.arazzo.yaml`],
        }),
        holdMs: 900,
      },
      {
        displayCommand: 'vendor/bin/arazzo list-workflows petstore-workflow.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'list-workflows', `${repo}/petstore-workflow.arazzo.yaml`],
        }),
        holdMs: 900,
      },
      {
        displayCommand: 'vendor/bin/arazzo explain petstore-workflow.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'explain', `${repo}/petstore-workflow.arazzo.yaml`],
        }),
        holdMs: 2200,
      },
    ],
  },
  {
    id: 'cli-render-mermaid',
    title: 'php-arazzo/arazzo-cli — render Mermaid diagram',
    width: 900,
    height: 460,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo render petstore-workflow.arazzo.yaml --format=mermaid',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'render', `${repo}/petstore-workflow.arazzo.yaml`, '--format=mermaid'],
        }),
        holdMs: 2400,
      },
    ],
  },
  {
    id: 'cli-validate-errors-and-protocols',
    title: 'php-arazzo/arazzo-cli — multi-protocol validation (AsyncAPI 1.1 & SOAP WSDL 1.2)',
    width: 900,
    height: 500,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo validate fixtures/valid/v1.1.0/asyncapi-source.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'validate', `${repo}/packages/core/tests/fixtures/valid/v1.1.0/asyncapi-source.arazzo.yaml`],
        }),
        holdMs: 900,
      },
      {
        displayCommand: 'vendor/bin/arazzo validate fixtures/valid/v1.2.0/hybrid-order-fulfillment.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'validate', `${repo}/packages/core/tests/fixtures/valid/v1.2.0/hybrid-order-fulfillment.arazzo.yaml`],
        }),
        holdMs: 900,
      },
      {
        displayCommand: 'vendor/bin/arazzo validate fixtures/invalid/v1.2.0/wsdl-step-with-operationId.arazzo.yaml',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'validate', `${repo}/packages/core/tests/fixtures/invalid/v1.2.0/wsdl-step-with-operationId.arazzo.yaml`],
        }),
        allowNonZeroExit: true,
        maxLines: 4,
        showExitCode: true,
        holdMs: 2400,
      },
    ],
  },

  // =========================================================================
  // 7. BONUS CLI & DOCS ARTIFACTS (4 MORE -> 24 TOTAL!)
  // =========================================================================
  {
    id: 'cli-render-markdown',
    title: 'php-arazzo/arazzo-cli — render Markdown workflow docs',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo render petstore-workflow.arazzo.yaml --format=markdown',
        run: ({ php, repo }) => ({
          cmd: php,
          args: [`${repo}/packages/cli/bin/arazzo`, 'render', `${repo}/petstore-workflow.arazzo.yaml`, '--format=markdown'],
        }),
        maxLines: 14,
        holdMs: 2400,
      },
    ],
  },
  {
    id: 'cli-run',
    title: 'php-arazzo/arazzo-cli — execute a live workflow with vendor/bin/arazzo run',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'vendor/bin/arazzo run petstore-workflow.arazzo.yaml -w loginAndRetrievePets -i \'{"username":"alice","password":"secret"}\'',
        run: ({ repo }) => ({
          cmd: 'bash',
          args: ['/Users/mohammedalama/Code/PHPArazzo/php-arazzo-docs/website/scripts/demos/cli-run.sh', repo],
        }),
        maxLines: 10,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'sources-http-client',
    title: 'php-arazzo/arazzo-sources — PSR-18 MockHandler + in-memory SourceDocument',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/psr18-http-sources.php',
        codePreview: [
          '$sources = Sources::make()->withHttpClient($psr18Client, new HttpFactory());',
          '$raw     = $sources->fetch("https://api.example.com/openapi.json");',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Sources\\Sources;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$specJson = json_encode([
    'openapi' => '3.1.0',
    'info' => ['title' => 'Orders API', 'version' => '2.0.0'],
    'paths' => ['/orders/{id}' => ['get' => ['operationId' => 'getOrder']]],
]);

$mock = new MockHandler([new Response(200, ['Content-Type' => 'application/json'], $specJson)]);
$client = new Client(['handler' => HandlerStack::create($mock)]);

$sources = Sources::make()->withHttpClient($client, new HttpFactory());
$raw = $sources->fetch('https://api.example.com/openapi.json');
$decoded = json_decode($raw, true);

echo "✔ Fetched via PSR-18 client: " . strlen($raw) . " bytes\\n";
echo "  Title:   {$decoded['info']['title']} v{$decoded['info']['version']}\\n";
echo "  OpenAPI: {$decoded['openapi']}\\n";
echo "  Paths:   " . implode(', ', array_keys($decoded['paths'])) . "\\n";
`,
        holdMs: 2400,
      },
    ],
  },
  {
    id: 'document-arazzo-versions',
    title: 'php-arazzo/arazzo-document — Arazzo 1.0, 1.1 ($self/AsyncAPI) & 1.2 (SOAP)',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/arazzo-spec-versions.php',
        codePreview: [
          '// Verifies SpecVersion enum across Arazzo 1.0.0, 1.1.0, and 1.2.0 fixtures',
          '$doc = Document::make()->load($fixture);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Document\\Document;

$fixtures = [
    '1.0.0' => ${JSON.stringify(`${repo}/packages/core/tests/fixtures/valid/single-step.arazzo.yaml`)},
    '1.1.0' => ${JSON.stringify(`${repo}/packages/core/tests/fixtures/valid/v1.1.0/asyncapi-channelpath.arazzo.yaml`)},
    '1.2.0' => ${JSON.stringify(`${repo}/packages/core/tests/fixtures/valid/v1.2.0/soap-customer-crud.arazzo.yaml`)},
];

$facade = Document::make();
foreach ($fixtures as $expected => $file) {
    $doc = $facade->load($file);
    $res = $facade->validate($doc);
    $mark = $res->isValid() ? '✔ valid' : '✖ invalid';
    echo "{$mark}  Arazzo {$doc->arazzo} (SpecVersion::{$doc->specVersion->name}) — {$doc->info->title}\\n";
}
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'runner-idempotency-key',
    title: 'php-arazzo/arazzo-engine — deterministic SHA-256 Idempotency-Key injection',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/idempotency-key.php',
        codePreview: [
          '$injector = new IdempotencyKeyInjector(enabled: true, headerName: "Idempotency-Key");',
          '// Same logical POST request -> identical key; GET -> never injected',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Step;
use Alama\\Arazzo\\Contracts\\Spec\\StepFlow;
use Alama\\Arazzo\\Contracts\\Spec\\StepIo;
use Alama\\Arazzo\\Contracts\\Spec\\StepTarget;
use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;
use Alama\\Arazzo\\Engine\\Execution\\IdempotencyKeyInjector;
use GuzzleHttp\\Psr7\\Request;

$injector = new IdempotencyKeyInjector(true, 'Idempotency-Key');
$step = new Step('charge', null, new StepTarget(operationId: 'charge'), new StepFlow(idempotencyKey: true), new StepIo());
$ctx = new WorkflowContext('wf-doc', workflowId: 'checkout');

$post1 = $injector->inject(new Request('POST', 'https://api.example.com/orders', [], '{"sku":"A1"}'), $step, $ctx);
$post2 = $injector->inject(new Request('POST', 'https://api.example.com/orders', [], '{"sku":"A1"}'), $step, $ctx);
$post3 = $injector->inject(new Request('POST', 'https://api.example.com/orders', [], '{"sku":"B2"}'), $step, $ctx);
$get   = $injector->inject(new Request('GET',  'https://api.example.com/orders/1'), $step, $ctx);

echo "✔ POST #1 key:   " . substr((string) $post1->key, 0, 32) . "...\\n";
echo "✔ POST #2 retry: " . substr((string) $post2->key, 0, 32) . "... (identical!)\\n";
echo "✔ POST #3 diff:  " . substr((string) $post3->key, 0, 32) . "... (changed body)\\n";
echo "✔ GET injected:  " . ($get->request->hasHeader('Idempotency-Key') ? 'yes' : 'no (safe read method)') . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 8. OVERVIEW TUTORIAL & ARCHITECTURE (2)
  // =========================================================================
  {
    id: 'getting-started',
    title: 'Getting Started — 5-minute multi-step workflow via Arazzo::make()',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php run.php',
        codePreview: [
          '$arazzo = Arazzo::make()->withTransport(TransportContext::fromPsrClient($client, $factory));',
          '$result = $arazzo->runner()->run($doc, "lookupOrder", ["apiKey" => "sk_test_123", "orderId" => "ord_7"]);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$tmpDir = sys_get_temp_dir() . '/arazzo-gs-' . uniqid();
mkdir($tmpDir, 0777, true);
chdir($tmpDir);
file_put_contents($tmpDir . '/api.yaml', <<<'YAML'
openapi: 3.1.0
info: { title: Demo Store API, version: 1.0.0 }
servers: [{ url: https://api.example.com }]
paths:
  /sessions:
    post:
      operationId: createSession
      responses: { '200': { description: OK } }
  /orders/{orderId}:
    get:
      operationId: getOrder
      parameters: [{ name: orderId, in: path, required: true, schema: { type: string } }]
      responses: { '200': { description: OK } }
YAML);
file_put_contents($tmpDir . '/workflow.arazzo.yaml', <<<'YAML'
arazzo: 1.0.0
info: { title: Session and Order Lookup, version: 1.0.0 }
sourceDescriptions:
  - { name: storeApi, url: ./api.yaml, type: openapi }
workflows:
  - workflowId: lookupOrder
    inputs:
      type: object
      required: [apiKey, orderId]
      properties:
        apiKey: { type: string }
        orderId: { type: string }
    steps:
      - stepId: authenticate
        operationId: createSession
        parameters: [{ name: X-API-Key, in: header, value: $inputs.apiKey }]
        successCriteria: [{ condition: $statusCode == 200 }]
        outputs: { token: $response.body#/token }
      - stepId: fetchOrder
        operationId: getOrder
        dependsOn: [authenticate]
        parameters:
          - { name: Authorization, in: header, value: 'Bearer {$steps.authenticate.outputs.token}' }
          - { name: orderId, in: path, value: $inputs.orderId }
        successCriteria: [{ condition: $statusCode == 200 }]
        outputs: { orderStatus: $response.body#/status }
    outputs: { orderStatus: $steps.fetchOrder.outputs.orderStatus }
YAML);

$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['token' => 'tok_live_99'])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 'ord_7', 'status' => 'shipped'])),
]);
$arazzo = Arazzo::make()->withTransport(
    TransportContext::fromPsrClient(new Client(['handler' => HandlerStack::create($mock)]), new HttpFactory())
);
$doc = $arazzo->document()->load($tmpDir . '/workflow.arazzo.yaml');
$result = $arazzo->runner()->run($doc, 'lookupOrder', ['apiKey' => 'sk_test_123', 'orderId' => 'ord_7']);

echo "✔ Status:       {$result->status->value}\\n";
echo "✔ Steps spent:  {$result->stepsSpent}\\n";
echo "✔ Order status: " . ($result->outputs['orderStatus'] ?? 'unknown') . "\\n";
@unlink($tmpDir . '/api.yaml');
@unlink($tmpDir . '/workflow.arazzo.yaml');
@rmdir($tmpDir);
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'architecture-and-execution',
    title: 'php-arazzo — Sync Runner vs Durable AsyncRunner & trust boundaries',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/execution-models.php',
        codePreview: [
          'DecodePolicy::default(); FetchPolicy::default();',
          'ExecutionPolicy::default(); OutboundSafetyPolicy::default();',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Document\\Parser\\DecodePolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\OutboundSafetyPolicy;
use Alama\\Arazzo\\Runner\\Policy\\ExecutionPolicy;
use Alama\\Arazzo\\Sources\\Policy\\FetchPolicy;

$decode = DecodePolicy::default();
$fetch  = FetchPolicy::default();
$exec   = ExecutionPolicy::default();
$safety = OutboundSafetyPolicy::default();

echo "1. Decode boundary:  maxBytes={$decode->maxBytes}, maxDepth={$decode->maxDepth}, maxNodes={$decode->maxNodes}\\n";
echo "2. Fetch boundary:   timeout={$fetch->timeout}s, schemes=" . implode(',', $fetch->allowedSchemes) . "\\n";
echo "3. Outbound safety:  blockLinkLocal=" . ($safety->network->blockLinkLocal ? 'true' : 'false') . ", maxRedirects={$safety->redirects->maxRedirects}\\n";
echo "4. Execution budget: maxSteps={$exec->maxSteps()}, maxDepth={$exec->maxWorkflowDepth()}, timeout={$exec->executionTimeout()}s\\n";
echo "5. Runners ready:    " . Arazzo::make()->runner()::class . " & " . Arazzo::make()->asyncRunner()::class . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 9. ARAZZO-CORE (2)
  // =========================================================================
  {
    id: 'core-quickstart',
    title: 'php-arazzo/arazzo-core — zero-config composition root',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/core-quickstart.php',
        codePreview: [
          '$arazzo = Arazzo::make();',
          '$doc = $arazzo->document()->load("petstore-workflow.arazzo.yaml");',
          '$preflight = $arazzo->runner()->preflight($doc, $first->workflowId);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};
require_once ${JSON.stringify(`${repo}/packages/core/src/functions.php`)};

use Alama\\Arazzo\\Arazzo;

$factory = Arazzo::make();
$doc = $factory->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$validation = $factory->document()->validate($doc);
$first = $doc->workflows->firstWorkflow();
$preflight = $factory->runner()->preflight($doc, $first->workflowId);

echo "✔ Valid:       " . ($validation->isValid() ? 'yes' : 'no') . "\\n";
echo "✔ Workflows:   " . count($doc->workflows) . " (first: {$first->workflowId})\\n";
echo "✔ Preflight:   " . ($preflight->isValid() ? 'passed' : 'failed') . "\\n";
echo "✔ arazzo():    " . \\arazzo()::class . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'core-reference',
    title: 'php-arazzo/arazzo-core — ArazzoFactory builders & subsystem accessors',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/core-reference.php',
        codePreview: [
          '$f = Arazzo::make()->withObservability(ObservabilityContext::make());',
          '[$f->document(), $f->expression(), $f->sources(), $f->runner(), $f->asyncRunner()];',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\ObservabilityContext;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\HttpPolicy;

$f1 = Arazzo::make();
$f2 = $f1
    ->withObservability(ObservabilityContext::make())
    ->withProtocolPolicy(HttpPolicy::default()->withStrictValidation(true));

echo "Immutable builder: " . ($f1 !== $f2 ? '✔ returns new ArazzoFactory' : '✖ mutated') . "\\n";
echo "  document()    => " . $f2->document()::class . "\\n";
echo "  expression()  => " . $f2->expression()::class . "\\n";
echo "  sources()     => " . $f2->sources()::class . "\\n";
echo "  runner()      => " . $f2->runner()::class . "\\n";
echo "  asyncRunner() => " . $f2->asyncRunner()::class . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 10. ARAZZO-ENGINE (3)
  // =========================================================================
  {
    id: 'engine-architecture',
    title: 'php-arazzo/arazzo-engine — Budget, Backoff & State Machine',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/engine-architecture.php',
        codePreview: [
          '$budget = new Budget(maxSteps: 50, stepsSpent: 3, maxWorkflowDepth: 8, workflowCallStack: ["main"]);',
          '$calc   = new ExponentialBackoffCalculator();',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Spec\\Enum\\StepState;
use Alama\\Arazzo\\Runtime\\Policy\\ExponentialBackoffCalculator;
use Alama\\Arazzo\\Runtime\\State\\Data\\Budget;

$budget = new Budget(maxSteps: 50, stepsSpent: 3, maxWorkflowDepth: 8, workflowCallStack: ['checkout']);
$calc = new ExponentialBackoffCalculator();

echo "✔ Remaining steps: " . $budget->remainingSteps() . " (depth " . $budget->currentDepth() . "/8)\\n";
echo "✔ Can enter 'pay': " . ($budget->canEnterWorkflow('pay') ? 'yes' : 'no') . "\\n";
echo "✔ StepState cases: " . implode(', ', array_map(fn($c) => $c->name, StepState::cases())) . "\\n";
echo "✔ Backoff (base 2s, x2): attempt 1=" . $calc->calculate(2, 1, 2.0) . "s, attempt 2=" . $calc->calculate(2, 2, 2.0) . "s, attempt 3=" . $calc->calculate(2, 3, 2.0) . "s\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'engine-state-stores-and-locks',
    title: 'php-arazzo/arazzo-engine — FileStateStore & FileLockStrategy',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/state-and-locks.php',
        codePreview: [
          '$repo = new StoredWorkflowStateRepository(new FileStateStore($dir), 3600);',
          '$token = (new FileLockStrategy($lockDir))->acquire("exec_001", 30);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Runtime\\Infrastructure\\FileLockStrategy;
use Alama\\Arazzo\\Runtime\\State\\Data\\ExecutionContext;
use Alama\\Arazzo\\Runtime\\State\\FileStateStore;
use Alama\\Arazzo\\Runtime\\State\\StoredWorkflowStateRepository;

$stateDir = sys_get_temp_dir() . '/arazzo-state-' . uniqid();
$lockDir  = sys_get_temp_dir() . '/arazzo-lock-' . uniqid();

$store = new FileStateStore($stateDir);
$repository = new StoredWorkflowStateRepository($store, stateTtlSeconds: 3600);
$ctx = ExecutionContext::start('exec_001', 'checkout-v1', 'placeOrder', ['orderId' => 'ord_55']);

$repository->save('exec_001', $ctx->toWorkflowContext());
$loaded = $repository->load('exec_001');

$locks = new FileLockStrategy($lockDir);
$lockResult = $locks->acquire('exec_001', 30, static fn (): string => 'critical-section-ok');
$repository->delete('exec_001');

echo "✔ Saved & reloaded: definition=" . ($loaded?->getDefinitionId() ?? 'null') . " inputs=" . json_encode($loaded?->getInputs()) . "\\n";
echo "✔ Lock callback:    {$lockResult}\\n";
echo "✔ Deleted state:    " . ($repository->load('exec_001') === null ? 'cleanly removed' : 'still present') . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'engine-policies-and-telemetry',
    title: 'php-arazzo/arazzo-engine — RetryPolicy & OpenTelemetry TraceContextPropagator',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/engine-policies-telemetry.php',
        codePreview: [
          '$retry = RetryPolicy::default()->withMaxAttempts(5)->withBackoffMultiplier(2.0);',
          '$propagator = new TraceContextPropagator();',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Runtime\\Telemetry\\OtelSetup;
use Alama\\Arazzo\\Runtime\\Telemetry\\OtelTracer;
use Alama\\Arazzo\\Runtime\\Telemetry\\TraceContextPropagator;
use Alama\\Arazzo\\Runtime\\Policy\\RetryPolicy;

$default = RetryPolicy::default();
$custom  = $default->withMaxAttempts(5)->withBackoffMultiplier(2.0);
$tracer  = new OtelTracer();
$prop    = new TraceContextPropagator();

echo "✔ RetryPolicy default: maxAttempts=" . RetryPolicy::DEFAULT_MAX_ATTEMPTS . ", multiplier=" . RetryPolicy::DEFAULT_BACKOFF_MULTIPLIER . "\\n";
echo "✔ RetryPolicy custom:  exhausted(5, 5)=" . ($custom->isExhausted(5, 5) ? 'true' : 'false') . ", exhausted(2, 5)=" . ($custom->isExhausted(2, 5) ? 'true' : 'false') . "\\n";
echo "✔ OtelSetup ready:     initialized=" . (OtelSetup::isInitialized() ? 'yes' : 'no (lazy)') . "\\n";
echo "✔ OtelTracer & Prop:   " . $tracer::class . " + " . $prop::class . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 11. ARAZZO-RUNNER NEW PAGES (2)
  // =========================================================================
  {
    id: 'runner-durable-workflows',
    title: 'php-arazzo/arazzo-runner — AsyncRunner durable ports & execution start',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/durable-workflow.php',
        codePreview: [
          '$async = Arazzo::make()->asyncRunner()->withStore($store)->withDefinitions($defs)->withQueueDriver($queue)->withLockManager($locks);',
          '$executionId = $async->start($doc, $workflowId, $inputs);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use Alama\\Arazzo\\Runner\\Execution\\Defaults\\InMemoryLockManager;
use Alama\\Arazzo\\Runner\\Queue\\SyncQueueDriver;
use Alama\\Arazzo\\Runner\\Store\\InMemoryDefinitionStore;
use Alama\\Arazzo\\Runner\\Store\\InMemoryExecutionStore;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;

$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['token' => 't_1'])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode([['id' => 1, 'name' => 'Fido', 'status' => 'available']])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 1, 'name' => 'Fido', 'status' => 'available'])),
]);
$arazzo = Arazzo::make()->withTransport(
    TransportContext::fromPsrClient(new Client(['handler' => HandlerStack::create($mock)]), new HttpFactory())
);
$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$store = new InMemoryExecutionStore();
$defs  = new InMemoryDefinitionStore();

$executionId = $arazzo->asyncRunner()
    ->withStore($store)
    ->withDefinitions($defs)
    ->withQueueDriver(new SyncQueueDriver())
    ->withLockManager(new InMemoryLockManager())
    ->start($doc, $doc->workflows->firstWorkflow()->workflowId, ['username' => 'alice', 'password' => 'secret']);

echo "✔ Durable executionId: {$executionId}\\n";
echo "✔ Store adapter:       " . $store::class . "\\n";
echo "✔ Queue driver:        " . SyncQueueDriver::class . "\\n";
echo "✔ Lock manager:        " . InMemoryLockManager::class . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'runner-events-and-exceptions',
    title: 'php-arazzo/arazzo-runner — 10 PSR-14 lifecycle events & typed exceptions',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/events-and-exceptions.php',
        codePreview: [
          '$runner->withEventDispatcher($dispatcher)->run($doc, ...);',
          'catch (UnknownWorkflowException $e) { ... }',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Arazzo;
use Alama\\Arazzo\\Contracts\\Composition\\ObservabilityContext;
use Alama\\Arazzo\\Contracts\\Composition\\TransportContext;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\HttpPolicy;
use Alama\\Arazzo\\Runner\\Exceptions\\UnknownWorkflowException;
use GuzzleHttp\\Client;
use GuzzleHttp\\Handler\\MockHandler;
use GuzzleHttp\\HandlerStack;
use GuzzleHttp\\Psr7\\HttpFactory;
use GuzzleHttp\\Psr7\\Response;
use Psr\\EventDispatcher\\EventDispatcherInterface;

$seen = [];
$dispatcher = new class($seen) implements EventDispatcherInterface {
    public function __construct(public array &$seen) {}
    public function dispatch(object $event): object {
        $this->seen[] = basename(str_replace('\\\\', '/', $event::class));
        return $event;
    }
};
$mock = new MockHandler([
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['token' => 't_1'])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode([['id' => 1, 'name' => 'Fido', 'status' => 'available']])),
    new Response(200, ['Content-Type' => 'application/json'], json_encode(['id' => 1, 'name' => 'Fido', 'status' => 'available'])),
]);
$arazzo = Arazzo::make()
    ->withProtocolPolicy(HttpPolicy::default()->withStrictValidation(false))
    ->withTransport(TransportContext::fromPsrClient(new Client(['handler' => HandlerStack::create($mock)]), new HttpFactory()))
    ->withObservability(ObservabilityContext::make()->withEventDispatcher($dispatcher));

$doc = $arazzo->document()->load(${JSON.stringify(`${repo}/petstore-workflow.arazzo.yaml`)});
$arazzo->runner()->run($doc, $doc->workflows->firstWorkflow()->workflowId, ['username' => 'alice', 'password' => 'secret']);
echo "✔ Captured " . count($seen) . " PSR-14 events: " . implode(', ', array_unique($seen)) . "\\n";

try {
    $arazzo->runner()->run($doc, 'nonExistentWorkflow');
} catch (UnknownWorkflowException $e) {
    echo "✔ Caught UnknownWorkflowException: " . $e->getMessage() . "\\n";
}
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 12. PROTOCOL PACKAGES (6)
  // =========================================================================
  {
    id: 'protocol-http-how-to',
    title: 'php-arazzo/arazzo-protocol-http — SSRF safety & per-source overrides',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/http-safety.php',
        codePreview: [
          '$net = NetworkPolicy::default()->withAllowedHosts(["api.example.com"])->withBlockPrivateNetworks(true);',
          '$http = HttpPolicy::default()->withSourceOverride("paymentsApi", $override);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Protocol\\Http\\Policy\\HttpPolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\IdempotencyPolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\NetworkPolicy;
use Alama\\Arazzo\\Protocol\\Http\\Policy\\RedirectPolicy;
use GuzzleHttp\\Psr7\\Uri;

$net = NetworkPolicy::default()
    ->withAllowedSchemes(['https'])
    ->withAllowedHosts(['api.example.com'])
    ->withBlockLinkLocal(true)
    ->withBlockPrivateNetworks(true);

$redir = RedirectPolicy::default()->withMaxRedirects(3)->withAllowDowngrade(false);
$http = HttpPolicy::default()->withSourceOverride(
    'paymentsApi',
    HttpPolicy::default()->withIdempotency(IdempotencyPolicy::enabled('Idempotency-Key')),
);

echo "✔ allowsHost(api.example.com):   " . ($net->allowsHost('api.example.com') ? 'allowed' : 'blocked') . "\\n";
echo "✔ allowsIp(169.254.169.254):     " . ($net->allowsIp('169.254.169.254') ? 'allowed' : 'blocked (SSRF safe)') . "\\n";
echo "✔ refusesDowngrade(https->http): " . ($redir->refusesDowngrade(new Uri('https://a.test'), new Uri('http://a.test')) ? 'refused' : 'allowed') . "\\n";
echo "✔ paymentsApi idempotency:       " . ($http->forSource('paymentsApi')->idempotency->enabled ? 'enabled' : 'disabled') . "\\n";
echo "✔ catalogApi idempotency:        " . ($http->forSource('catalogApi')->idempotency->enabled ? 'enabled' : 'disabled (default)') . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'protocol-http-reference',
    title: 'php-arazzo/arazzo-protocol-http — all 7 policy defaults',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/http-policy-defaults.php',
        codePreview: [
          '$p = HttpPolicy::default();',
          '// Inspect Idempotency, RateLimit, Network, Redirect, and Transfer defaults',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Protocol\\Http\\Policy\\HttpPolicy;

$p = HttpPolicy::default();
echo "HttpPolicy:        strictValidation=" . ($p->strictValidation ? 'true' : 'false') . "\\n";
echo "IdempotencyPolicy: enabled=" . ($p->idempotency->enabled ? 'true' : 'false') . ", header={$p->idempotency->headerName}\\n";
echo "RateLimitPolicy:   burst={$p->rateLimit->burst}, maxConcurrent={$p->rateLimit->maxConcurrent}, scope={$p->rateLimit->scope->value}\\n";
echo "NetworkPolicy:     schemes=" . implode(',', $p->safety->network->allowedSchemes) . ", blockLinkLocal=" . ($p->safety->network->blockLinkLocal ? 'true' : 'false') . "\\n";
echo "RedirectPolicy:    maxRedirects={$p->safety->redirects->maxRedirects}, allowDowngrade=" . ($p->safety->redirects->allowDowngrade ? 'true' : 'false') . "\\n";
echo "TransferPolicy:    maxResponseBytes={$p->safety->transfer->maxResponseBytes}, connectTimeout={$p->safety->transfer->connectTimeout}s\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'protocol-soap-how-to',
    title: 'php-arazzo/arazzo-protocol-soap — WSDL normalization & SoapEnvelope',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/soap-envelope.php',
        codePreview: [
          '$envelope = SoapEnvelope::build("GetStock", "urn:inv", ["Sku" => "A1"]);',
          '$normalizer = new WsdlSourceNormalizer();',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Protocol\\Soap\\Execution\\SoapEnvelope;
use Alama\\Arazzo\\Protocol\\Soap\\Normalizer\\WsdlSourceNormalizer;
use Alama\\Arazzo\\Protocol\\Soap\\Plugins\\ValidationRule\\WsdlStepRule;

$rule = new WsdlStepRule();
$norm = new WsdlSourceNormalizer();
$envelope = (string) SoapEnvelope::build('GetStock', 'urn:inv', ['Sku' => 'A1']);

echo "✔ WSDL normalizer:   " . $norm::class . "\\n";
echo "✔ Validation rule:   " . $rule->code() . "\\n";
echo "✔ SOAP envelope len: " . strlen($envelope) . " bytes\\n";
echo "✔ Envelope preview:  " . substr(str_replace("\\n", ' ', $envelope), 0, 74) . "...\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'protocol-soap-reference',
    title: 'php-arazzo/arazzo-protocol-soap — SoapProtocolExtension & bindings',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/soap-reference.php',
        codePreview: [
          '$ext = new SoapProtocolExtension();',
          '$bindings = $ext->register($ctx, new ProtocolBindings());',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Attributes\\AsProtocolPlugin;
use Alama\\Arazzo\\Protocol\\Soap\\Plugins\\Protocol\\SoapProtocolExtension;
use Alama\\Arazzo\\Protocol\\Soap\\Plugins\\ValidationRule\\WsdlStepRule;

$rc = new ReflectionClass(SoapProtocolExtension::class);
$attr = $rc->getAttributes(AsProtocolPlugin::class)[0]->newInstance();
$rule = new WsdlStepRule();

echo "✔ Plugin class:    " . $rc->getName() . "\\n";
echo "✔ Protocol attr:   " . ($attr->protocol instanceof BackedEnum ? $attr->protocol->value : (string) $attr->protocol) . "\\n";
echo "✔ Rule code:       " . $rule->code() . "\\n";
echo "✔ Public methods:  " . implode(', ', array_map(fn($m) => $m->getName(), $rc->getMethods(ReflectionMethod::IS_PUBLIC))) . "\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'protocol-rpc-how-to',
    title: 'php-arazzo/arazzo-protocol-rpc — ProtoParser & wire profiles',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/rpc-proto-parse.php',
        codePreview: [
          '$doc = (new ProtoParser())->parse($protoSource);',
          'foreach (RpcWireProfile::cases() as $profile) { ... }',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Protocol\\Rpc\\Normalizer\\ProtoParser;
use Alama\\Arazzo\\Protocol\\Rpc\\Protocol\\RpcWireProfile;

$proto = <<<'PROTO'
syntax = "proto3";
package demo;
service Greeter {
  rpc SayHello (HelloRequest) returns (HelloReply);
}
message HelloRequest { string name = 1; }
message HelloReply { string message = 1; }
PROTO;

$doc = (new ProtoParser())->parse($proto);
echo "✔ Parsed package: {$doc->package}, services=" . count($doc->services) . "\\n";
foreach (RpcWireProfile::cases() as $profile) {
    echo "  • {$profile->value}: {$profile->requestContentType()} (framed=" . ($profile->framesMessages() ? 'yes' : 'no') . ")\\n";
}
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'protocol-rpc-reference',
    title: 'php-arazzo/arazzo-protocol-rpc — RpcProtocolExtension & RpcWireProfile',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/rpc-reference.php',
        codePreview: [
          'RpcWireProfile::Grpc->statusHeaders();',
          '(new RpcStepRule())->code();',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Protocol\\Rpc\\Plugins\\Protocol\\RpcProtocolExtension;
use Alama\\Arazzo\\Protocol\\Rpc\\Plugins\\ValidationRule\\RpcStepRule;
use Alama\\Arazzo\\Protocol\\Rpc\\Protocol\\RpcWireProfile;

echo "✔ Extension: " . RpcProtocolExtension::class . "\\n";
echo "✔ Rule code: " . (new RpcStepRule())->code() . "\\n";
foreach (RpcWireProfile::cases() as $p) {
    echo "✔ {$p->name} => contentType={$p->requestContentType()}, statusHeaders=[" . implode(', ', $p->statusHeaders()) . "]\\n";
}
`,
        holdMs: 2500,
      },
    ],
  },

  // =========================================================================
  // 13. ARAZZO-CONTRACTS (3)
  // =========================================================================
  {
    id: 'contracts-dto-and-ports',
    title: 'php-arazzo/arazzo-contracts — DTOs, Composition Contexts & Attributes',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/contracts-overview.php',
        codePreview: [
          'ObservabilityContext::make(); ProtocolBindings::class;',
          'WorkflowContext & EvaluationContext',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Attributes\\AsCriterionPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsExpressionPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsProtocolPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsSelectorPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsValidationRulePlugin;
use Alama\\Arazzo\\Contracts\\Composition\\ObservabilityContext;
use Alama\\Arazzo\\Contracts\\Composition\\ProtocolBindings;
use Alama\\Arazzo\\Contracts\\Data\\EvaluationContext;
use Alama\\Arazzo\\Contracts\\State\\WorkflowContext;

$attrs = [AsProtocolPlugin::class, AsValidationRulePlugin::class, AsExpressionPlugin::class, AsCriterionPlugin::class, AsSelectorPlugin::class];
$ctx = new EvaluationContext(new WorkflowContext('doc-1', inputs: ['id' => 7]));
$obs = ObservabilityContext::make();
$bindings = new ProtocolBindings();

echo "✔ Plugin attributes (" . count($attrs) . "): " . implode(', ', array_map(fn($c) => basename(str_replace('\\\\', '/', $c)), $attrs)) . "\\n";
echo "✔ EvaluationContext workflow inputs: " . json_encode($ctx->workflowContext->getInputs()) . "\\n";
echo "✔ ObservabilityContext & ProtocolBindings initialized cleanly.\\n";
`,
        holdMs: 2500,
      },
    ],
  },
  {
    id: 'contracts-custom-plugins',
    title: 'php-arazzo/arazzo-contracts — custom #[AsValidationRulePlugin] rule',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/custom-rule-plugin.php',
        codePreview: [
          'ValidationRuleRegistry::make()->register($httpsOnlyRule);',
          '$result = Document::make()->validate($doc);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Interfaces\\ValidationRuleInterface;
use Alama\\Arazzo\\Contracts\\Spec\\ArazzoDocument;
use Alama\\Arazzo\\Contracts\\Validation\\ErrorCollector;
use Alama\\Arazzo\\Contracts\\Validation\\SymbolTable;
use Alama\\Arazzo\\Document\\Document;
use Alama\\Arazzo\\Document\\Registries\\ValidationRuleRegistry;

$rule = new class implements ValidationRuleInterface {
    public function code(): string { return 'acme.https_sources_only'; }
    public function check(ArazzoDocument $doc, SymbolTable $symbols, ErrorCollector $errors): void {
        foreach ($doc->sourceDescriptions as $i => $src) {
            if (str_starts_with($src->url, 'http://')) {
                $errors->error($this->code(), "Source '{$src->name}' must use https://.", "/sourceDescriptions/{$i}/url");
            }
        }
    }
};

$yaml = <<<'YAML'
arazzo: 1.0.0
info: { title: Insecure Demo, version: 1.0.0 }
sourceDescriptions:
  - { name: legacyApi, url: http://insecure.example.com/openapi.yaml, type: openapi }
workflows:
  - workflowId: ping
    steps:
      - { stepId: s1, operationId: legacyApi.ping, successCriteria: [{ condition: $statusCode == 200 }] }
YAML;

ValidationRuleRegistry::make()->register($rule);
$doc = Document::make()->loadFromYaml($yaml);
$res = Document::make()->validate($doc);
foreach ($res->errors as $err) {
    echo "✔ Caught [{$err->code}] {$err->path}: {$err->message}\\n";
}
ValidationRuleRegistry::reset();
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'contracts-plugin-discovery',
    title: 'php-arazzo/arazzo-contracts — PluginDiscovery across all 5 attributes',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/plugin-discovery.php',
        codePreview: [
          'PluginDiscovery::classesWith(AsProtocolPlugin::class);',
          'PluginDiscovery::classesWith(AsValidationRulePlugin::class);',
        ],
        phpCode: ({ repo }) => `<?php
require ${JSON.stringify(`${repo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Contracts\\Attributes\\AsCriterionPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsExpressionPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsProtocolPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsSelectorPlugin;
use Alama\\Arazzo\\Contracts\\Attributes\\AsValidationRulePlugin;
use Alama\\Arazzo\\Contracts\\Discovery\\PluginDiscovery;

$map = [
    'AsProtocolPlugin'       => AsProtocolPlugin::class,
    'AsValidationRulePlugin' => AsValidationRulePlugin::class,
    'AsExpressionPlugin'     => AsExpressionPlugin::class,
    'AsCriterionPlugin'      => AsCriterionPlugin::class,
    'AsSelectorPlugin'       => AsSelectorPlugin::class,
];
foreach ($map as $label => $attr) {
    $found = PluginDiscovery::classesWith($attr);
    echo sprintf("✔ %-24s => %2d plugin(s)\\n", $label, count($found));
}
`,
        holdMs: 2600,
      },
    ],
  },

  // =========================================================================
  // 14. LARAVEL-ARAZZO (4)
  // =========================================================================
  {
    id: 'laravel-installation-and-config',
    title: 'alama/laravel-arazzo — config/arazzo.php, providers & migrations',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/laravel-config-check.php',
        useLaravelCwd: true,
        codePreview: [
          '$config = require "config/arazzo.php";',
          '// Inspect providers, tables, TTL, retry_ceiling, and webhook_prefix',
        ],
        phpCode: ({ laravelRepo }) => `<?php
require ${JSON.stringify(`${laravelRepo}/vendor/autoload.php`)};

$composer = json_decode((string) file_get_contents(${JSON.stringify(`${laravelRepo}/composer.json`)}), true);
$config   = require ${JSON.stringify(`${laravelRepo}/config/arazzo.php`)};
$migs     = array_map('basename', glob(${JSON.stringify(`${laravelRepo}/database/migrations/*.php`)}) ?: []);

echo "✔ Package:        {$composer['name']} ({$composer['version']})\\n";
echo "✔ Providers:      " . count($composer['extra']['laravel']['providers']) . " auto-discovered\\n";
echo "✔ Migrations:     " . count($migs) . " (" . implode(', ', array_slice($migs, 0, 3)) . ", ...)\\n";
echo "✔ Tables:         {$config['definitions_table']}, {$config['executions_table']}, {$config['events_table']}, {$config['pending_correlations_table']}\\n";
echo "✔ Runtime config: retry_ceiling={$config['retry_ceiling']}, state_ttl={$config['state_ttl']}s, webhook_prefix={$config['webhook_prefix']}\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'laravel-quickstart',
    title: 'alama/laravel-arazzo — ServiceProvider package configuration & routes',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/laravel-provider-inspect.php',
        useLaravelCwd: true,
        codePreview: [
          '$provider = new LaravelArazzoServiceProvider($app);',
          '$provider->configurePackage($package);',
        ],
        phpCode: ({ laravelRepo }) => `<?php
require ${JSON.stringify(`${laravelRepo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Laravel\\LaravelArazzoServiceProvider;
use Alama\\Arazzo\\Laravel\\ProtocolHttpServiceProvider;
use Alama\\Arazzo\\Laravel\\RpcServiceProvider;
use Alama\\Arazzo\\Laravel\\SoapServiceProvider;
use Spatie\\LaravelPackageTools\\Package;

$pkg = new Package();
$rc = new ReflectionClass(LaravelArazzoServiceProvider::class);
$provider = $rc->newInstanceWithoutConstructor();
$provider->configurePackage($pkg);

echo "✔ Package name:  {$pkg->name}\\n";
echo "✔ Config files:  " . implode(', ', $pkg->configFileNames) . "\\n";
echo "✔ Migrations:    " . count($pkg->migrationFileNames) . " (" . implode(', ', $pkg->migrationFileNames) . ")\\n";
echo "✔ Protocol SPs:  HTTP, SOAP, RPC (" . count([ProtocolHttpServiceProvider::class, SoapServiceProvider::class, RpcServiceProvider::class]) . " providers)\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'laravel-durable-queues-and-webhooks',
    title: 'alama/laravel-arazzo — WebhookResumeController & LaravelQueueDriver',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/laravel-webhook-resume.php',
        useLaravelCwd: true,
        codePreview: [
          'POST /api/arazzo/webhooks/{correlationId} -> 404 (missing) | 202 (RunResumeCorrelationJob)',
        ],
        phpCode: ({ laravelRepo }) => `<?php
require ${JSON.stringify(`${laravelRepo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Laravel\\Http\\Controllers\\WebhookResumeController;
use Alama\\Arazzo\\Laravel\\Queue\\Jobs\\RunExecuteStepJob;
use Alama\\Arazzo\\Laravel\\Queue\\Jobs\\RunResumeCorrelationJob;
use Alama\\Arazzo\\Laravel\\Queue\\LaravelQueueDriver;
use Alama\\Arazzo\\Laravel\\Support\\Payload;

$payload = Payload::record(['approved' => true, 'reviewer' => 'ops']);
$job = new RunResumeCorrelationJob('corr_98765', $payload);

echo "✔ Controller:      " . WebhookResumeController::class . "::resume()\\n";
echo "✔ Queue driver:    " . LaravelQueueDriver::class . "\\n";
echo "✔ Queued jobs:     " . basename(str_replace('\\\\', '/', RunExecuteStepJob::class)) . ", " . basename(str_replace('\\\\', '/', RunResumeCorrelationJob::class)) . "\\n";
echo "✔ Resume job:      correlationId={$job->correlationId}, payload=" . json_encode($job->response) . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
  {
    id: 'laravel-architecture',
    title: 'alama/laravel-arazzo — 6 Binding Registrars & Hot/Cold State Models',
    width: 900,
    height: 480,
    steps: [
      {
        displayCommand: 'php examples/laravel-architecture.php',
        useLaravelCwd: true,
        codePreview: [
          'HttpBindings, EventBindings, PersistenceBindings, GeneratorBindings, ExecutionBindings, FacadeBindings',
        ],
        phpCode: ({ laravelRepo }) => `<?php
require ${JSON.stringify(`${laravelRepo}/vendor/autoload.php`)};

use Alama\\Arazzo\\Laravel\\Bindings\\EventBindings;
use Alama\\Arazzo\\Laravel\\Bindings\\ExecutionBindings;
use Alama\\Arazzo\\Laravel\\Bindings\\FacadeBindings;
use Alama\\Arazzo\\Laravel\\Bindings\\GeneratorBindings;
use Alama\\Arazzo\\Laravel\\Bindings\\HttpBindings;
use Alama\\Arazzo\\Laravel\\Bindings\\PersistenceBindings;
use Alama\\Arazzo\\Laravel\\Lock\\LaravelRedisLockManager;
use Alama\\Arazzo\\Laravel\\Models\\ArazzoDefinition;
use Alama\\Arazzo\\Laravel\\Models\\ArazzoEvent;
use Alama\\Arazzo\\Laravel\\Models\\ArazzoExecution;
use Alama\\Arazzo\\Laravel\\Models\\ArazzoPendingCorrelation;
use Alama\\Arazzo\\Laravel\\State\\RedisHotStateStore;

$registrars = [HttpBindings::class, EventBindings::class, PersistenceBindings::class, GeneratorBindings::class, ExecutionBindings::class, FacadeBindings::class];
$models = [ArazzoDefinition::class, ArazzoExecution::class, ArazzoEvent::class, ArazzoPendingCorrelation::class];

echo "✔ Binding registrars (" . count($registrars) . "): " . implode(', ', array_map(fn($c) => basename(str_replace('\\\\', '/', $c)), $registrars)) . "\\n";
echo "✔ Eloquent models (" . count($models) . "):    " . implode(', ', array_map(fn($c) => basename(str_replace('\\\\', '/', $c)), $models)) . "\\n";
echo "✔ Hot state & lock:       " . basename(str_replace('\\\\', '/', RedisHotStateStore::class)) . " + " . basename(str_replace('\\\\', '/', LaravelRedisLockManager::class)) . "\\n";
`,
        holdMs: 2600,
      },
    ],
  },
];
