/*
 * @fileTile:包月车分摊表格
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-29 11:31:08
 * @LastEditTime: 2022-11-29 13:28:59
 */

import React from 'react';
import { Table, Modal, ConfigProvider } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';

const columns = [
  {
    title: '车牌号',
    dataIndex: 'plateNumber',
    key: 'plateNumber',
    width: 200,
  },
  {
    title: '公里补贴单数',
    dataIndex: 'subsidyFeeCount',
    key: 'subsidyFeeCount',
    width: 220,
  },
  {
    title: '租赁包月单数',
    dataIndex: 'rentalFeeCount',
    key: 'rentalFeeCount',
    width: 220,
  },
  {
    title: '结算单总数',
    dataIndex: 'totalSettleCount',
    key: 'totalSettleCount',
    width: 180,
  },
  {
    title: '参与分摊数',
    dataIndex: 'shareSettleCount',
    key: 'shareSettleCount',
    width: 180,
  },
];

interface shareTableProps {
  dataSource: any;
}
const ShareTable: React.FC<shareTableProps> = (props) => {
  const { dataSource } = props;

  return (
    <ConfigProvider locale={zhCN}>
      <Table dataSource={dataSource} columns={columns} bordered />
      <div style={{ color: 'red', marginTop: 10 }}>
        *Tips：出现该提示，可重新检查查询条件，查出所有的结算单进行分摊处理
      </div>
    </ConfigProvider>
  );
};
export default ShareTable;
