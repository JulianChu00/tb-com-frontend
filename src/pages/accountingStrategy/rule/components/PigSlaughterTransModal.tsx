import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, InputNumber } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode, updateItemRule } from '@/services/Rules';
import { EditableProTable } from '@ant-design/pro-components';
import { cloneDeep, merge } from 'lodash';
interface modalProps {
  currentRow: object;
  pigSlaughterTransModal: boolean;
  setPigSlaughterTransModal: (val: boolean) => void;
}
const editColumnsData = [
  {
    title: '运输区间',
    value: 'minValue',
  },
  {
    title: '运费单价',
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
    title: '备注说明',
    value: 'calcDesc',
  },
];
const PigSlaughterTransModalRulesModal: React.FC<modalProps> = (props) => {
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [range, setRange] = useState({ minValue: undefined, maxValue: undefined });
  const [hideInTable, setHideInTable] = useState(false);
  const { pigSlaughterTransModal, setPigSlaughterTransModal, currentRow } = props;

  const columns = [
    {
      title: '运输区间（KM）',
      dataIndex: 'minValue',
      key: '',
      width: 180,
      ellipsis: true,
      align: 'center',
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
                setRange({ ...range, minValue: value });
              }}
            />
            <span>-</span>
            <InputNumber
              controls={false}
              precision={2}
              min={0}
              defaultValue={record.maxValue}
              onChange={(value: any) => {
                setRange({ ...range, maxValue: value });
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
      ellipsis: true,
      readonly: '操作人',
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
      ellipsis: true,
      readonly: '修改时间',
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
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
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

  const handleCancel = () => {
    setPigSlaughterTransModal(false);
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
        // 如果列表数据中重车单价全部无值(null或undefined)，则不展示重车单价列，以全程单价为准
        const isHideHeavy = res.data.some(
          (val: any) => (val.heavyFreightUnitPrice ?? 'none') != 'none',
        );
        setHideInTable(!isHideHeavy);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 修改每行规则明细
  const UpdateItemRule = (rowData: any, beforeData: any) => {
    // 对比data和row中不同的字段
    const auditContent = Object.keys(rowData).reduce((pre: any, cur: any) => {
      if (rowData[cur] !== beforeData[cur]) {
        pre.push({
          before: ['minValue', 'maxValue'].includes(cur)
            ? `(${beforeData.minValue},${beforeData.maxValue}]`
            : beforeData[cur],
          after: ['minValue', 'maxValue'].includes(cur)
            ? `(${rowData.minValue},${rowData.maxValue}]`
            : rowData[cur],
          name: editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    // 过滤无效数据
    const new_auditContent = auditContent.filter((it) => it.name);
    console.log(new_auditContent, 'new_auditContent');
    const new_tableData = tableData.map((item: any) => {
      if (item.id === rowData.id) {
        return {
          ...rowData,
          auditContent: JSON.stringify(auditContent),
        };
      } else {
        return { ...item };
      }
    });
    setTableData(new_tableData);
    return;

    setLoading(true);
    updateItemRule(rowData)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        queryDetail();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const handleAudit = () => {
    const new_tableData = tableData.filter((it) => it.auditContent);
    const params = {
      ...currentRow,
      list: new_tableData,
    };
    console.log(params, 'params');
  };
  useEffect(() => {
    queryDetail();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="里程运费结算规则详情（送宰）"
        visible={pigSlaughterTransModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Button disabled>新增一行</Button>
            <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
              *注意：此处新增或删除后，会对里程运费结算有影响，请注意！！！
            </span>
          </div>
          <Button type="primary" onClick={handleAudit}>
            提交审核
          </Button>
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
              merge(data, range);
              UpdateItemRule(data, row);
            },
            onChange: setEditableRowKeys,
          }}
        />
      </Modal>
    </>
  );
};
export default PigSlaughterTransModalRulesModal;
