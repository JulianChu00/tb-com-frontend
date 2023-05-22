/*
 * @fileTile: 承运商信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 13:39:46
 * @LastEditTime: 2023-05-12 09:36:21
 */

import React from 'react';
import { Table, Button } from 'antd';
export default function CarrierMsg(props: any) {
  const { detailInfo } = props;
  const dataSource = detailInfo.transportOrderVehicle;
  const columns = [
    {
      title: '车牌号',
      dataIndex: 'carNo',
      key: 'carNo',
    },
    {
      title: '承运商',
      dataIndex: 'carrierName',
      key: 'carrierName',
    },
    {
      title: '管理公司',
      dataIndex: 'manageCompanyDesc',
      key: 'manageCompanyDesc',
    },
    // {
    //   title: '车辆类型',
    //   dataIndex: 'carTypeDesc',
    //   key: 'carTypeDesc',
    // },
    {
      title: '驾驶员-联系方式',
      dataIndex: 'driverName',
      key: 'driverName',
      render: (text: any, record: any) => {
        const { driverName, telephone } = record;
        return (
          <span>
            {driverName}-{telephone}
          </span>
        );
      },
    },
    {
      title: '车辆用途',
      dataIndex: 'carSubAttributeDesc',
      key: 'carSubAttributeDesc',
    },
    {
      title: '车辆属性',
      dataIndex: 'carAttributeDesc',
      key: 'carAttributeDesc',
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeDesc',
      key: 'carTypeDesc',
    },
    // {
    //   title: '运输单',
    //   dataIndex: 'transportOrderNo',
    //   key: 'transportOrderNo',
    // },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      render: (text: any, record: any) => {
        return (
          <>
            <span style={{ color: 'rgb(48, 148, 252)', marginRight: '10px' }}>
              {record.specialSwitch == 1 ? '开物给邦尼使用' : ''}
            </span>
            <span>{text}</span>
          </>
        );
      },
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
