import React from 'react';
import { Table, Modal } from 'antd';

interface shareTableProps {
  dataSource: any;
  tip: string;
  highLine: boolean;
}
const ShareTable: React.FC<shareTableProps> = (props) => {
  const { dataSource, tip, highLine } = props;
  console.log(11111111);
  const columns = [
    {
      title: '车牌号',
      align: 'center',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 200,
      render: (text: any, { rentalFeeCount, totalSettleCount }: any) => {
        return (
          <span
            style={{ color: highLine && rentalFeeCount < totalSettleCount ? 'blue' : 'initial' }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '查询车次',
      align: 'center',
      dataIndex: 'subsidyFeeCount',
      key: 'subsidyFeeCount',
      width: 220,
      render: (text: any, { rentalFeeCount, totalSettleCount }: any) => {
        return (
          <span
            style={{ color: highLine && rentalFeeCount < totalSettleCount ? 'blue' : 'initial' }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: () => (
        <>
          <div>总运费(元)</div>
          <div>不含过路费</div>
        </>
      ),
      align: 'center',
      dataIndex: 'rentalFeeCount',
      key: 'rentalFeeCount',
      width: 220,
      render: (text: any, { rentalFeeCount, totalSettleCount }: any) => {
        return (
          <span
            style={{ color: highLine && rentalFeeCount < totalSettleCount ? 'blue' : 'initial' }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '月保底费(元)',
      align: 'center',
      dataIndex: 'totalSettleCount',
      key: 'totalSettleCount',
      width: 180,
      render: (text: any, { rentalFeeCount, totalSettleCount }: any) => {
        return (
          <span
            style={{ color: highLine && rentalFeeCount < totalSettleCount ? 'blue' : 'initial' }}
          >
            {text}
          </span>
        );
      },
    },
  ];

  return (
    <div>
      <Table dataSource={dataSource} columns={columns} bordered size="small" />
      <div style={{ color: 'red', marginTop: 10 }}>{tip}</div>
    </div>
  );
};
export default ShareTable;
