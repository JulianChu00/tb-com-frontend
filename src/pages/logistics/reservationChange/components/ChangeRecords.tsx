/*
 * @fileTile:
 * @Description: 预订单变动记录查看
 * @Autor: zsf
 * @Date: 2023-07-27 14:32:42
 * @LastEditTime: 2023-07-27 14:42:54
 */
import React from 'react';
import { Button, Modal, Table } from 'antd';
export default function ChangeRecords(props: any) {
  const { changeVisible, setChangeVisible } = props;
  const handleCancel = () => {
    setChangeVisible(false);
  };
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
      dataIndex: 'key',
      key: 'key',
      width: 50,
    },
    {
      title: '变动时间',
      dataIndex: 'age',
      key: 'age',
      width: 100,
    },
    {
      title: '变动内容',
      dataIndex: 'address',
      key: 'address',
      width: 200,
    },
  ];
  return (
    <Modal
      title="查看变动记录"
      visible={changeVisible}
      onCancel={handleCancel}
      width={600}
      footer={[
        <Button key="back" onClick={handleCancel}>
          关闭
        </Button>,
      ]}
    >
      <Table dataSource={dataSource} columns={columns} pagination={false} />
    </Modal>
  );
}
