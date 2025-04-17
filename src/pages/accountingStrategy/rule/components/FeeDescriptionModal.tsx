import React, { useState, useEffect } from 'react';
import lodash from 'lodash';
const { cloneDeep } = lodash;
import { Modal, Button, message, Table, Input, Space, Tag } from 'antd';
import { EditableProTable } from '@ant-design/pro-components';
import styles from '@/pages/commonStyle.less';
import {
  queryCalcListByRuleCode,
  updateMainRowDescRules,
  updateMainRowDescRulesApply,
} from '@/services/Rules';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import UploadModal from './UploadModal';

interface modalProps {
  currentRow: object;
  feeDescriptionModalVisible: boolean;
  setFeeDescriptionModalVisible: (val: boolean) => void;
  isShowAction: (val: string) => boolean;
}
const editColumnsData = [
  {
    title: '解释说明',
    value: 'explainDesc',
  },
];
const FeeDescriptionModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 80,
      align: 'center',
      readonly: '序号',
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
      dataIndex: 'updateBy',
      key: 'updateBy',
      width: 120,
      align: 'center',
      readonly: '操作人',
      render: (_, record: any) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 160,
      align: 'center',
      readonly: '修改时间',

      render: (_, record: any) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
    },
    {
      title: '审核状态',
      dataIndex: 'approvalStatus',
      key: 'approvalStatus',
      width: 100,
      align: 'center',
      search: false,
      ellipsis: true,
      readonly: '审核状态',
      render: (text: string, record: any) => {
        const colorMap = {
          审核中: 'orange',
          已审核: '#87d068',
          已驳回: 'red',
        };
        return <Tag color={colorMap[record.approvalStatus]}>{record.approvalStatus}</Tag>;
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
            {isShowAction(currentRow.deptName, currentRow) ? (
              record.approvalStatus === '审核中' ? (
                ''
              ) : (
                <EditOutlined
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    action?.startEditable?.(record.id);
                  }}
                />
              )
            ) : (
              '-'
            )}
            {/* <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} /> */}
          </div>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [initTableData, setInitTableData] = useState([]);
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const { feeDescriptionModalVisible, setFeeDescriptionModalVisible, currentRow, isShowAction } =
    props;
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据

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
          setInitTableData(res.data);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const UpdateMainRowDescRules = (curRow: any) => {
    const beforeData = initTableData.find((it) => it.id === curRow.id);

    const contents = Object.keys(curRow).reduce((pre: any, cur: any) => {
      if (curRow[cur] !== beforeData[cur]) {
        pre.push({
          before: beforeData[cur],
          after: curRow[cur],
          name: editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    const new_tableData = tableData.map((item: any) => {
      if (item.id === curRow.id) {
        const new_content = contents.filter((it) => it.name);
        return {
          ...curRow,
          contents: new_content && new_content.length ? new_content : null,
        };
      } else {
        return { ...item };
      }
    });
    setTableData(new_tableData);
  };
  const handleAudit = () => {
    if (editableKeys.length) {
      message.error('请先保存修改');
      return;
    }
    // 比较tableData和initTableData是否值一样
    if (JSON.stringify(tableData) === JSON.stringify(initTableData)) {
      message.info('无需提交审核');
      return;
    }
    const new_tableData = tableData.filter((it) => it.contents);
    // 用new_tableData过滤initTableData
    const old_tableData = initTableData.filter((item: any) => {
      const item2 = new_tableData.find((it) => it.id === item.id);
      if (item2 && item2.contents) {
        return true;
      } else {
        return false;
      }
    });
    const params = {
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(费用说明信息维护（此为对费用计费项的说明信息）)`,
      oldParam: old_tableData,
      param: new_tableData,
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };
  useEffect(() => {
    queryDetail();
  }, []);
  const handleSave = (otherParams: any) => {
    const newParams = {
      ...submitData,
      ...otherParams,
    };
    setLoading(true);
    updateMainRowDescRulesApply(newParams)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交审核成功');
        handleCancel();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
  };
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}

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
          {isShowAction(currentRow.deptName, currentRow) ? (
            <Button type="primary" onClick={handleAudit} style={{ marginBottom: '10px' }}>
              提交审核
            </Button>
          ) : (
            ''
          )}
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
              const { index, ...rest } = data;

              UpdateMainRowDescRules(rest);
            },
            onChange: setEditableRowKeys,
          }}
        />
      </Modal>
    </>
  );
};
export default FeeDescriptionModal;
