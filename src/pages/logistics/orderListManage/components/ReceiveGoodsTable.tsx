/*
 * @Author: 你的名字
 * @Date: 2024-08-02 13:11:04
 * @LastEditors: 你的名字
 * @LastEditTime: 2024-08-02 14:11:43
 * @FilePath: \tb-com-frontend\src\pages\logistics\orderListManage\components\ReceiveGoodsTable.tsx
 * @Description:
 */
import React from 'react';
import { Input, Popover, Select, Table, Image } from 'antd';
export default function ReceiveGoodsTable(props: any) {
  const { detailInfo, allPigType, allFeedType } = props;
  const { orderInfo: { orderType, orderNo } = {}, oneToMultiUnloadList = [] } = detailInfo;

  const isFeedOrder = orderType == '1'; // 饲料订单
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单

  let allGoodsType = isPigOrder ? allPigType : isFeedOrder ? allFeedType : [];

  const dataSource = [
    {
      goodsType: '818',
      bbb: 111,
      ee: 222,
      ccc: 333,
      ddd: '备注啊啊啊啊11',
    },
    {
      goodsType: '828',
      bbb: 111,
      ee: 222,
      ccc: 444,
      ddd: '备注啊啊啊啊22',
    },
  ];
  const columns2 = [
    {
      title: '运输单',
      dataIndex: 'goodsType',
      key: 'goodsType',
    },
    {
      title: '收货重量(KG)',
      dataIndex: 'goodsType',
      key: 'goodsType',
    },
    {
      title: '签收人',
      dataIndex: 'goodsType',
      key: 'goodsType',
    },
    {
      title: '签收时间/地点',
      dataIndex: 'goodsType',
      key: 'goodsType',
    },
  ];
  const content = (
    <Table
      dataSource={dataSource}
      rowKey="id"
      columns={columns2}
      pagination={false}
      size="small"
      bordered
    />
  );

  const columns = [
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      width: '15%',
      render: () => {
        return (
          <div>
            <Select
              showSearch
              placeholder="请选择"
              options={allGoodsType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              style={{ width: '70%' }}
            />
            <span style={{ paddingLeft: 10 }}>100</span>
          </div>
        );
      },
    },
    {
      title: '收货重量(KG)',
      dataIndex: 'aaa',
      key: 'aaa',
      width: '15%',
      render: () => {
        return (
          <div>
            <Input style={{ width: '70%' }} />
            <span style={{ paddingLeft: 10 }}>100</span>
          </div>
        );
      },
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>收货复磅重量(KG)</span>
          <Popover content={content} title={<div>收货复磅重量(KG):2000</div>} trigger="click">
            <span style={{ color: '#0071FF', cursor: 'pointer' }}>全部运输单</span>
          </Popover>
        </div>
      ),
      dataIndex: 'bbb',
      key: 'bbb',
      colSpan: 2,
      width: '20%',
      onCell: (_, index) => {
        if (index === 0) {
          return { rowSpan: dataSource.length };
        }
        return { rowSpan: 0 };
      },
      render: () => {
        return (
          <div>
            <span>进场重量</span>
            <Input disabled style={{ width: '50%', margin: '0 10px' }} />
            <Image
              width={50}
              height={32}
              src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"
            />
          </div>
        );
      },
    },
    {
      title: 'Phone',
      colSpan: 0,
      dataIndex: 'ee',
      key: 'ee',
      width: '20%',
      onCell: (_, index) => {
        if (index === 0) {
          return { rowSpan: dataSource.length };
        }
        return { rowSpan: 0 };
      },
      render: () => {
        return (
          <div>
            <span>出场重量</span>
            <Input disabled style={{ width: '50%', margin: '0 10px' }} />
            <Image
              width={50}
              height={32}
              src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"
            />
          </div>
        );
      },
    },
    {
      title: '耗损数(KG)',
      dataIndex: 'ccc',
      key: 'ccc',
      width: '15%',
    },
    {
      title: '备注说明',
      dataIndex: 'ddd',
      key: 'ddd',
      width: '15%',
    },
  ];
  return (
    <Table
      dataSource={dataSource}
      rowKey="id"
      columns={columns}
      pagination={false}
      size="small"
      bordered
    />
  );
}
