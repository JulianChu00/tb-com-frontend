import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { getConfigKey } from '@/services/Common';

export default function Index() {
  const [dispatchtime, setDispatchtime] = useState('12');
  useEffect(() => {
    getConfigKey({ configKey: 'statistics.dispatchtimeliness.time' }).then((res: any) => {
      console.log(res);
      if (res.code == 200) {
        setDispatchtime(res.msg);
      }
    });
  }, []);

  return <Iframe src={'http://10.35.2.70:8081/#/login'} />;
}
