/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 15:26:38
 * @LastEditTime: 2023-05-04 15:20:10
 */
import { Table } from 'antd';
import React from 'react';
import moment from 'moment';
function toHoursAndMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}小时${minutes > 0 ? ` ${minutes}分钟` : ''}`;
}
export default function ParkTable(props: any) {
  const { dataSource } = props;
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: '5%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '停车时长',
      dataIndex: 'parkMins',
      key: 'parkMins',
      width: '20%',
      render: (text: string) => {
        return <span>{toHoursAndMinutes(Number(text))}</span>;
      },
    },
    {
      title: '停车开始时间',
      dataIndex: 'parkBte',
      key: 'parkBte',
      width: '20%',
      render: (text: string) => {
        return <span>{text ? moment(Number(text)).format('YYYY-MM-DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      title: '停车结束时间',
      dataIndex: 'parkEte',
      key: 'parkEte',
      width: '20%',
      render: (text: string) => {
        return <span>{text ? moment(Number(text)).format('YYYY-MM-DD HH:mm:ss') : ''}</span>;
      },
    },
    {
      title: '停车位置',
      dataIndex: 'parkAdr',
      key: 'parkAdr',
      width: '35%',
      ellipsis: true,
    },
  ];
  return (
    <Table
      dataSource={dataSource}
      columns={columns}
      size="small"
      scroll={{ y: 150 }}
      pagination={false}
      rowKey="parkAdr"
    />
  );
}
