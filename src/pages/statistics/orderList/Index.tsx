import React, { useEffect, useState } from 'react';
import Iframe from '@/components/Iframe/index';
import { getConfigKey } from '@/services/Common';
import { iframeSrcObj } from '@/utils/common';
import { useModel } from 'umi';

export default function Index() {
  const { initialState } = useModel('@@initialState');
  const { currentUser } = initialState;
  const [src, setSrc] = useState('');
  useEffect(() => {
    getConfigKey({ configKey: 'statistics.dispatchtimeliness.time' }).then((res: any) => {
      console.log(res);
      if (res.code == 200) {
        setSrc(
          `${iframeSrcObj.order}&fine_username=${currentUser.user.userName}&diaodu_time=${
            res.msg || 12
          }`,
        );
      }
    });
  }, []);

  return <Iframe src={src} />;
}
