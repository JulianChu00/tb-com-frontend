/*
 * @fileTile: 冷链调度-车辆表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:36:27
 * @LastEditTime: 2022-08-01 14:13:06
 */
import React from 'react'
import { Table, Divider } from 'antd'
export default function CarTable(props: any) {
  const { schedulingInfoList } = props;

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
      title: '运输单',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
    },
    {
      title: '备注说明',
      dataIndex: 'remarks',
      key: 'remarks',
    },
  ];

  return <>
    <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>调度信息</Divider>
    <Table dataSource={schedulingInfoList} columns={columns} pagination={false} />
  </>
}
