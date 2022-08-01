//订单信息-下半部分
import React, { useEffect, useState } from 'react';
import { Table, Form, DatePicker, Input } from 'antd';
import styles from './orderInfo.less';

interface Item {
  name: string;
  goodsTime: string;
  address: string;
  ywy: string;
  ywylxfs: string;
  ywyxdsj: string;
  index: number;
  khlxfs: string;
  goods: [];
}

export default function Index(props: any) {
  const { orderDetailList } = props;
  console.log(orderDetailList, 'orderDetailList');
  const [expandedRowKeys, setExpandedRowKeys] = useState(''); //展开行

  const parentColumns: any = [
    // {
    //     title: '序号',
    //     dataIndex: 'index',
    //     key: 'index',
    //     editable: true,
    //     width: 80,
    // },
    {
      title: '业务员',
      dataIndex: 'ywy',
      key: 'ywy',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '业务员联系方式',
      dataIndex: 'ywylxfs',
      key: 'ywylxfs',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '业务员下单时间',
      dataIndex: 'ywyxdsj',
      key: 'ywyxdsj',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '客户姓名',
      dataIndex: 'name',
      key: 'name',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '客户联系方式',
      dataIndex: 'khlxfs',
      key: 'khlxfs',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '客户要求到货时间',
      dataIndex: 'goodsTime',
      key: 'goodsTime',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
    {
      title: '卸货地点',
      dataIndex: 'address',
      key: 'address',
      render: (text: any) => {
        return <span style={{ fontSize: '15px' }}>{text} </span>;
      },
    },
  ];

  const expandedRowRender = (parent: any) => {
    const goods = parent.goods;
    const childColumns: any = [
      {
        title: '货物类型',
        dataIndex: 'typeOfGoods',
        key: 'typeOfGoods',
      },
      {
        title: '产品级别',
        dataIndex: 'productLevel',
        key: 'productLevel',
      },
      {
        title: '数量',
        dataIndex: 'goodsNumber',
        key: 'goodsNumber',
      },
      {
        title: '重量(KG)',
        dataIndex: 'goodsWeight',
        key: 'goodsWeight',
      },
    ];

    return (
      <Table
        style={{ width: '90%', margin: '8px 0 0 10%' }}
        columns={childColumns}
        dataSource={goods}
        pagination={false}
      />
    );
  };

  return (
    <>
      <Table
        className={styles.tableWarp}
        columns={parentColumns}
        rowKey="index"
        defaultExpandAllRows
        dataSource={orderDetailList}
        expandable={{
          expandedRowRender,
          defaultExpandAllRows: true,
          // expandedRowKeys,
          rowExpandable: (record) => record.goods && record.goods.length,
        }}
        pagination={false}
      />
    </>
  );
}
