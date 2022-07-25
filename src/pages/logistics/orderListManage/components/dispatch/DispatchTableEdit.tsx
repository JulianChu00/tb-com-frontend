/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2022-07-14 13:38:40
 */

import React, { useEffect, useState } from 'react';
import { Table, Checkbox } from 'antd';
import { MinusSquareOutlined } from '@ant-design/icons';
export default function DispatchTableDetail(props: any) {
  const { detailInfo, updateData, editable, orderStatusObj } = props;
  console.log(orderStatusObj, detailInfo);

  const orderNode = detailInfo.orderNode || [];
  if (Object.keys(orderStatusObj || {}).length > 0) {
    orderNode.forEach((ele: any) => {
      if (
        ele.nodeRequired == '1' &&
        (orderStatusObj.dataStatus == '2' ||
          (orderStatusObj.orderStatus == '1' &&
            ele.addressRequired === null &&
            ele.attachmentRequired === null &&
            ele.mileageRequired === null &&
            ele.timeRequired === null &&
            ele.orderGoodsRequired === null))
      ) {
        ele.addressRequired = 1;
        ele.attachmentRequired = 1;
        ele.mileageRequired = 1;
        ele.timeRequired = 1;
        if (['4', '5'].includes(ele.orderNodeCode)) {
          ele.orderGoodsRequired = 1;
        }
      }
    });
  }
  const dataSource = orderNode;

  const checkboxOnChange = (value: boolean, id: any, key: string) => {
    const newData = [...dataSource];
    const index = newData.findIndex((item) => id === item.id);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...{ ...item, [key]: value ? '1' : '0' },
    });
    updateData(newData, 'orderNode');
  };

  const columns = [
    {
      title: '序号',
      dataIndex: 'orderNodeSort',
      key: 'orderNodeSort',
      align: 'center',
    },
    {
      title: '运输节点',
      dataIndex: 'orderNodeName',
      name: 'orderNodeName',
      align: 'center',
    },
    {
      title: '时间',
      dataIndex: 'timeRequired',
      key: 'timeRequired',
      align: 'center',
      render: (text: any, record: any) => {
        console.log(orderStatusObj);
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              console.log(e.target.checked);
              checkboxOnChange(e.target.checked, record.id, 'timeRequired');
            }}
          />
        );
      },
    },
    {
      title: '地点',
      dataIndex: 'addressRequired',
      key: 'addressRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'addressRequired');
            }}
          />
        );
      },
    },
    {
      title: '里程',
      dataIndex: 'mileageRequired',
      key: 'mileageRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'mileageRequired');
            }}
          />
        );
      },
    },
    {
      title: '货物信息',
      dataIndex: 'orderGoodsRequired',
      key: 'orderGoodsRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'orderGoodsRequired');
            }}
          />
        );
      },
    },
    {
      title: '附件/图片组',
      dataIndex: 'attachmentRequired',
      key: 'attachmentRequired',
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <Checkbox
            disabled={!editable}
            defaultChecked={text}
            onChange={(e) => {
              checkboxOnChange(e.target.checked, record.id, 'attachmentRequired');
            }}
          />
        );
      },
    },
  ];
  console.log(Object.keys(orderStatusObj).length > 0);

  return (
    <Table
      style={{ marginTop: 24 }}
      rowKey="id"
      dataSource={dataSource}
      columns={columns}
      pagination={false}
      size="small"
      bordered
    />
  );
}
