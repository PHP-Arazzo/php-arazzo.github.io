import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {useAnchorTargetClassName} from '@docusaurus/theme-common';
import {InsideLinkContext} from '../LinkContext';

export default function MDXA(props) {
  const anchorTargetClassName = useAnchorTargetClassName(props.id);
  return (
    <InsideLinkContext.Provider value={true}>
      <Link {...props} className={clsx(anchorTargetClassName, props.className)} />
    </InsideLinkContext.Provider>
  );
}
