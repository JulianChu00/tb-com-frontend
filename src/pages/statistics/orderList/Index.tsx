import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { getConfigKey } from '@/services/Common';
import { iframeSrcObj } from '@/utils/iframeUrl';
import { useModel } from 'umi';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const [src, setSrc] = useState('');
  useEffect(() => {
    getConfigKey({ configKey: 'statistics.dispatchtimeliness.time' }).then((res: any) => {
      if (res.code == 200) {
        setSrc(`${iframeSrcObj.order}${currentUser?.userName}&diaodu_time=${res.msg || 12}`);
      }
    });
  }, []);

  return <Iframe src={src} />;
}
