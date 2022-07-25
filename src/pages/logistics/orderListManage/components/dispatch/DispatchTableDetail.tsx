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
      dataIndex: 'nodeName',
      name: 'nodeName',
      align: 'center',
    },
    {
      title: '地址',
      dataIndex: 'addressValue',
      key: 'addressValue',
      align: 'center',
    },
    {
      title: '时间',
      dataIndex: 'timeValue',
      key: 'timeValue',
      align: 'center',
    },
    {
      title: '里程',
      dataIndex: '111',
      key: '111',
      align: 'center',
    },
    {
      title: '附件',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      render: () => {
        return <span style={{ color: '#1890ff', textDecorationLine: 'underline' }}>图片1.jpg</span>;
      },
    },
    {
      title: '其他',
      dataIndex: 'otherValue',
      key: 'otherValue',
      align: 'center',
    },
  ];
  return (
    <Table
      style={{ marginTop: 24 }}
      dataSource={dataSource}
      columns={columns}
      rowKey="id"
      pagination={false}
      size="small"
      bordered
    />
  );
}
