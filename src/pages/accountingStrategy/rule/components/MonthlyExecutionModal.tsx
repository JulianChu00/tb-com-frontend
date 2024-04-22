import { CheckCircleOutlined, EditOutlined } from '@ant-design/icons';
import { Button, DatePicker, Input, InputNumber, Modal, Space, Table } from 'antd';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
const currentMonth = moment().format('YYYY-MM');

export default function MonthlyExecutionModal(props: any) {
  const { monthlyExecutioVisible, setMonthlyExecutionVisible } = props;
  const [editRowkey, setEditRowkey] = useState(''); //编辑行
  const handleOk = () => {};
  const handleCancel = () => {
    setMonthlyExecutionVisible(false);
  };
  //   获取当前月份

  const dataSource = [
    {
      id: '1',
      name: '胡彦斌',
      age: 32,
      address: '西湖区湖底公园1号',
    },
    {
      id: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
    },
  ];

  const columns = [
    {
      title: '所属工厂',
      dataIndex: 'name',
      key: 'name',
      fixed: 'left',
      width: 120,
    },
    {
      title: '区域路线',
      dataIndex: 'age',
      key: 'age',
      fixed: 'left',
      width: 120,
    },
    {
      title: '主要城市',
      dataIndex: 'address',
      key: 'address',
      fixed: 'left',
      width: 120,
    },
    {
      title: '1月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
      render: (text: string, record: any) => {
        if (record.id === editRowkey && record.month === currentMonth) {
          return (
            <Space>
              <InputNumber min={0} />
              <CheckCircleOutlined
                style={{ color: '#2586FF' }}
                onClick={() => {
                  handleEdit(record);
                }}
              />
            </Space>
          );
        }
        return <span>1月执行运价</span>;
      },
    },
    {
      title: '2月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '3月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '4月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '5月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '6月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '7月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '8月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '9月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '10月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '11月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
    {
      title: '12月执行运价',
      dataIndex: 'address',
      key: 'address',
      width: 150,
    },
  ];
  const handleEdit = (record: any) => {};
  const handleChangeMonth = () => {};
  return (
    <Modal
      title="月度执行运价"
      visible={monthlyExecutioVisible}
      onOk={handleOk}
      onCancel={handleCancel}
      width={'80%'}
      cancelText="重置"
      okText="确认"
    >
      <Space style={{ marginBottom: 10 }}>
        <DatePicker onChange={handleChangeMonth} picker="month" />
        <Button type="primary">查询</Button>
      </Space>
      <Table
        dataSource={dataSource}
        columns={columns}
        scroll={{ x: 1000 }}
        pagination={false}
        onRow={(record) => {
          return {
            onMouseEnter: (event) => {
              setEditRowkey(record.id);
            }, // 鼠标移入行
            onMouseLeave: (event) => {
              setEditRowkey('');
            },
          };
        }}
      />
    </Modal>
  );
}
