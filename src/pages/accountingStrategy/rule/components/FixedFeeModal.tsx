import React, { useState, useEffect } from 'react';
import lodash from 'lodash';
import { Modal, Button, message, Table, Switch, Popconfirm, Space, Tag } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import {
  queryListByRuleCode,
  updateMainRowSwitchRules,
  updateMainRowSwitchRulesApply,
} from '@/services/Rules';
import { EditOutlined } from '@ant-design/icons';
import UploadModal from './UploadModal';

const { cloneDeep } = lodash;
interface modalProps {
  currentRow: object;
  fixedFeeModalVisible: boolean;
  setFixedFeeModalVisible: (val: boolean) => void;
  isShowAction: (val: string) => boolean;
}
const editColumnsData = [
  {
    title: '计费开关',
    value: 'enableFlag',
  },
];
const FixedFeeModal: React.FC<modalProps> = (props) => {
  const [feeSwitchparams, setFeeSwitchparams] = useState({});
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [sourceTableData, setSourceTableData] = useState([]);
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据

  const { fixedFeeModalVisible, setFixedFeeModalVisible, currentRow, isShowAction, ruleType } =
    props;
  // 计费开关切换
  const billingSwitch = () => {
    updateMainRowSwitchRules(feeSwitchparams)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const index = tableData.findIndex((val: any) => val.feeCode == feeSwitchparams.feeCode);
        const newTableData = cloneDeep(tableData);
        newTableData[index].enableFlag = feeSwitchparams.enableFlag;
        setTableData(newTableData);
      })
      .catch((err: any) => {
        message.error(err);
      });
  };
  const columns = [
    {
      title: '序号',
      dataIndex: '',
      key: '',
      width: 80,
      align: 'center',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '固定费用计费项',
      dataIndex: 'feeName',
      key: 'feeName',
      width: 160,
      align: 'center',
    },
    {
      title: '解释说明',
      dataIndex: 'explainDesc',
      key: 'explainDesc',
      // width: 120,
      align: 'center',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 100,
      align: 'center',
    },
    {
      title: '操作人',
      dataIndex: '',
      key: '',
      width: 120,
      align: 'center',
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
      render: (_, record: any) => {
        return <span>{record.updateTime || record.createTime}</span>;
      },
    },
    {
      title: '计费开关',
      dataIndex: 'enableFlag',
      key: 'enableFlag',
      width: 160,
      align: 'center',
      render: (_, record: any) => {
        const { isEditing } = record;
        if (isEditing) {
          return (
            <Switch
              checkedChildren="开启"
              unCheckedChildren="关闭"
              checked={Boolean(record.enableFlag)}
              onClick={(checked) => {
                const { feeCode, ruleCode } = record;
                handleUpdateRow(record, 'enableFlag', checked ? 1 : 0);

                // setFeeSwitchparams({
                //   feeCode,
                //   ruleCode,
                //   enableFlag: checked ? 1 : 0,
                // });
              }}
            />
          );
        }
        if (ruleType === '3') {
          return (
            <Popconfirm
              title={`确定${Boolean(record.enableFlag) ? '关闭' : '开启'}吗?`}
              onConfirm={billingSwitch}
              okText="确定"
              cancelText="取消"
            >
              <Switch
                checkedChildren="开启"
                unCheckedChildren="关闭"
                checked={Boolean(record.enableFlag)}
                onClick={(checked) => {
                  const { feeCode, ruleCode } = record;
                  setFeeSwitchparams({
                    feeCode,
                    ruleCode,
                    enableFlag: checked ? 1 : 0,
                  });
                }}
              />
            </Popconfirm>
          );
        }
        return (
          <Switch
            disabled
            checkedChildren="开启"
            unCheckedChildren="关闭"
            checked={Boolean(record.enableFlag)}
            onClick={(checked) => {
              const { feeCode, ruleCode } = record;
              setFeeSwitchparams({
                feeCode,
                ruleCode,
                enableFlag: checked ? 1 : 0,
              });
            }}
          />
        );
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
      render: (text: string, record: any) => {
        return ruleType === '3' ? (
          ''
        ) : record.isEditing ? (
          <Space size={0}>
            <Button type="link" size="small" onClick={() => saveRow(record)}>
              保存
            </Button>
            <Button type="link" size="small" onClick={() => editRow(record, false)}>
              取消
            </Button>
          </Space>
        ) : (
          <Space style={{ color: '#1890ff', fontSize: '16px' }}>
            {isShowAction(currentRow.deptName, currentRow) ? (
              record.approvalStatus === '审核中' ? (
                ''
              ) : (
                <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
              )
            ) : (
              '-'
            )}
          </Space>
        );
      },
    },
  ];
  // 保存行
  const saveRow = (row: any) => {
    const beforeData = sourceTableData.find((it) => it.id === row.id) || {};
    const switchMap = {
      1: '开启',
      0: '关闭',
    };
    const contents = Object.keys(row).reduce((pre: any, cur: any) => {
      if (row[cur] !== beforeData[cur]) {
        pre.push({
          before: cur === 'enableFlag' ? switchMap[beforeData[cur]] : beforeData[cur],
          after: cur === 'enableFlag' ? switchMap[row[cur]] : row[cur],
          name: editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    const new_tableData = tableData.map((item: any) => {
      if (item.id === row.id) {
        const new_content = contents.filter((it) => it.name);
        return {
          ...row,
          isEditing: false,
          contents: new_content && new_content.length ? new_content : null,
        };
      } else {
        return { ...item };
      }
    });

    setTableData(new_tableData);
  };
  // 编辑行
  const editRow = (row: any, status: boolean = true) => {
    // 取消
    if (!status) {
      const initRow = sourceTableData.find((it) => it.id == row.id);
      handleUpdateRow(initRow, 'isEditing', status);
    } else {
      handleUpdateRow(row, 'isEditing', status);
    }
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
  const handleCancel = () => {
    setFixedFeeModalVisible(false);
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const { ruleCode } = currentRow;
    const params = {
      ruleCode,
    };
    queryListByRuleCode(params)
      .then((res: any) => {
        if (res.code == 200) {
          const data = res.data.map((it) => {
            return {
              ...it,
              isEditing: false,
            };
          });
          setTableData(data);
          setSourceTableData(data);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 提交审核
  const handleAudit = () => {
    // tableData中是否有数据正在编辑中
    const isEditingData = tableData.filter((item) => item.isEditing);
    if (isEditingData.length) {
      message.error('请先保存修改');
      return;
    }
    // 比较tableData和initTableData是否值一样
    if (JSON.stringify(tableData) === JSON.stringify(sourceTableData)) {
      message.info('无需提交审核');
      return;
    }
    const new_tableData = tableData.filter((it) => it.contents);
    // 用new_tableData过滤initTableData
    const old_tableData = sourceTableData.filter((item: any) => {
      const item2 = new_tableData.find((it) => it.id === item.id);
      if (item2 && item2.contents) {
        return true;
      } else {
        return false;
      }
    });
    const params = {
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(固定费用计费项（当前是单个固定费用的维护界面）)`,
      oldParam: old_tableData,
      param: new_tableData,
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };
  const handleSave = (otherParams: any) => {
    const { param } = submitData;
    const newParam = param.map((item: any) => {
      const { id, ...rest } = item;
      if (typeof id === 'string' && id.includes('add')) {
        return {
          ...rest,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    const newParams = {
      ...submitData,
      ...otherParams,
      param: newParam,
    };

    setLoading(true);
    updateMainRowSwitchRulesApply(newParams)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交审核成功');
        queryDetail();
        handleCancel();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  useEffect(() => {
    queryDetail();
  }, []);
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
        title="固定费用计费项（当前是单个固定费用的维护界面）"
        visible={fixedFeeModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Space>
          <p style={{ color: 'red', fontSize: '12px', marginTop: '10px' }}>
            *注意：此处仅支持删除，对于整体维护的固定费用项，若当前不需要计算的，关闭后，系统结算时将不考虑下表以外的计费项，请注意！！！
          </p>
          {ruleType === '3' ? (
            ''
          ) : isShowAction(currentRow.deptName, currentRow) ? (
            <Button onClick={handleAudit} type="primary">
              提交审核
            </Button>
          ) : (
            ''
          )}
        </Space>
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
export default FixedFeeModal;
