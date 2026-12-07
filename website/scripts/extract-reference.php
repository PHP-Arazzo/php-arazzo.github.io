#!/usr/bin/env php
<?php

declare(strict_types=1);

/**
 * Reusable source-of-truth reference extractor for php-arazzo docs.
 *
 * Reflects live classes, registries, policies, CLI definitions, PSR-14 events,
 * exceptions, SPI contracts, and Laravel bridge configuration from the real
 * PHP-Arazzo/php-arazzo and PHP-Arazzo/laravel-arazzo repositories.
 *
 * Usage:
 *   php website/scripts/extract-reference.php [--repo=/path/to/php-arazzo] [--laravel=/path/to/laravel-arazzo] [--out=/path/to/out.json]
 */

$home = getenv('HOME') ?: '/Users/' . get_current_user();
$repo = $home . '/Code/Me/php-arazzo';
$laravelRepo = $home . '/Code/PHPArazzo/laravel-arazzo';
$outPath = null;

foreach (array_slice($argv, 1) as $arg) {
    if (str_starts_with($arg, '--repo=')) {
        $repo = substr($arg, 7);
    } elseif (str_starts_with($arg, '--laravel=')) {
        $laravelRepo = substr($arg, 10);
    } elseif (str_starts_with($arg, '--out=')) {
        $outPath = substr($arg, 6);
    }
}

$autoload = $repo . '/vendor/autoload.php';
if (!is_file($autoload)) {
    fwrite(STDERR, "Autoloader not found at {$autoload}\n");
    exit(1);
}
require_once $autoload;

/**
 * Format a ReflectionType into a readable PHP type string.
 */
function formatType(?\ReflectionType $type): string
{
    if ($type === null) {
        return 'mixed';
    }
    if ($type instanceof \ReflectionNamedType) {
        $name = $type->getName();
        $short = str_contains($name, '\\') ? substr($name, strrpos($name, '\\') + 1) : $name;
        return ($type->allowsNull() && $short !== 'null' && $short !== 'mixed') ? '?' . $short : $short;
    }
    if ($type instanceof \ReflectionUnionType) {
        return implode('|', array_map(static fn (\ReflectionType $t) => formatType($t), $type->getTypes()));
    }
    if ($type instanceof \ReflectionIntersectionType) {
        return implode('&', array_map(static fn (\ReflectionType $t) => formatType($t), $type->getTypes()));
    }
    return (string) $type;
}

/**
 * Format a parameter default value safely.
 */
function formatDefault(\ReflectionParameter $p): string
{
    if (!$p->isDefaultValueAvailable()) {
        return 'required';
    }
    if ($p->isDefaultValueConstant()) {
        $const = (string) $p->getDefaultValueConstantName();
        return str_contains($const, '\\') ? substr($const, strrpos($const, '\\') + 1) : $const;
    }
    $val = $p->getDefaultValue();
    return match (true) {
        $val === null => 'null',
        is_bool($val) => $val ? 'true' : 'false',
        is_string($val) => "'" . $val . "'",
        is_array($val) => $val === [] ? '[]' : json_encode($val, JSON_UNESCAPED_SLASHES),
        $val instanceof \BackedEnum => $val::class . '::' . $val->name,
        $val instanceof \UnitEnum => $val::class . '::' . $val->name,
        is_object($val) => 'new ' . (new \ReflectionClass($val))->getShortName() . '()',
        default => (string) $val,
    };
}

/**
 * Extract first summary line of a docblock.
 */
function docSummary(string|false $doc): string
{
    if ($doc === false || $doc === '') {
        return '';
    }
    $lines = preg_split('/\R/', $doc) ?: [];
    foreach ($lines as $line) {
        $clean = trim($line, " \t/*");
        if ($clean === '' || str_starts_with($clean, '@')) {
            continue;
        }
        return $clean;
    }
    return '';
}

/**
 * Describe a class's constructor parameters and public methods.
 *
 * @return array<string, mixed>
 */
