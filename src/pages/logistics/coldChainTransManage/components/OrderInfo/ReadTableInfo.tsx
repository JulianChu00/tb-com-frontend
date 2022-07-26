//订单信息--下半部分
import React from 'react';
import { Table, Checkbox } from 'antd';

export default function DispatchTableDetail() {
  const dataSource = [
    {
      key: '1',
      name: '丁曼荣',
      goodsTime:'2022-01-18 04:13',
      address: '西湖区湖底公园1号',
      goodsType:'小排',
      num:1,
      weight:20,
      status:'进行中',
      dropTime:'2022-02-01 14:44',
      lu:368,
      information:'图片1.jpg',
      remark:'拒绝收货'
    },
    {
      key: '2',
      name: '李淑一',
      goodsTime:'2022-06-18 04:13',
      address: '江苏省南京市',
      goodsType:'小排',
      num:1,
      weight:20,
      status:'异常',
      dropTime:'2022-02-01 14:44',
      lu:38,
      information:'图片2.jpg',
      remark:'拒绝收货'
    },
    {
      key: '3',
      name: '段文唯',
      goodsTime:'2022-06-18 04:13',
      address: '山西省',
      goodsType:'小排',
      num:1,
      weight:20,
      status:'已送达',
      dropTime:'2022-02-01 14:44',
      lu:368,
      information:'图片3.jpg',
      remark:'拒绝收货'
    },
  ];
  
  const columns = [
    {
      title: '客户姓名',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      onCell: ((record: any)=>{
        return { style:{backgroundColor:'rgba(252, 202, 0, 0.37)'}}}
      ),
    },
    {
      title: '客户要求到货时间',
      dataIndex: 'goodsTime',
      name: 'goodsTime',
      align: 'center',
    },
    {
      title: '卸货地点',
      dataIndex: 'address',
      key: 'address',
      align: 'center',
    },
    {
      title: '货物类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      align: 'center',
    },
    {
      title: '数量',
      dataIndex: 'num',
      key: 'num',
      align: 'center',
    },
    {
      title: '重量（KG）',
      dataIndex: 'weight',
      key: 'weight',
      align: 'center',
    },
    {
      title: '卸货状态',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (text: string,record: any) => {
        return <span style={{color: record.status=='异常'?'red':record.status=='进行中'?'blue':'none'}}>{text}</span>
      }
    },
    {
      title: '卸货时间',
      dataIndex: 'dropTime',
      key: 'dropTime',
      align: 'center',
    },
    {
      title: '里程（KM）',
      dataIndex: 'lu',
      key: 'lu',
      align: 'center',
    },
    {
      title: '客户确认信息',
      dataIndex: '222',
      key: '222',
      align: 'center',
      render: () => {
        return <span style={{ color: '#1890ff', textDecorationLine: 'underline' }}>图片1.jpg</span>;
      },
    },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
    },
  ];
  return (
    <Table
      style={{ marginTop: 24 }}
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      size="small"
      bordered
    />
  );
}