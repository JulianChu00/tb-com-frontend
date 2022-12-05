import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode } from '@/services/Rules';
interface modalProps {
  currentRow: object;
  KMSubsidyRulesModalVisible: boolean;
  setKMSubsidyRulesModalVisible: (val: boolean) => void;
}
const KMSubsidyRulesModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '运输区间（公里）',
      dataIndex: '',
      key: '',
      width: 160,
      render: (_, record: any) => {
        return (
          <span>
            ({record.minValue},{record.maxValue}]
          </span>
        );
      },
    },
    {
      title: '公里补贴费（元/公里）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 120,
    },
    {
      title: '固定费',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
    },
    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
    },
    {
      title: '操作人',
      dataIndex: '',
      key: '',
      width: 120,
      render: (_, record: any) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: '',
      key: '',
      width: 160,
      render: (_, record: any) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      render: (_, record) => {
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
  const { KMSubsidyRulesModalVisible, setKMSubsidyRulesModalVisible, currentRow } = props;

  const handleCancel = () => {
    setKMSubsidyRulesModalVisible(false);
  };
  // 未开发提示
  const uncultivated = () => {
    message.warning('功能尚未开放');
  };
  // 查询详情
  const queryDetail = () => {
    const { ruleCode, subsidyFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params).then((res: any) => {
      if (res.code == 200) {
        setTableData(res.data);
      }
    });
  };

  useEffect(() => {
    queryDetail();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="公里补贴结算规则详情"
        visible={KMSubsidyRulesModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button disabled>新增一行</Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对结算有影响！！！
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
        <p style={{ color: 'red', fontSize: '12px', marginTop: '10px' }}>
          *注意：若修改公里补贴费，请注意对应的固定费是否需要修改，此处是根据规则转换了计算方式！！！
        </p>
      </Modal>
    </>
  );
};
export default KMSubsidyRulesModal;