function describeClass(string $fqcn): array
{
    $rc = new \ReflectionClass($fqcn);
    $ctorParams = [];
    if ($ctor = $rc->getConstructor()) {
        foreach ($ctor->getParameters() as $p) {
            $ctorParams[] = [
                'name' => '$' . $p->getName(),
                'type' => formatType($p->getType()),
                'default' => formatDefault($p),
            ];
        }
    }

    $methods = [];
    foreach ($rc->getMethods(\ReflectionMethod::IS_PUBLIC) as $m) {
        if ($m->getDeclaringClass()->getName() !== $rc->getName()) {
            continue;
        }
        if (str_starts_with($m->getName(), '__')) {
            continue;
        }
        $params = [];
        foreach ($m->getParameters() as $p) {
            $def = $p->isDefaultValueAvailable() ? ' = ' . formatDefault($p) : '';
            $params[] = formatType($p->getType()) . ' $' . $p->getName() . $def;
        }
        $methods[] = [
            'name' => $m->getName(),
            'static' => $m->isStatic(),
            'signature' => ($m->isStatic() ? 'static ' : '') . $m->getName() . '(' . implode(', ', $params) . '): ' . formatType($m->getReturnType()),
        ];
    }

    $props = [];
    foreach ($rc->getProperties(\ReflectionProperty::IS_PUBLIC) as $prop) {
        if ($prop->getDeclaringClass()->getName() !== $rc->getName()) {
            continue;
        }
        $props[] = [
            'name' => '$' . $prop->getName(),
            'type' => formatType($prop->getType()),
            'readonly' => $prop->isReadOnly(),
        ];
    }

    $cases = [];
    if ($rc->isEnum()) {
        $re = new \ReflectionEnum($fqcn);
        foreach ($re->getCases() as $case) {
            $cases[] = [
                'name' => $case->getName(),
                'value' => $case instanceof \ReflectionEnumBackedCase ? $case->getBackingValue() : null,
            ];
        }
    }

    return [
        'fqcn' => $rc->getName(),
        'shortName' => $rc->getShortName(),
        'kind' => $rc->isInterface() ? 'interface' : ($rc->isEnum() ? 'enum' : ($rc->isAbstract() ? 'abstract' : 'class')),
        'readonly' => $rc->isReadOnly(),
        'parent' => $rc->getParentClass() ? $rc->getParentClass()->getName() : null,
        'interfaces' => $rc->getInterfaceNames(),
        'summary' => docSummary($rc->getDocComment()),
        'constructor' => $ctorParams,
        'properties' => $props,
        'methods' => $methods,
        'cases' => $cases,
    ];
}

/**
 * Find PHP classes under a directory using namespace + class declarations.
 *
 * @return list<string>
 */
function findClassesInDir(string $dir): array
{
    if (!is_dir($dir)) {
        return [];
    }
    $classes = [];
    $it = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($dir));
    foreach ($it as $file) {
        if (!$file instanceof \SplFileInfo || $file->getExtension() !== 'php') {
            continue;
        }
        $src = (string) file_get_contents($file->getPathname());
        if (!preg_match('/^\s*namespace\s+([^;]+);/m', $src, $nsMatch)) {
            continue;
        }
        if (!preg_match('/^\s*(?:final\s+|abstract\s+|readonly\s+)*(?:class|interface|enum)\s+(\w+)/m', $src, $clsMatch)) {
            continue;
        }
        $classes[] = trim($nsMatch[1]) . '\\' . trim($clsMatch[1]);
    }
    sort($classes);
    return $classes;
}

/**
 * Determine package slug from a file path under packages/<pkg>/.
 */
function packageFromPath(?string $filePath): string
{
    if ($filePath === null) {
        return 'unknown';
    }
    if (preg_match('#/packages/([^/]+)/#', $filePath, $m)) {
        return 'php-arazzo/arazzo-' . $m[1];
    }
    return 'unknown';
}

// 1. Packages inventory
$packages = [];
foreach (glob($repo . '/packages/*/composer.json') ?: [] as $composerFile) {
    $data = json_decode((string) file_get_contents($composerFile), true);
    $slug = basename(dirname($composerFile));
    $packages[$slug] = [
        'name' => $data['name'] ?? '',
        'description' => $data['description'] ?? '',
        'php' => $data['require']['php'] ?? '^8.4',
        'namespaces' => array_keys($data['autoload']['psr-4'] ?? []),
        'require' => array_values(array_filter(
            array_keys($data['require'] ?? []),
            static fn (string $k) => str_starts_with($k, 'php-arazzo/')
        )),
    ];
}
ksort($packages);

