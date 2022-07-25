/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2022-07-14 11:49:47
 */

import React from 'react';
import { Table, Checkbox } from 'antd';
import { MinusSquareOutlined } from '@ant-design/icons';
export default function DispatchTableDetail(props: any) {
  const { detailInfo } = props;
  const dataSource = detailInfo.transportOrderNode;

  const columns = [
    {
      title: '序号',
      dataIndex: 'nodeSort',
      key: 'nodeSort',
      align: 'center',
    },
    {
      title: '信息',
      name: 'key',
      align: 'center',
      render: (text, row) => {
        return <span>{row.nodeSort}</span>;
      },
    },
    {
      title: '起点',
      dataIndex: 'aa',
      key: 'aa',
      align: 'center',
    },
    {
      title: '采样点',
      dataIndex: 'address',
      key: 'address',
      align: 'center',
    },
    {
      title: '洗消点',
      dataIndex: '111',
      key: '111',
      align: 'center',
    },
    {
      title: '装货点',
      dataIndex: '222',
      key: '222',
      align: 'center',
      render: () => {
        return <span style={{ color: '#1890ff', textDecorationLine: 'underline' }}>图片1.jpg</span>;
      },
    },
    {
      title: '卸货点',
      dataIndex: '333',
      key: '333',
      align: 'center',
    },
    {
      title: '终点',
      dataIndex: '333',
      key: '333',
      align: 'center',
    },
    {
      title: '备注说明',
      dataIndex: '333',
      key: '333',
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
