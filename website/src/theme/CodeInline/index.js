import React, {useContext} from 'react';
import classMap from '@site/src/data/class-source-map.json';
import {InsideLinkContext} from '@site/src/theme/MDXComponents/LinkContext';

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

function resolveClassSource(raw) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(' ') || trimmed.includes('(') || trimmed.includes('/')) {
    return null;
  }

  // Attribute syntax: #[AsProtocolPlugin]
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

    // Match class first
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

    // Match namespace directory (e.g. Runtime::Telemetry, Contracts::Attributes)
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

export default function CodeInline(props) {
  const insideLink = useContext(InsideLinkContext);
  const text = typeof props.children === 'string' ? props.children : null;
  const resolved = !insideLink && text ? resolveClassSource(text) : null;

  if (!resolved) {
    return <code {...props} />;
  }

  return (
    <a
      href={resolved.url}
      target="_blank"
      rel="noopener noreferrer"
      className="class-source-link"
      title={`View ${resolved.label} source on GitHub (main)`}
    >
      <code {...props} />
    </a>
  );
}
