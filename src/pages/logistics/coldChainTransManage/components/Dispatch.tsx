//调度信息
import React from 'react'
import { Table, Divider } from 'antd';

interface DispatchProps {
    detailInfo: object;
    updateData: (value: any, key: string) => void;
}
const CarrierMsg: React.FC<DispatchProps> = (props: any) => {
    const { detailInfo} = props;
    const schedulingInfoList = detailInfo.schedulingInfoList || [];
    const columns = [
        {
            title: '承运商',
            dataIndex: 'carrier',
            key: 'carrier',
        },
        {
            title: '车牌号',
            dataIndex: 'plateNumber',
            key: 'plateNumber',
        },
        {
            title: '驾驶员',
            dataIndex: 'driverName',
            key: 'driverName',
        },
        {
            title: '联系方式',
            dataIndex: 'mobilePhone',
            key: 'mobilePhone',
        },
        {
            title: '备注说明',
            dataIndex: 'remarks',
            key: 'remarks',
        },
    ];
    return (
      <>
        <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>调度信息</Divider>
        <Table
            dataSource={schedulingInfoList}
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