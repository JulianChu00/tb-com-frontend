import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Switch } from 'antd';
import styles from '@/pages/commonStyle.less';
import { queryCalcListByRuleCode } from '@/services/Rules';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
interface modalProps {
  currentRow: object;
  feeDescriptionModalVisible: boolean;
  setFeeDescriptionModalVisible: (val: boolean) => void;
}
const FeeDescriptionModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '序号',
      dataIndex: '',
      key: '',
      width: 80,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '费用计费项',
      dataIndex: 'feeName',
      key: 'feeName',
      width: 160,      
    },
    {
      title: '解释说明',
      dataIndex: 'explainDesc',
      key: 'explainDesc',
      // width: 120,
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
      render: (text: string, record: any) => {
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
  const { feeDescriptionModalVisible, setFeeDescriptionModalVisible, currentRow } = props;

  const handleCancel = () => {
    setFeeDescriptionModalVisible(false);
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true)
    const { ruleCode } = currentRow;
    const params = {
      ruleCode,
      enableFlag: 1
    };
    queryCalcListByRuleCode(params).then((res: any) => {
      if (res.code == 200) {
        setTableData(res.data);
      }
    }).finally(()=>{
      setLoading(false)
    })
  };

  useEffect(() => {
    queryDetail();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="费用说明信息维护（此为对费用计费项的说明信息）"
        visible={feeDescriptionModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Button disabled style={{ marginBottom: '10px' }}>新增一行</Button>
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
export default FeeDescriptionModal;
