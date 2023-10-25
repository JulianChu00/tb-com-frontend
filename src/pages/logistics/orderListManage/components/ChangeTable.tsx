import React, { useEffect, useState } from 'react';
import { Table, Modal, ConfigProvider, message } from 'antd';
import zhCN from 'antd/es/locale/zh_CN';
import { orderListChange } from '@/services/Logistics';

interface ChangeTableProps {
  orderNo: string;
}
const ChangeTable: React.FC<ChangeTableProps> = (props) => {
  const { orderNo } = props;
  const [dataSource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(false);

  const viewChange = () => {
    setLoading(true);
    orderListChange({ orderNo })
      .then((res: any) => {
        if (res.code == 200) {
          setDataSource(res.data || []);
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  useEffect(() => {
    viewChange();
  }, [orderNo]);

  const columns = [
    {
      title: '序号',
      align: 'center',
      dataIndex: '',
      width: 60,
      render: (text: any, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '审批状态',
      align: 'center',
      dataIndex: 'approveStatus',
      width: 100,
    },
    {
      title: '变动时间',
      align: 'center',
      dataIndex: 'createTime',
      width: 140,
      render: (text: any) => {
        return <span>{text || '-'}</span>;
      },
    },
    {
      title: '变动内容',
      // align: 'center',
      dataIndex: 'content',
      render: (text) => {
        const contentArr = text?.split(';')?.filter((val) => val) || [];
        return (
          <>
            {contentArr?.map((val, idx) => (
              <div key={idx}>
                <span>{val + ';'}</span>
                <br />
              </div>
            )) || '-'}
          </>
        );
      },
    },
  ];

  return (
    <ConfigProvider locale={zhCN}>
      <Table
        dataSource={dataSource}
        loading={loading}
        columns={columns}
        bordered
        size="small"
        rowKey="id"
        pagination={{ position: ['bottomLeft'] }}
      />
    </ConfigProvider>
  );
};
export default ChangeTable;
