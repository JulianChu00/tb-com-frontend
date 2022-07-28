/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2022-07-14 11:49:47
 */

import React from 'react';
import { Table, Checkbox, Image } from 'antd';
import { MinusSquareOutlined } from '@ant-design/icons';
export default function DispatchTableDetail(props: any) {
  const { detailInfo } = props;
  const dataSource = detailInfo.nodeRequiredList;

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
      title: '时间',
      dataIndex: 'timeValue',
      key: 'timeValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.timeRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '地点',
      dataIndex: 'addressValue',
      key: 'addressValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.addressRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '里程(KM)',
      dataIndex: 'mileageValue',
      key: 'mileageValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.mileageRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '货物信息',
      dataIndex: 'orderGoodsValue',
      key: 'orderGoodsValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.orderGoodsRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '附件',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      render: (text, record) => {
        return text && record.attachmentRequired == 1 ? (
          <>
            {/* <span onClick={() => {}}>show image preview</span> */}
            <Image.PreviewGroup>
              {text.split(';').map((val, idx) => {
                return <Image width={50} key={idx} src={val} />;
              })}
            </Image.PreviewGroup>
          </>
        ) : (
          <></>
        );
      },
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
