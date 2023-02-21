import React from 'react';
import Iframe from '@/components/Iframe/index';
import { iframeSrcObj } from '@/utils/iframeUrl';

export default function Index() {
  return <Iframe src={iframeSrcObj.transport} />;
}
