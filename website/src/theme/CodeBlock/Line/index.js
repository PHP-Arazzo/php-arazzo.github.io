import React, {useMemo} from 'react';
import clsx from 'clsx';
import {useCodeBlockContext} from '@docusaurus/theme-common/internal';
import LineToken from '@theme/CodeBlock/Line/Token';
import {
  parsePhpImports,
  resolvePhpCodeToken,
} from '@site/src/utils/classSourceResolver';
import styles from './styles.module.css';

function LineBreak() {
  return <br />;
}

function fixLineBreak(line) {
  const singleLineBreakToken =
    line.length === 1 && line[0].content === '\n' ? line[0] : undefined;
  if (singleLineBreakToken) {
    return [{...singleLineBreakToken, content: ''}];
  }
  return line;
}

function isTokenType(token, typeName) {
  return Array.isArray(token?.types) && token.types.includes(typeName);
}

function isSkippablePhpToken(token) {
  return (
    isTokenType(token, 'comment') ||
    isTokenType(token, 'string') ||
    isTokenType(token, 'variable')
  );
}

function renderToken(line, token, key, getTokenProps) {
  const tokenProps = getTokenProps({token});
  return (
    <LineToken key={key} {...tokenProps} line={line} token={token}>
      {tokenProps.children}
    </LineToken>
  );
}

function renderPhpLineTokens(line, getTokenProps, phpImports) {
  const out = [];
  let i = 0;

  while (i < line.length) {
    const token = line[i];

    // 1. Group `use Alama\Arazzo\...` package tokens into a single clickable FQCN link
    if (isTokenType(token, 'package') && !isSkippablePhpToken(token)) {
      let j = i;
      let joined = '';
      while (j < line.length && isTokenType(line[j], 'package')) {
        joined += line[j].content;
        j++;
      }
      const resolved = resolvePhpCodeToken(joined, phpImports);
      if (resolved) {
        const inner = [];
        for (let k = i; k < j; k++) {
          inner.push(renderToken(line, line[k], k, getTokenProps));
        }
        out.push(
          <a
            key={`pkg-${i}`}
            href={resolved.url}
            target="_blank"
            rel="noopener noreferrer"
            className="code-class-link"
            title={`View ${resolved.label} source on GitHub (main)`}
          >
            {inner}
          </a>,
        );
        i = j;
        continue;
      }
    }

    // 2. Link class-name tokens (Document::make(), new RetryPolicy(), #[AsProtocolPlugin], type hints)
    if (isTokenType(token, 'class-name') && !isSkippablePhpToken(token)) {
      let j = i;
      let joined = '';
      while (j < line.length && isTokenType(line[j], 'class-name')) {
        joined += line[j].content;
        j++;
      }
      const resolved = resolvePhpCodeToken(joined, phpImports);
      if (resolved) {
        const inner = [];
        for (let k = i; k < j; k++) {
          inner.push(renderToken(line, line[k], k, getTokenProps));
        }
        out.push(
          <a
            key={`cls-${i}`}
            href={resolved.url}
            target="_blank"
            rel="noopener noreferrer"
            className="code-class-link"
            title={`View ${resolved.label} source on GitHub (main)`}
          >
            {inner}
          </a>,
        );
        i = j;
        continue;
      }
    }

    out.push(renderToken(line, token, i, getTokenProps));
    i++;
  }

  return out;
}

export default function CodeBlockLine({
  line: lineProp,
  classNames,
  showLineNumbers,
  getLineProps,
  getTokenProps,
}) {
  const {metadata} = useCodeBlockContext();
  const isPhp = metadata?.language === 'php';
  const phpImports = useMemo(
    () => (isPhp ? parsePhpImports(metadata?.code) : null),
    [isPhp, metadata?.code],
  );

  const line = fixLineBreak(lineProp);
  const lineProps = getLineProps({
    line,
    className: clsx(classNames, showLineNumbers && styles.codeLine),
  });

  const lineTokens = isPhp
    ? renderPhpLineTokens(line, getTokenProps, phpImports)
    : line.map((token, key) => renderToken(line, token, key, getTokenProps));

  return (
    <div {...lineProps}>
      {showLineNumbers ? (
        <>
          <span className={styles.codeLineNumber} />
          <span className={styles.codeLineContent}>{lineTokens}</span>
        </>
      ) : (
        lineTokens
      )}
      <LineBreak />
    </div>
  );
}
