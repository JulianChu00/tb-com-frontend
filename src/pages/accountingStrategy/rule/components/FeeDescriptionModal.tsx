import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Input } from 'antd';
import styles from '@/pages/commonStyle.less';
import { queryCalcListByRuleCode } from '@/services/Rules';
import { EditOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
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
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input defaultValue={text} onChange={(e) => changeCalcDesc(record, e)} />
        );
      },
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
            {record.isEditing ? (
              <SaveOutlined onClick={() => saveRow(record)} style={{ cursor: 'pointer' }} />
            ) : (
              <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
            )}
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
    setLoading(true);
    const { ruleCode } = currentRow;
    const params = {
      ruleCode,
      enableFlag: 1,
    };
    queryCalcListByRuleCode(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.data);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 修改备注
  const changeCalcDesc = (row: any, e: any) => {
    handleUpdateRow(row, 'explainDesc', e?.target?.value);
  };
  // 编辑行
  const editRow = (row: any) => {
    handleUpdateRow(row, 'isEditing', true);
  };
  // 保存行
  const saveRow = (row: any) => {
    handleUpdateRow(row, 'isEditing', false);
  };
  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, value: any) => {
    const newData = { ...row };
    const copyTable = [...tableData];
    newData[key] = value;
    let index: number = 0;
    for (let i = 0; i < tableData.length; i++) {
      if (row.id === tableData[i].id) {
        index = i;
        break;
      }
    }
    copyTable.splice(index, 1, newData);
    setTableData(copyTable);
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
        <Button disabled style={{ marginBottom: '10px' }}>
          新增一行
        </Button>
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
