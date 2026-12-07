import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useDoc} from '@docusaurus/plugin-content-docs/client';

const MODE_META = {
  tutorial: {
    label: 'Tutorial',
    summary: 'Learning-oriented walkthrough',
  },
  'how-to': {
    label: 'How-To Guide',
    summary: 'Task-oriented recipe',
  },
  reference: {
    label: 'Reference',
    summary: 'Authoritative specification and API lookup',
  },
  explanation: {
    label: 'Explanation',
    summary: 'Architecture and design concepts',
  },
  tool: {
    label: 'Interactive Tool',
    summary: 'Live browser sandbox',
  },
};

export default function ContentWrapper(props) {
  const {frontMatter} = useDoc();
  const mode = typeof frontMatter?.diataxis === 'string' ? frontMatter.diataxis.toLowerCase() : null;
  const meta = mode ? MODE_META[mode] : null;

  return (
    <>
      {meta && (
        <div className={`diataxis-bar diataxis-bar--${mode}`} data-diataxis={mode}>
          <span className="diataxis-pill">{meta.label}</span>
          <span className="diataxis-summary">{meta.summary}</span>
        </div>
      )}
      <Content {...props} />
    </>
  );
}
