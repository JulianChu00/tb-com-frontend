import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { getConfigKey } from '@/services/Common';
import { iframeSrcObj } from '@/utils/iframeUrl';

export default function Index() {
  const [src, setSrc] = useState('');
  useEffect(() => {
    getConfigKey({ configKey: 'statistics.dispatchtimeliness.time' }).then((res: any) => {
      if (res.code == 200) {
        setSrc(`${iframeSrcObj.order}&diaodu_time=${res.msg || 12}`);
      }
    });
  }, []);

  return <Iframe src={src} />;
}
