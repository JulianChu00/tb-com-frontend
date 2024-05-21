import React, { useState, useEffect } from 'react';
import lodash from 'lodash';
const { cloneDeep } = lodash;
import { Modal, Button, message, Table, Input, Space } from 'antd';
import { EditableProTable } from '@ant-design/pro-components';
import styles from '@/pages/commonStyle.less';
import { queryCalcListByRuleCode, updateMainRowDescRules } from '@/services/Rules';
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
      align: 'center',
      renderFormItem: ({ index }) => {
        return <span>{index + 1}</span>;
      },
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '费用计费项',
      dataIndex: 'feeName',
      key: 'feeName',
      width: 160,
      align: 'center',
      readonly: '费用计费项',
    },
    {
      title: '解释说明',
      dataIndex: 'explainDesc',
      key: 'explainDesc',
      // width: 120,
      align: 'center',
      renderFormItem: () => {
        return <Input />;
      },
      render: (text) => {
        return <span>{text}</span>;
      },
    },
    {
      title: '操作人',
      dataIndex: '',
      key: '',
      width: 120,
      align: 'center',
      renderFormItem: (_: any, { record }) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
      render: (_, record: any) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: '',
      key: '',
      width: 160,
      align: 'center',
      renderFormItem: (_: any, { record }) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
      render: (_, record: any) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 100,
      align: 'center',
      valueType: 'option',
      render: (text: string, record: any, _: any, action: any) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            <EditOutlined
              style={{ cursor: 'pointer' }}
              onClick={() => {
                action?.startEditable?.(record.id);
              }}
            />
            <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} />
          </div>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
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
  const UpdateMainRowDescRules = (rowData: any) => {
    updateMainRowDescRules(rowData)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const newTableData = cloneDeep(tableData);
        newTableData.splice(rowData.index, 1, rowData);
        setTableData(newTableData);
      })
      .catch((err: any) => {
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
        title="费用说明信息维护（此为对费用计费项的说明信息）"
        visible={feeDescriptionModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Space>
          <Button disabled style={{ marginBottom: '10px' }}>
            新增一行
          </Button>
          {/* <Button type="primary" onClick={handleAudit}  style={{ marginBottom: '10px' }}>
            提交审核
          </Button> */}
        </Space>
        <EditableProTable
          className={styles.proTable}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          value={tableData}
          pagination={false}
          // 关闭默认的新建按钮
          recordCreatorProps={false}
          editable={{
            type: 'multiple',
            editableKeys,
            actionRender: (row, config, defaultDom) => [defaultDom.save, defaultDom.cancel],
            onSave: async (rowKey, data, row) => {
              UpdateMainRowDescRules(data);
            },
            onChange: setEditableRowKeys,
          }}
        />
      </Modal>
    </>
  );
};
export default FeeDescriptionModal;
