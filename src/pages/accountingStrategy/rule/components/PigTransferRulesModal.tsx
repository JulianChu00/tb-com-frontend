import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode } from '@/services/Rules';
interface modalProps {
  currentRow: object;
  pigTransferModal: boolean;
  setPigTransferTransModal: (val: boolean) => void;
}
const PigTransferRulesModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '重车运输区间（KM）',
      dataIndex: '',
      key: '',
      // width: 160,
      align: 'center',
      render: (text: any, record: any) => {
        return (
          <span>
            ({record.minValue},{record.maxValue}]
          </span>
        );
      },
    },
    {
      title: '结算价格（元/KM）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      // width: 120,
      align: 'center',
      render: (text: any) => {
        return <span>{text ?? '-'}</span>;
      },
    },
    {
      title: '24小时1次',
      dataIndex: 'price24h1',
      key: 'price24h1',
      // width: 120,
      align: 'center',
      render: (text: any) => {
        return <span>{text ?? '-'}</span>;
      },
    },
    {
      title: '24小时2次',
      dataIndex: 'price24h2',
      key: 'price24h2',
      align: 'center',
      render: (text: any) => {
        return <span>{text ?? '-'}</span>;
      },
    },
    {
      title: '24小时>=3次',
      dataIndex: 'price24h3',
      key: 'price24h3',
      align: 'center',
      render: (text: any) => {
        return <span>{text ?? '-'}</span>;
      },
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      align: 'center',
      render: (text: any) => {
        return <span>{text ?? '-'}</span>;
      },
    },
    {
      title: '操作人',
      dataIndex: '',
      key: '',
      width: 120,
      align: 'center',
      render: (text: any, record: any) => {
        return <span>{(record.updateBy || record.createBy) ?? '-'}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: '',
      key: '',
      width: 160,
      align: 'center',
      render: (text: any, record: any) => {
        return <span>{(record.updateTime || record.createTime) ?? '-'}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: 'center',
      render: () => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            <EditOutlined style={{ cursor: 'pointer' }} />
            <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} />
          </div>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const { pigTransferModal, setPigTransferTransModal, currentRow } = props;

  const handleCancel = () => {
    setPigTransferTransModal(false);
  };
  // 未开发提示
  const uncultivated = () => {
    message.warning('功能尚未开放');
  };
  // 查询详情
  const queryDetail = () => {
    const { ruleCode, mileageFeeCode: feeCode } = currentRow;
    console.log('currentRow==================>', currentRow);
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setTableData(res.data);
      })
      .catch((err) => {
        message.error(err);
      });
  };

  useEffect(() => {
    queryDetail();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="里程运费结算规则详情（生猪转运）"
        visible={pigTransferModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button disabled>新增一行</Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对里程运费结算有影响，请注意！！！按趟结算每次累加，例如：第一次2600，第二次400，第三次400
          </span>
        </div>
        <Table
          className={styles.proTable}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          dataSource={tableData}
          pagination={false}
        />
      </Modal>
    </>
  );
};
export default PigTransferRulesModal;
