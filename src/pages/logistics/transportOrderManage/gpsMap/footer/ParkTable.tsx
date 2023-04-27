/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 15:26:38
 * @LastEditTime: 2023-04-27 15:27:16
 */
import { Table } from 'antd';
import React from 'react';

export default function ParkTable(props: any) {
  const { dataSource } = props;
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      render: (text: string) => {},
    },
    {
      title: '停车时长',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '停车开始时间',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '停车结束时间',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '停车位置',
      dataIndex: 'address',
      key: 'address',
    },
  ];
  return <Table dataSource={dataSource} columns={columns} />;
}
