/*
 * @fileTile:
 * @Description: 预订单变动记录查看
 * @Autor: zsf
 * @Date: 2023-07-27 14:32:42
 * @LastEditTime: 2023-08-08 09:43:17
 */
import React, { useEffect, useState } from 'react';
import { Button, Modal, Table } from 'antd';
import { orderListChange } from '@/services/Logistics';
export default function ChangeRecords(props: any) {
  const { changeVisible, setChangeVisible, orderNo } = props;
  const [dataSource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(false);
  const handleCancel = () => {
    setChangeVisible(false);
  };
  const queryDetail = () => {
    setLoading(true);
    orderListChange({ orderNo: orderNo }).then((res: any) => {
      if (res.code === 200) {
        setDataSource(res.data);
        setLoading(false);
      } else {
        setDataSource([]);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    queryDetail();
  }, []);

  const columns = [
    {
      title: '序号',
      dataIndex: 'key',
      key: 'key',
      width: 50,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '变动时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 100,
    },
    {
      title: '变动内容',
      dataIndex: 'content',
      key: 'content',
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
      <Table loading={loading} dataSource={dataSource} columns={columns} pagination={false} />
    </Modal>
  );
}
