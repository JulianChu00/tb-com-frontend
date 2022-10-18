import React from 'react';
import Iframe from '@/components/Iframe/index';
import { iframeSrcObj } from '@/utils/common';

export default function Index() {
  return <Iframe src={iframeSrcObj.transport} />;
}
