/*
 * @fileTile: 冷链调度-车辆表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:36:27
 * @LastEditTime: 2022-08-04 14:35:30
 */
import React, { useEffect } from 'react'
import { Table, Divider, Input } from 'antd'
export default function CarTable(props: any) {
  const { orderVehicleList, updateOrderDetail } = props;

  useEffect(() => {
    let new_orderVehicleList = orderVehicleList.map((it: any) => {
      return {
        ...it,
        isEdit: true
      }
    })
    updateOrderDetail(new_orderVehicleList, 'orderVehicleList')
  }, [])
  const columns = [
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
      render: (text: string, record: any) => {
        const { isEdit } = record;
        if (isEdit) {
          return <Input value={record.carrierName} />
        }
        return <span>{text}</span>
      }
    },
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
      render: (text: string, record: any) => {
        const { isEdit } = record;
        if (isEdit) {
          return <Input value={record.carrierName} />
        }
        return <span>{text}</span>
      }
    },
    {
      title: '驾驶员',
      dataIndex: 'driverName',
      key: 'driverName',
      render: (text: string, record: any) => {
        const { isEdit } = record;
        if (isEdit) {
          return <Input value={record.carrierName} />
        }
        return <span>{text}</span>
      }
    },
    {
      title: '联系方式',
      dataIndex: 'telephone',
      key: 'telephone',
      render: (text: string, record: any) => {
        const { isEdit } = record;
        if (isEdit) {
          return <Input value={record.carrierName} />
        }
        return <span>{text}</span>
      }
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
      render: (text: string, record: any) => {
        const { isEdit } = record;
        if (isEdit) {
          return <Input value={record.carrierName} />
        }
        return <span>{text}</span>
      }
    },
  ];

  return <>
    <Divider dashed style={{ fontSize: '20px', fontWeight: 'bold' }}>调度信息</Divider>
    <Table dataSource={orderVehicleList} rowKey='id' columns={columns} pagination={false} />
  </>
}
