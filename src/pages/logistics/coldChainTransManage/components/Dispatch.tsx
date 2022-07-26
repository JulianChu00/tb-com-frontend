//调度信息
import React from 'react'
import { Table, Divider } from 'antd';

interface DispatchProps {
    detailInfo: object;
  }
const CarrierMsg: React.FC<DispatchProps> = (props: any) => {
    const dataSource = [
        {
            key: '1',
            name: '凯高物流',
            carId: '苏AD3897',
            person: '胡允',
            phone:'18776546573',
            remark:'备注1'
        },
        {
            key: '2',
            name: '德邦物流',
            carId: '苏AD9997',
            person: '张三',
            phone:'18232546865',
            remark:'备注2'
        },
    ];
    const { detailInfo} = props;
    const orderInfo = detailInfo.orderInfo || {};
    const columns = [
        {
            title: '承运商',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '车牌号',
            dataIndex: 'carId',
            key: 'carId',
        },
        {
            title: '驾驶员',
            dataIndex: 'person',
            key: 'person',
        },
        {
            title: '联系方式',
            dataIndex: 'phone',
            key: 'phone',
        },
        {
            title: '备注说明',
            dataIndex: 'remark',
            key: 'remark',
        },
    ];
    return (
      <>
        <Divider dashed>调度信息</Divider>
        <Table
            dataSource={dataSource}
            columns={columns}
            pagination={false}
            size='small'
            bordered
        />
      </>
    )
}
CarrierMsg.defaultProps = {
    detailInfo: {},
  };
  
  export default CarrierMsg;