//订单信息
import React from 'react';
import { Divider } from 'antd';
import { history } from 'umi';

import ReadInfo from './ReadInfo';
import ReadTableInfo from './ReadTableInfo';
import TransportNodeTable from './TransportNodeTable';
interface OrderProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const Index: React.FC<OrderProps> = (props: any) => {
  const { detailInfo } = props;
  const orderInfo = detailInfo.orderInfo || {};
  const salesOrderList = detailInfo.salesOrderList || [];
  const transportColdChainNodeList = detailInfo.transportColdChainNodeList || [];
  const toOrderDetail = () => {
    history.push({
      pathname: '/logistics/coldOrder/coldDispatch',
      query: { orderNo: orderInfo.orderNo },
    });
  };
  return (
    <>
      <Divider>
        <div>
          订单编号：
          <span
            style={{
              color: 'rgb(44, 101, 247)',
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
            onClick={toOrderDetail}
          >
            {orderInfo.orderNo}
          </span>
        </div>
      </Divider>
      {/* 调度信息查看 */}
      <>
        <ReadInfo orderInfo={orderInfo} />
        <TransportNodeTable transportColdChainNodeList={transportColdChainNodeList} />
        <ReadTableInfo salesOrderList={salesOrderList} />
      </>
    </>
  );
};
Index.defaultProps = {
  detailInfo: {},
};

export default Index;
