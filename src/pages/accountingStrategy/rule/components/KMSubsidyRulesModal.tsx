import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Input, InputNumber, Space } from 'antd';
// import ProTable from '@ant-design/pro-table';
import styles from '@/pages/commonStyle.less';
import { EditOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import { queryItemListByFeeCode, updateItemRule, update3007GLBTF } from '@/services/Rules';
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
        const { minValue, maxValue, isEditing } = record;
        return !isEditing ? (
          <span>
            ({minValue},{maxValue}]
          </span>
        ) : (
          <span>
            <InputNumber
              defaultValue={minValue}
              onChange={(value) => changeMinValue(record, value)}
              controls={true}
              min={0}
              precision={0}
              status={!minValue && minValue != 0 ? 'error' : ''}
            />
            <div>-</div>
            <InputNumber
              defaultValue={maxValue}
              onChange={(value) => changeMaxValue(record, value)}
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
            defaultValue={text}
            onChange={(value) => changeUnitPrice(record, value)}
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
            defaultValue={text}
            onChange={(value) => changeFixedFee(record, value)}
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
            <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />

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
    if (
      (!row.minValue && row.minValue != 0) ||
      (!row.maxValue && row.maxValue != 0) ||
      (!row.unitPrice && row.unitPrice != 0) ||
      (!row.fixedFee && row.fixedFee != 0)
    ) {
      message.warning('运输区间、公里补贴费、固定费不能为空！');
      return;
    }
    // 从 指定车辆结算规则详情(物流公司对承运商结算车辆)页面打开此弹窗
    if (formType === 'allRules') {
      let params = { ...row };
      if (typeof row.id === 'string' && row.id.includes('add')) {
        delete params.id;
      }
      update3007GLBTF(params)
        .then((res: any) => {
          if (res.code == 200) {
            handleUpdateRow(row, 'isEditing', false);
            queryDetail();
            message.success('保存成功');
          } else {
            message.error(res.msg || '系统错误，请稍后重试');
          }
        })
        .catch(() => {
          message.error('系统错误，请稍后重试');
        });
      return;
    }
    updateItemRule(row)
      .then((res: any) => {
        if (res.code == 200) {
          handleUpdateRow(row, 'isEditing', false);
          queryDetail();
        } else {
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch(() => {
        message.error('系统错误，请稍后重试');
      });
  };
  // 修改最小值
  const changeMinValue = (row: any, value: any) => {
    handleUpdateRow(row, 'minValue', value);
  };
  // 修改最大值
  const changeMaxValue = (row: any, value: any) => {
    handleUpdateRow(row, 'minValue', value);
  };
  // 修改价格
  const changeUnitPrice = (row: any, value: any) => {
    handleUpdateRow(row, 'unitPrice', value);
  };
  // 修改固定费
  const changeFixedFee = (row: any, value: any) => {
    handleUpdateRow(row, 'fixedFee', value);
  };
  // 修改备注
  const changeCalcDesc = (row: any, e: any) => {
    handleUpdateRow(row, 'calcDesc', e?.target?.value);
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
          <Button disabled={formType !== 'allRules'} onClick={addRow}>
            新增一行
          </Button>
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
