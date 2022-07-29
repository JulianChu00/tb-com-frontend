//订单信息
import React from 'react';
import { Divider } from 'antd';

import ReadInfo from './ReadInfo';
import ReadTableInfo from './ReadTableInfo';
interface OrderProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const Index: React.FC<OrderProps> = (props: any) => {
  const { detailInfo} = props;
  const orderInfo = detailInfo.orderInfo || {};
  const orderDetailList = detailInfo.orderDetailList || [];
  return (
    <>
      <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>订单信息</Divider>
      {/* 调度信息查看 */}
        <>
            <ReadInfo orderInfo={orderInfo}/>
            <ReadTableInfo orderDetailList={orderDetailList} />
        </>
    </>
  );
}
Index.defaultProps = {
  detailInfo: {},
};

export default Index;
