import React from 'react';
import { Table, Modal } from 'antd';

interface ChangeTableProps {
  dataSource: any;
}
const ChangeTable: React.FC<ChangeTableProps> = (props) => {
  const { dataSource } = props;
  const columns = [
    {
      title: '序号',
      align: 'center',
      dataIndex: '',
      width: 100,
      render: (text: any, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '变动时间',
      align: 'center',
      dataIndex: 'date',
      width: 160,
      // render: (text: any, { needSubsidy }: any) => {
      //   return <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text}</span>;
      // },
    },
    {
      title: '变动内容',
      align: 'center',
      dataIndex: 'info',
      // width: 180,
      // render: (text: any, { needSubsidy }: any) => {
      //   return (
      //     <span style={{ color: highLine && needSubsidy ? 'blue' : 'initial' }}>{text || '-'}</span>
      //   );
      // },
    },
  ];

  return (
    <div>
      <Table dataSource={dataSource} columns={columns} bordered size="small" rowKey="id" />
      {/* <div style={{ color: 'red', marginTop: 10 }}>{tip}</div> */}
    </div>
  );
};
export default ChangeTable;
