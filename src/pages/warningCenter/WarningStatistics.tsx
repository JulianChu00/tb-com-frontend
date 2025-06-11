import Iframe from '@/components/Iframe';
import { getPageUrl } from '@/services/Common';
import { message, Spin } from 'antd';
import React, { useEffect, useState } from 'react';

const WarningStatistics = () => {
  const [src, setSrc] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    getPageUrl({ pageType: '10' })
      .then((res: any) => {
        if (res.code != 200) {
          setLoading(false);
          message.error(res.msg || '获取页面链接失败');
          return;
        }
        setSrc(res.data || '');
      })
      .catch((err) => {
        setLoading(false);
        message.error(err || '获取页面链接失败');
      });
  }, []);

  return (
    <Spin spinning={loading}>
      <Iframe extraHeight={0} src={src} onLoad={() => setLoading(false)} />
    </Spin>
  );
};

export default WarningStatistics;