// 2. All 72 Validation Rules via live ValidationRuleRegistry
$rules = [];
$registry = \Alama\Arazzo\Document\Registries\ValidationRuleRegistry::make();
foreach ($registry->all() as $rule) {
    $rc = new \ReflectionClass($rule);
    $code = $rule->code();
    $phase = 'semantic';
    $attrs = $rc->getAttributes(\Alama\Arazzo\Contracts\Attributes\AsValidationRulePlugin::class);
    if ($attrs !== []) {
        $attr = $attrs[0]->newInstance();
        $phase = $attr->phase->value;
    }
    $severity = 'error';
    if (method_exists($rule, 'defaultSeverity')) {
        $sev = $rule->defaultSeverity();
        $severity = $sev instanceof \BackedEnum ? (string) $sev->value : (string) $sev;
    } else {
        $srcFile = $rc->getFileName();
        if ($srcFile && is_file($srcFile)) {
            $codeSrc = (string) file_get_contents($srcFile);
            $hasWarn = str_contains($codeSrc, '->warning(');
            $hasErr = str_contains($codeSrc, '->error(');
            if ($hasWarn && !$hasErr) {
                $severity = 'warning';
            } elseif ($hasWarn && $hasErr) {
                $severity = 'error/warning';
            }
        }
    }
    $rules[] = [
        'code' => $code,
        'class' => $rc->getShortName(),
        'fqcn' => $rc->getName(),
        'package' => packageFromPath($rc->getFileName() ?: null),
        'phase' => $phase,
        'severity' => $severity,
        'summary' => docSummary($rc->getDocComment()),
    ];
}
usort($rules, static fn (array $a, array $b) => strcmp($a['code'], $b['code']));

// 3. CLI commands via live Symfony Console Application
$cliCommands = [];
$cliGlobalOptions = [];
$appClass = \Alama\Arazzo\Cli\Console\Application::class;
if (class_exists($appClass)) {
    $app = new $appClass();
    foreach ($app->getDefinition()->getOptions() as $opt) {
        $cliGlobalOptions[] = [
            'name' => '--' . $opt->getName(),
            'shortcut' => $opt->getShortcut() ? '-' . $opt->getShortcut() : '',
            'acceptValue' => $opt->acceptValue(),
            'description' => strip_tags($opt->getDescription()),
        ];
    }
    foreach ($app->all() as $name => $cmd) {
        if (in_array($name, ['help', 'list', 'completion', '_complete'], true)) {
            continue;
        }
        $def = $cmd->getDefinition();
        $args = [];
        foreach ($def->getArguments() as $a) {
            $args[] = [
                'name' => $a->getName(),
                'required' => $a->isRequired(),
                'default' => $a->getDefault(),
                'description' => strip_tags($a->getDescription()),
            ];
        }
        $opts = [];
        foreach ($def->getOptions() as $o) {
            $opts[] = [
                'name' => '--' . $o->getName(),
                'shortcut' => $o->getShortcut() ? '-' . $o->getShortcut() : '',
                'acceptValue' => $o->acceptValue(),
                'isArray' => $o->isArray(),
                'default' => $o->getDefault(),
                'description' => strip_tags($o->getDescription()),
            ];
        }
        $cliCommands[$name] = [
            'name' => $name,
            'description' => strip_tags($cmd->getDescription()),
            'arguments' => $args,
            'options' => $opts,
        ];
    }
    ksort($cliCommands);
}

// 4. Policies across packages
$policyClasses = [];
foreach (['document', 'engine', 'protocol-http', 'sources', 'contracts', 'runner'] as $pkg) {
    foreach (findClassesInDir($repo . '/packages/' . $pkg . '/src') as $cls) {
        if (str_ends_with($cls, 'Policy') && class_exists($cls)) {
            $policyClasses[$cls] = describeClass($cls);
        }
    }
}

// 5. PSR-14 Events across runner and expression
$events = [];
foreach (['packages/runner/src/Events', 'packages/expression/src/Criteria/Events'] as $eventDir) {
    foreach (findClassesInDir($repo . '/' . $eventDir) as $cls) {
        if (class_exists($cls)) {
            $events[$cls] = describeClass($cls);
        }
    }
}
ksort($events);

// 6. Exceptions across all packages
$exceptions = [];
foreach (array_keys($packages) as $pkg) {
    foreach (findClassesInDir($repo . '/packages/' . $pkg . '/src') as $cls) {
        if (str_ends_with($cls, 'Exception') && class_exists($cls)) {
            $rc = new \ReflectionClass($cls);
            $exceptions[] = [
                'package' => 'php-arazzo/arazzo-' . $pkg,
                'shortName' => $rc->getShortName(),
                'fqcn' => $rc->getName(),
                'parent' => $rc->getParentClass() ? $rc->getParentClass()->getShortName() : null,
                'isExecutionException' => $rc->implementsInterface(\Alama\Arazzo\Contracts\Exceptions\ArazzoExecutionExceptionInterface::class),
                'summary' => docSummary($rc->getDocComment()),
            ];
        }
    }
}

