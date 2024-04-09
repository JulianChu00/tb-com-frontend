/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-08 14:50:19
 * @LastEditTime: 2024-04-08 15:41:15
 */
import React from 'react';
import { Table } from 'antd';
export default function NodeTable() {
  const dataSource = [
    {
      key: '1',
      name: '胡彦斌',
      age: 32,
      address: '西湖区湖底公园1号',
    },
    {
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
    },
  ];

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '信息',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '时间',
      dataIndex: 'age',
      key: 'age',
    },
    {
      title: '地点',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '码表里程（KM）',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '货物信息',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '附件',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '其他',
      dataIndex: 'address',
      key: 'address',
    },
  ];

  return <Table dataSource={dataSource} columns={columns} pagination={false} style={{marginTop:15}}/>;
}
