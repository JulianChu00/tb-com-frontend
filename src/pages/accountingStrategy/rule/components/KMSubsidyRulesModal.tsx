import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Input, InputNumber, Space, Tag } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import {
  queryItemListByFeeCode,
  updateItemRule,
  update3007GLBTF,
  updateFeeValueZeroByIds,
  update3007GLBTFApply,
  updateRuleItemApply,
  updateFeeValueZeroByIdsApply,
} from '@/services/Rules';
import UploadModal from './UploadModal';

interface modalProps {
  currentRow: object;
  formType: string; //来源页面
  KMSubsidyRulesModalVisible: boolean;
  setKMSubsidyRulesModalVisible: (val: boolean) => void;
}
const editColumnsData = [
  {
    title: '运输区间（公里）',
    value: 'minValue',
  },
  {
    title: '公里补贴费（元/公里）',
    value: 'unitPrice',
  },
  {
    title: '固定费',
    value: 'fixedFee',
  },
  {
    title: '备注说明',
    value: 'calcDesc',
  },
];
const KMSubsidyRulesModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '运输区间（公里）',
      dataIndex: '',
      key: '',
      width: 160,
      render: (_, record: any) => {
        const { minValue, maxValue, isEditing } = record;
        return !isEditing ? (
          <span>
            ({minValue},{maxValue}]
          </span>
        ) : (
          <span>
            <InputNumber
              value={minValue}
              onChange={(value) => handleUpdateRow(record, 'minValue', value)}
              controls={true}
              min={0}
              precision={0}
              status={!minValue && minValue != 0 ? 'error' : ''}
            />
            <div>-</div>
            <InputNumber
              value={maxValue}
              onChange={(value) => handleUpdateRow(record, 'maxValue', value)}
              controls={true}
              min={0}
              precision={0}
              status={!maxValue && maxValue != 0 ? 'error' : ''}
            />
          </span>
        );
      },
    },
    {
      title: '公里补贴费（元/公里）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            value={text}
            onChange={(value) => handleUpdateRow(record, 'unitPrice', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.unitPrice && record.unitPrice != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '固定费',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            value={text}
            onChange={(value) => handleUpdateRow(record, 'fixedFee', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.fixedFee && record.fixedFee != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            value={text}
            onChange={(e) => handleUpdateRow(record, 'calcDesc', e.target.value)}
          />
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
      render: (_, record) => {
        return record.isEditing ? (
          <Space size={0}>
            <Button type="link" size="small" onClick={() => saveRow(record)}>
              保存
            </Button>
            <Button type="link" size="small" onClick={() => editRow(record, false)}>
              取消
            </Button>
          </Space>
        ) : (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {record.approvalStatus === '审核中' ? (
              ''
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
  const [sourceTableData, setSourceTableData] = useState([]);
  const { KMSubsidyRulesModalVisible, setKMSubsidyRulesModalVisible, currentRow, formType } = props;
  const { ruleCode, subsidyFeeCode: feeCode } = currentRow;
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据
  const [submitType, setSubmitType] = useState('edit'); //默认是保存编辑  changePrice:价格改为0

  const handleCancel = () => {
    setKMSubsidyRulesModalVisible(false);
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
  // 编辑行
  const editRow = (row: any, status: boolean = true) => {
    const item = sourceTableData.find((val: any) => val.id == row.id);
    handleUpdateRow(item, 'isEditing', status);
  };
  // 保存行
  const saveRow = (row: any) => {
    const beforeData = sourceTableData.find((it) => it.id === row.id) || {};

    if (
      (!row.minValue && row.minValue != 0) ||
      (!row.maxValue && row.maxValue != 0) ||
      (!row.unitPrice && row.unitPrice != 0) ||
      (!row.fixedFee && row.fixedFee != 0)
    ) {
      message.warning('运输区间、公里补贴费、固定费不能为空！');
      return;
    }
    const contents = Object.keys(row).reduce((pre: any, cur: any) => {
      if (row[cur] !== beforeData[cur]) {
        pre.push({
          before: ['minValue', 'maxValue'].includes(cur)
            ? `(${beforeData.minValue || 0},${beforeData.maxValue || 0}]`
            : beforeData[cur],
          after: ['minValue', 'maxValue'].includes(cur)
            ? `(${row.minValue || 0},${row.maxValue || 0}]`
            : row[cur],
          name: ['minValue', 'maxValue'].includes(cur)
          ? '运输区间': editColumnsData.find((it) => it.value === cur)?.title,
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
  const handleAudit = () => {
    setSubmitType('edit');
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
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(公里补贴结算规则详情)`,
      oldParam: old_tableData,
      param: new_tableData,
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };
  // 查询详情
  const queryDetail = () => {
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params).then((res: any) => {
      if (res.code == 200) {
        setTableData(res.data);
        setSourceTableData(res.data);
      }
    });
  };

  useEffect(() => {
    queryDetail();
  }, []);
  // 价格置为0
  const changePrice = () => {
    const ids = tableData.map((it) => it.id);
    setSubmitType('changePrice');
    setUpdateVisible(true);
    const params = {
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(公里补贴结算规则详情)`,
      oldParam: sourceTableData,
      param: sourceTableData.map((item) => {
        return {
          ...item,
          unitPrice: 0,
          fixedFee: 0,
          contents: [
            {
              before: item.unitPrice,
              after: 0,
              name: '公里补贴费（元/公里）',
            },
            {
              before: item.fixedFee,
              after: 0,
              name: '固定费',
            },
          ],
        };
      }),
    };
    setSubmitData(params);
    // Modal.confirm({
    //   title: '提示',
    //   icon: <ExclamationCircleOutlined />,
    //   content: '确定要将所有价格改为0吗？',
    //   okText: '确认',
    //   cancelText: '取消',
    //   onOk: () => {
    //     updateFeeValueZeroByIds(ids).then((res: any) => {
    //       if (res.code === 200) {
    //         message.success('修改成功');
    //         queryDetail();
    //       } else {
    //         message.error(res.msg || '价格修改失败');
    //       }
    //     });
    //   },
    // });
  };
  const addRow = () => {
    const { category, carTypeCode, ruleCode } = currentRow;
    const newLine = {
      id: 'add' + Date.now(),
      isEditing: true,
      category,
      carTypeCode,
      ruleCode,
      feeCode: '3007',
      feeName: '公里数补贴',
      minValue: 0,
      maxValue: 0,
      fixedFee: 0,
      unitPrice: 0,
      calcDesc: '',
    };
    const copy = [newLine, ...tableData];
    setTableData(copy);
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
    let callBack;
    if (submitType === 'edit') {
      callBack = formType === 'allRules' ? update3007GLBTFApply : updateRuleItemApply;
    } else {
      callBack = updateFeeValueZeroByIdsApply;
    }

    setLoading(true);
    callBack(newParams)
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
        title="公里补贴结算规则详情"
        visible={KMSubsidyRulesModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Space style={{ marginBottom: '10px' }}>
          <Button disabled={formType !== 'allRules'} onClick={addRow} type="primary">
            新增一行
          </Button>
          <span style={{ color: 'red', fontSize: '12px' }}>
            *注意：此处新增或删除后，会对结算有影响！！！
          </span>
          <Button type="primary" onClick={handleAudit}>
            提交审核
          </Button>
          {formType === 'allRules' ? (
            <>
              <Button
                onClick={changePrice}
                disabled={!tableData.length}
                type="primary"
                style={{ marginLeft: 30 }}
              >
                价格改为0
              </Button>
              <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
                *点击修改，且保存后会将下面公里补贴费用和固定费置为0
              </span>
            </>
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
        <p style={{ color: 'red', fontSize: '12px', marginTop: '10px' }}>
          *注意：若修改公里补贴费，请注意对应的固定费是否需要修改，此处是根据规则转换了计算方式！！！
        </p>
      </Modal>
    </>
  );
};
export default KMSubsidyRulesModal;
