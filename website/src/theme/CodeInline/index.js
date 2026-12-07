import React, {useContext} from 'react';
import {resolveClassSource} from '@site/src/utils/classSourceResolver';
import {InsideLinkContext} from '@site/src/theme/MDXComponents/LinkContext';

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
