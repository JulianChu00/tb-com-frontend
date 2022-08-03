/*
 * @fileTile: 冷链调度-车辆表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:36:27
 * @LastEditTime: 2022-08-03 13:59:29
 */
import React from 'react'
import { Table, Divider } from 'antd'
export default function CarTable(props: any) {
  const { orderVehicleList } = props;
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
      title: '运输单',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
    },
  ];

  return <>
    <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>调度信息</Divider>
    <Table dataSource={orderVehicleList} rowKey='id' columns={columns} pagination={false} />
  </>
}
