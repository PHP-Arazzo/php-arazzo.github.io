import classMap from '@site/src/data/class-source-map.json';

const FQCN_KEYS = Object.keys(classMap.fqcn);
const DIR_KEYS = Object.keys(classMap.dirs);

function toBlobUrl(encoded) {
  const idx = encoded.indexOf(':');
  const repoKey = encoded.slice(0, idx);
  const relPath = encoded.slice(idx + 1);
  return `${classMap.repos[repoKey]}/blob/main/${relPath}`;
}

function toTreeUrl(encoded) {
  const idx = encoded.indexOf(':');
  const repoKey = encoded.slice(0, idx);
  const relPath = encoded.slice(idx + 1);
  return `${classMap.repos[repoKey]}/tree/main/${relPath}`;
}

/**
 * Resolves an inline code token (FQCN, short class name, #[Attribute], Scope::Class,
 * relative namespace, or namespace wildcard) to its GitHub `main` source URL.
 */
export function resolveClassSource(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(' ') || trimmed.includes('(') || trimmed.includes('/')) {
    return null;
  }

  const clean = trimmed.replace(/^#\[([^\]]+)\]$/, '$1').replace(/^\\+/, '');

  // 1. Exact FQCN
  if (classMap.fqcn[clean]) {
    return {
      url: toBlobUrl(classMap.fqcn[clean]),
      label: clean,
    };
  }

  // 2. Namespace wildcard directory: Alama\Arazzo\Runtime\Telemetry\*
  if (clean.endsWith('\\*')) {
    const ns = clean.slice(0, -2);
    if (classMap.dirs[ns]) {
      return {
        url: toTreeUrl(classMap.dirs[ns]),
        label: ns,
      };
    }
    return null;
  }

  // 3. Concise Scope::Symbol or Scope::Namespace syntax (e.g. Runtime::RetryPolicy, Runtime::Telemetry)
  if (clean.includes('::')) {
    const parts = clean.split('::');
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    const [scope, target] = parts;

    if (classMap.short[target]) {
      const fqcn = classMap.short[target];
      if (fqcn.includes(`\\${scope}\\`) || fqcn.startsWith(`Alama\\Arazzo\\${scope}\\`)) {
        return {
          url: toBlobUrl(classMap.fqcn[fqcn]),
          label: fqcn,
        };
      }
    }
    const scopedClassHits = FQCN_KEYS.filter(
      (k) => k.endsWith(`\\${target}`) && k.includes(`\\${scope}\\`),
    );
    if (scopedClassHits.length === 1) {
      const fqcn = scopedClassHits[0];
      return {
        url: toBlobUrl(classMap.fqcn[fqcn]),
        label: fqcn,
      };
    }

    const dirHits = DIR_KEYS.filter((ns) => ns.endsWith(`\\${scope}\\${target}`));
    if (dirHits.length === 1) {
      const ns = dirHits[0];
      return {
        url: toTreeUrl(classMap.dirs[ns]),
        label: ns,
      };
    }
    return null;
  }

  // 4. Partial relative namespace (e.g. Spec\ArazzoDocument, Data\EvaluationContext)
  if (clean.includes('\\')) {
    const suffix = `\\${clean}`;
    const hits = FQCN_KEYS.filter((k) => k.endsWith(suffix));
    if (hits.length === 1) {
      const fqcn = hits[0];
      return {
        url: toBlobUrl(classMap.fqcn[fqcn]),
        label: fqcn,
      };
    }
    return null;
  }

  // 5. Unambiguous short class / interface / enum / attribute name
  if (classMap.short[clean]) {
    const fqcn = classMap.short[clean];
    return {
      url: toBlobUrl(classMap.fqcn[fqcn]),
      label: fqcn,
    };
  }

  return null;
}

/**
 * Parses PHP `use` statements in a fenced code block into a map of local alias/class name -> FQCN.
 */
export function parsePhpImports(code) {
  const imports = Object.create(null);
  if (typeof code !== 'string' || !code.includes('use ')) return imports;

  // Group imports: use Alama\Arazzo\Foo\{Bar, Baz as Qux};
  for (const match of code.matchAll(
    /^\s*use\s+\\?(Alama\\Arazzo\\[A-Za-z0-9_\\]+)\\\{([^}]+)\}\s*;/gm,
  )) {
    const prefix = match[1].replace(/\\+$/, '');
    for (const part of match[2].split(',')) {
      const item = part.trim();
      if (!item) continue;
      const aliasMatch = item.match(/^([A-Za-z0-9_\\]+)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?$/);
      if (!aliasMatch) continue;
      const fqcn = `${prefix}\\${aliasMatch[1].replace(/^\\+/, '')}`;
      const localName = aliasMatch[2] || fqcn.split('\\').pop();
      imports[localName] = fqcn;
    }
  }

  // Single imports: use Alama\Arazzo\Document\Document [as Alias];
  for (const match of code.matchAll(
    /^\s*use\s+\\?(Alama\\Arazzo\\[A-Za-z0-9_\\]+)(?:\s+as\s+([A-Za-z_][A-Za-z0-9_]*))?\s*;/gm,
  )) {
    const fqcn = match[1];
    const localName = match[2] || fqcn.split('\\').pop();
    imports[localName] = fqcn;
  }

  return imports;
}

/**
 * Resolves a class token inside a PHP code block, preferring exact `use` imports from the block.
 */
export function resolvePhpCodeToken(raw, phpImports) {
  const clean = typeof raw === 'string' ? raw.trim().replace(/^\\+/, '') : '';
  if (!clean) return null;

  if (phpImports && phpImports[clean]) {
    const importedFqcn = phpImports[clean];
    if (classMap.fqcn[importedFqcn]) {
      return {
        url: toBlobUrl(classMap.fqcn[importedFqcn]),
        label: importedFqcn,
      };
    }
  }

  return resolveClassSource(clean);
}
