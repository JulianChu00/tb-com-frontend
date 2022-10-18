import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { useModel } from 'umi';
import { iframeSrcObj } from '@/utils/common';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState;
  const src = `${iframeSrcObj.transport}&fine_username=${currentUser.user.userName}`;

  return <Iframe src={src} />;
}
