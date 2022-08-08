//调度信息
import React from 'react';
import { Table, Divider } from 'antd';

interface DispatchProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const CarrierMsg: React.FC<DispatchProps> = (props: any) => {
  const { detailInfo } = props;
  const orderVehicleList = detailInfo.orderVehicleList || [];
  const columns = [
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
    },
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
    },
    {
      title: '驾驶员',
      dataIndex: 'driverName',
      key: 'driverName',
    },
    {
      title: '联系方式',
      dataIndex: 'telephone',
      key: 'telephone',
    },
    {
      title: '备注说明',
      dataIndex: 'remarks',
      key: 'remarks',
    },
  ];
  return (
    <>
      <Divider>调度信息</Divider>
      <Table
        dataSource={orderVehicleList}
        columns={columns}
        pagination={false}
        size="small"
        bordered
      />
    </>
  );
};
CarrierMsg.defaultProps = {
  detailInfo: {},
};

export default CarrierMsg;
