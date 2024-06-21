import React from 'react';
import { Divider, Space, Table, Tag } from 'antd';
import { MenuFoldOutlined } from '@ant-design/icons';
import styles from '../index.less';
export default function WarnTable() {
  const dataSource = [
    {
      key: '1',
      name: '胡彦斌',
      age: 32,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '2',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '3',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '4',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '5',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '6',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
    {
      key: '7',
      name: '胡彦祖',
      age: 42,
      address: '西湖区湖底公园1号',
      time: '2024-02-03 12:00:00',
    },
  ];

  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: 50,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '预警开始时间',
      dataIndex: 'time',
      key: 'time',
      ellipsis: true,
    },
    {
      title: '预警结束时间',
      dataIndex: 'time',
      key: 'time',
      ellipsis: true,
    },
    {
      title: '车辆',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '预警类型',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '异常开始地点',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '异常结束地点',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '处理状态',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
      render: (record: any, index: number) => {
        return index === 0 ? (
          <TagItem color="#FFA514" title="未处理" />
        ) : (
          <TagItem color="#52FF86" title="已处理" />
        );
      },
    },
    {
      title: '操作',
      dataIndex: 'address',
      key: 'address',
      width: 100,

      render: (record: any, index: number) => {
        return (
          <div className={styles.actionWarp}>
            <span>详情</span>
            <Divider type="vertical" />
            <span>处理</span>
          </div>
        );
      },
    },
    {
      title: <MenuFoldOutlined className={styles.menuFoldOutlined} />,
      dataIndex: 'a',
      key: 'a',
      width: 50,
      align: 'right',
    },
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      className={styles.warnTableWarp}
      pagination={false}
      size="small"
      scroll={{ y: 233 }}
    />
  );
}

function TagItem(props) {
  const { title, color } = props;
  return (
    <span style={{ color: color, border: `1px solid ${color}` }} className={styles.tagItem}>
      {title}
    </span>
  );
}
