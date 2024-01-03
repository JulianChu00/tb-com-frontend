/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-02 11:08:07
 * @LastEditTime: 2024-01-03 10:28:05
 */
import React, { useEffect, useState } from 'react';
import { Modal, Spin, message, Descriptions } from 'antd';
import { getPageUrl } from '@/services/Common';
import Iframe from '@/components/Iframe';
import moment from 'moment';

export default function WarnDetail(props: any) {
  const { visible, setVisible, curRow } = props;
  const handleCancel = () => {
    setVisible(false);
  };
  const [src, setSrc] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setLoading(true);
    getPageUrl({
      pageType: '4',
      transportOrderNo: curRow.transportOrderNo,
      startTime: moment(curRow.createTime).subtract(5, 'days').format('YYYY-MM-DD 00:00:00'),
      endTime: moment(curRow.createTime).add(5, 'days').format('YYYY-MM-DD 23:59:59'),
    })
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
    <Modal title="详情" visible={visible} footer={null} onCancel={handleCancel} width={1400}>
      <div style={{ height: 800, overflow: 'auto' }}>
        <Spin spinning={loading}>
          <Iframe extraHeight={0} src={src} onLoad={() => setLoading(false)} />
        </Spin>
      </div>
    </Modal>
  );
}