// 7. Key package surfaces: core, contracts, engine, runner, protocol-http, protocol-soap, protocol-rpc
$surfaces = [];
$targets = [
    'core' => ['packages/core/src'],
    'contracts_attributes' => ['packages/contracts/src/Attributes'],
    'contracts_composition' => ['packages/contracts/src/Composition'],
    'contracts_interfaces' => ['packages/contracts/src/Interfaces'],
    'contracts_discovery' => ['packages/contracts/src/Discovery'],
    'contracts_spec' => ['packages/contracts/src/Spec'],
    'engine_runtime' => ['packages/engine/src/Runtime'],
    'engine_execution' => ['packages/engine/src/Execution'],
    'engine_observability' => ['packages/engine/src/Observability'],
    'runner_root' => ['packages/runner/src'],
    'protocol_http' => ['packages/protocol-http/src'],
    'protocol_soap' => ['packages/protocol-soap/src'],
    'protocol_rpc' => ['packages/protocol-rpc/src'],
];
foreach ($targets as $key => $dirs) {
    $surfaces[$key] = [];
    foreach ($dirs as $rel) {
        foreach (findClassesInDir($repo . '/' . $rel) as $cls) {
            if (class_exists($cls) || interface_exists($cls) || enum_exists($cls)) {
                $surfaces[$key][] = describeClass($cls);
            }
        }
    }
}

// 8. Laravel bridge inspection (static file parsing + config keys so no Laravel app boot needed)
$laravel = [
    'available' => is_dir($laravelRepo),
    'composer' => null,
    'configKeys' => [],
    'classes' => [],
    'migrations' => [],
];
if (is_dir($laravelRepo)) {
    $lComposer = json_decode((string) file_get_contents($laravelRepo . '/composer.json'), true);
    $laravel['composer'] = [
        'name' => $lComposer['name'] ?? '',
        'version' => $lComposer['version'] ?? '',
        'description' => $lComposer['description'] ?? '',
        'providers' => $lComposer['extra']['laravel']['providers'] ?? [],
    ];
    $configFile = $laravelRepo . '/config/arazzo.php';
    if (is_file($configFile)) {
        $laravel['configRaw'] = (string) file_get_contents($configFile);
    }
    foreach (glob($laravelRepo . '/database/migrations/*.php*') ?: [] as $mig) {
        $laravel['migrations'][] = basename($mig);
    }
    $laravel['classes'] = findClassesInDir($laravelRepo . '/src');
}

// 9. Curated docs/generated inventory
$generatedSummary = [];
$curatedGenerated = [
    'cli-reference.md',
    'validator-rules.md',
    'events.md',
    'exceptions.md',
    'document-model.md',
    'expression-ast.md',
    'extension-points.md',
    'contracts.md',
    'package-contracts.md',
    'state-machine.md',
    'pipeline-flow.md',
    'observability.md',
    'failure-modes.md',
    'security-surface.md',
];
foreach ($curatedGenerated as $file) {
    $p = $repo . '/docs/generated/' . $file;
    $generatedSummary[$file] = [
        'exists' => is_file($p),
        'bytes' => is_file($p) ? filesize($p) : 0,
    ];
}

$result = [
    'extractedAt' => gmdate('c'),
    'phpVersion' => PHP_VERSION,
    'packageCount' => count($packages),
    'ruleCount' => count($rules),
    'cliCommandCount' => count($cliCommands),
    'eventCount' => count($events),
    'exceptionCount' => count($exceptions),
    'packages' => $packages,
    'rules' => $rules,
    'cli' => [
        'globalOptions' => $cliGlobalOptions,
        'commands' => $cliCommands,
    ],
    'policies' => $policyClasses,
    'events' => $events,
    'exceptions' => $exceptions,
    'surfaces' => $surfaces,
    'laravel' => $laravel,
    'curatedGenerated' => $generatedSummary,
];

$json = json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;
if ($outPath !== null) {
    file_put_contents($outPath, $json);
    fwrite(STDOUT, "Extracted reference snapshot to {$outPath}: {$result['packageCount']} packages, {$result['ruleCount']} rules, {$result['cliCommandCount']} CLI commands, {$result['eventCount']} events, {$result['exceptionCount']} exceptions.\n");
} else {
    echo $json;
}
