import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, InputNumber, Tag } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode, updateItemRule, updateRuleItemApply } from '@/services/Rules';
import { EditableProTable } from '@ant-design/pro-components';
import { cloneDeep, merge } from 'lodash';
import UploadModal from './UploadModal';

interface modalProps {
  currentRow: object;
  secondPigSlaughterTransModal: boolean;
  setSecondPigSlaughterTransModal: (val: boolean) => void;
  isShowAction: (val: string) => boolean;
}
const editColumnsData = [
  {
    title: '运输区间',
    value: 'minValue',
  },
  {
    title: '全程运费单价',
    value: 'unitPrice',
  },
  {
    title: '重车运费单价',
    value: 'heavyFreightUnitPrice',
  },
  {
    title: '固定费',
    value: 'fixedFee',
  },
  {
    title: '24小时1次',
    value: 'price24h1',
  },
  {
    title: '24小时2次',
    value: 'price24h2',
  },
  {
    title: '24小时>=3次',
    value: 'price24h3',
  },
  {
    title: '备注说明',
    value: 'calcDesc',
  },
];
const SecondPigSlaughterRulesTransModal: React.FC<modalProps> = (props) => {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [range, setRange] = useState({ minValue: undefined, maxValue: undefined });
  const [hideInTable, setHideInTable] = useState(true);
  const [isSpecialRule, setIsSpecialRule] = useState(true);
  const {
    secondPigSlaughterTransModal,
    setSecondPigSlaughterTransModal,
    currentRow,
    isShowAction,
  } = props;
  const [initTableData, setInitTableData] = useState([]);
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState(null); //提交审核的数据

  const columns = [
    {
      title: '运输区间（KM）',
      dataIndex: 'minValue',
      key: '',
      width: 180,
      align: 'center',
      ellipsis: true,
      formItemProps: (text, { rowIndex }) => {
        const requireMin = tableData[rowIndex].minValue ?? 'required';
        const requireMax = tableData[rowIndex].maxValue ?? 'required';
        return {
          rules: [
            {
              required: requireMin !== 'required' || requireMax !== 'required',
              message: '此项为必填项',
            },
          ],
        };
      },
      renderFormItem: (_, { record }) => {
        return (
          <div style={{ display: 'flex', justifyContent: 'space-around' }}>
            <InputNumber
              controls={false}
              precision={2}
              min={0}
              defaultValue={record.minValue}
              onChange={(value: any) => {
                handleSetRange(record.id, value, 'minValue');
              }}
            />
            <span>-</span>
            <InputNumber
              controls={false}
              precision={2}
              min={0}
              defaultValue={record.maxValue}
              onChange={(value: any) => {
                handleSetRange(record.id, value, 'maxValue');
              }}
            />
          </div>
        );
      },
      render: (text: any, record: any) => {
        return (
          <span>
            ({record.minValue},{record.maxValue}]
          </span>
        );
      },
    },
    {
      title: hideInTable ? '运费单价' : '全程运费单价',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 120,
      align: 'center',
      ellipsis: true,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].unitPrice ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const unitPrice = tableData[index]?.unitPrice ?? 'readonly';
        return unitPrice !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.unitPrice ?? '-'}</span>
        );
      },
    },
    {
      title: '重车运费单价',
      dataIndex: 'heavyFreightUnitPrice',
      key: 'heavyFreightUnitPrice',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: hideInTable,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].heavyFreightUnitPrice ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const heavyFreightUnitPrice = tableData[index]?.heavyFreightUnitPrice ?? 'readonly';
        return heavyFreightUnitPrice !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.heavyFreightUnitPrice ?? '-'}</span>
        );
      },
    },
    {
      title: '固定费',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      align: 'center',
      ellipsis: true,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].fixedFee ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const fixedFee = tableData[index]?.fixedFee ?? 'readonly';
        return fixedFee !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.fixedFee ?? '-'}</span>
        );
      },
    },
    {
      title: '24小时1次',
      dataIndex: 'price24h1',
      key: 'price24h1',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: isSpecialRule,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].price24h1 ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const price24h1 = tableData[index]?.price24h1 ?? 'readonly';
        return price24h1 !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.price24h1 ?? '-'}</span>
        );
      },
    },
    {
      title: '24小时2次',
      dataIndex: 'price24h2',
      key: 'price24h2',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: isSpecialRule,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].price24h2 ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const price24h2 = tableData[index]?.price24h2 ?? 'readonly';
        return price24h2 !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.price24h2 ?? '-'}</span>
        );
      },
    },
    {
      title: '24小时>=3次',
      dataIndex: 'price24h3',
      key: 'price24h3',
      width: 120,
      align: 'center',
      ellipsis: true,
      hideInTable: isSpecialRule,
      formItemProps: (text, { rowIndex }) => {
        const require = tableData[rowIndex].price24h3 ?? 'required';
        return {
          rules: [{ required: require !== 'required', message: '此项为必填项' }],
        };
      },
      renderFormItem: ({ index }, { record }) => {
        const price24h3 = tableData[index]?.price24h3 ?? 'readonly';
        return price24h3 !== 'readonly' ? (
          <InputNumber controls={false} precision={2} min={0} />
        ) : (
          <span>{record.price24h3 ?? '-'}</span>
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      align: 'center',
      ellipsis: true,
      width: 220,
      fieldProps: {
        maxLength: 1000,
      },
    },
    {
      title: '操作人',
      dataIndex: 'updateBy',
      key: 'updateBy',
      width: 120,
      align: 'center',
      readonly: '操作人',
      ellipsis: true,
      render: (text: any, record: any) => {
        return <span>{(record.updateBy || record.createBy) ?? '-'}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: 'updateTime',
      key: 'updateTime',
      width: 160,
      align: 'center',
      readonly: '修改时间',
      ellipsis: true,
      render: (text: any, record: any) => {
        return <span>{(record.updateTime || record.createTime) ?? '-'}</span>;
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
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {isShowAction(currentRow.deptName) ? (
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

  const handleCancel = () => {
    setSecondPigSlaughterTransModal(false);
  };
  // 未开发提示
  const uncultivated = () => {
    message.warning('功能尚未开放');
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const { ruleCode, mileageFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setTableData(res.data);
        setInitTableData(res.data);

        // 如果列表数据中重车单价全部无值(null或undefined)，则不展示重车单价列，以全程单价为准
        const isHideHeavy = res.data.some(
          (val: any) => (val.heavyFreightUnitPrice ?? 'none') != 'none',
        );
        setHideInTable(!isHideHeavy);
        // 如果是特殊结算规则，就展示24小时列
        const hideSpecialRule = (res.data || [])[0]?.calcImpl === 'ItemCalc3005LCYF5ServiceImpl';
        setIsSpecialRule(!hideSpecialRule);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 修改每行规则明细
  const UpdateItemRule = (rowData: any) => {
    const beforeData = initTableData.find((it) => it.id === rowData.id);

    // 对比data和row中不同的字段
    const contents = Object.keys(rowData).reduce((pre: any, cur: any) => {
      if (rowData[cur] !== beforeData[cur]) {
        pre.push({
          before: ['minValue', 'maxValue'].includes(cur)
            ? `(${beforeData.minValue},${beforeData.maxValue}]`
            : beforeData[cur],
          after: ['minValue', 'maxValue'].includes(cur)
            ? `(${rowData.minValue},${rowData.maxValue}]`
            : rowData[cur],
          name:
            cur === 'unitPrice' && hideInTable
              ? '运费单价'
              : ['minValue', 'maxValue'].includes(cur)
              ? '运输区间'
              : editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    // 过滤无效数据
    const new_auditContent = contents.filter((it) => it.name);
    const new_tableData = tableData.map((item: any) => {
      if (item.id === rowData.id) {
        return {
          ...rowData,
          contents: new_auditContent,
        };
      } else {
        return { ...item };
      }
    });
    setTableData(new_tableData);
  };
  useEffect(() => {
    queryDetail();
  }, []);
  const handleSetRange = (id: any, value: any, name: string) => {
    const new_tableData = tableData.map((item: any) => {
      if (item.id === id) {
        return {
          ...item,
          [name]: value,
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
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(里程运费结算规则详情（二次育肥）)`,
      oldParam: old_tableData,
      param: new_tableData,
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };

  const handleSave = (otherParams: any) => {
    const newParams = {
      ...submitData,
      ...otherParams,
    };

    setLoading(true);
    updateRuleItemApply(newParams)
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
        title="里程运费结算规则详情（二次育肥）"
        visible={secondPigSlaughterTransModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button disabled>新增一行</Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对里程运费结算有影响，请注意！！！
          </span>
          {isShowAction(currentRow.deptName) ? (
            <Button type="primary" onClick={handleAudit} disabled={loading} loading={loading}>
              提交审核
            </Button>
          ) : (
            ''
          )}
        </div>
        <EditableProTable
          style={{ width: '100%', overflow: 'auto' }}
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
              UpdateItemRule(rest);
            },
            onChange: setEditableRowKeys,
          }}
        />
      </Modal>
    </>
  );
};
export default SecondPigSlaughterRulesTransModal;
