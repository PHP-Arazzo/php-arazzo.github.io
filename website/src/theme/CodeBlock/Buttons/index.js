/**
 * Swizzled copy of @docusaurus/theme-classic CodeBlock/Buttons that inserts the
 * PlaygroundButton alongside the native Wrap and Copy buttons.
 */
import React from 'react';
import clsx from 'clsx';
import BrowserOnly from '@docusaurus/BrowserOnly';
import WordWrapButton from '@theme/CodeBlock/Buttons/WordWrapButton';
import CopyButton from '@theme/CodeBlock/Buttons/CopyButton';
import PlaygroundButton from './PlaygroundButton';
import styles from './styles.module.css';

export default function CodeBlockButtons({className}) {
  return (
    <BrowserOnly>
      {() => (
        <div className={clsx(className, styles.buttonGroup)}>
          <PlaygroundButton />
          <WordWrapButton />
          <CopyButton />
        </div>
      )}
    </BrowserOnly>
  );
}
