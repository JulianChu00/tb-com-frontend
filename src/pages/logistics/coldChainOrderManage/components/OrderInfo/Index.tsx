//订单信息
import React from 'react';
import { Divider } from 'antd';

import ReadInfo from './ReadInfo';
import ReadTableInfo from './ReadTableInfo';
export default function Index(props: any) {
  const { from } = props;
  return (
    <>
      <Divider dashed>订单信息</Divider>
      {/* 调度信息查看 */}
        <>
            <ReadInfo {...props} />
            <ReadTableInfo {...props} />
        </>
    </>
  );
}
