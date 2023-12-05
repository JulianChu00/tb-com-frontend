import React from 'react';
import Iframe from '@/components/Iframe/index';
import { iframeSrcObj } from '@/utils/iframeUrl';
import { useModel } from 'umi';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  return <Iframe src={iframeSrcObj.transport + currentUser?.userName} />;
}
