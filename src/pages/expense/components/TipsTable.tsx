import React from 'react';
import { Table, Modal } from 'antd';

interface shareTableProps {
  dataSource: any;
  tip: string;
  highLine: boolean;
}
const ShareTable: React.FC<shareTableProps> = (props) => {
  const { dataSource, tip, highLine } = props;
  const columns = [
    {
      title: '车牌号',
      align: 'center',
      dataIndex: 'carNumber',
      key: 'carNumber',
      width: 200,
      render: (text: any, { needSubsidy }: any) => {
        return <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text}</span>;
      },
    },
    {
      title: '查询车次',
      align: 'center',
      dataIndex: 'carCount',
      key: 'carCount',
      width: 220,
      render: (text: any, { needSubsidy }: any) => {
        return <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text}</span>;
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
      dataIndex: 'totalRoadFee',
      key: 'totalRoadFee',
      width: 220,
      render: (text: any, { needSubsidy }: any) => {
        return <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text}</span>;
      },
    },
    {
      title: '月保底费(元)',
      align: 'center',
      dataIndex: 'monthGuaranteeFee',
      key: 'monthGuaranteeFee',
      width: 180,
      render: (text: any, { needSubsidy }: any) => {
        return (
          <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text || '-'}</span>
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
