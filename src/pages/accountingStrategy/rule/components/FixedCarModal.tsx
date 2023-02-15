import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Select, Input, InputNumber, Popconfirm } from 'antd';
import styles from '@/pages/commonStyle.less';
import { queryItemListForFarmByFeeCode, updateItemRule, deleteRowById } from '@/services/Rules';
import { getCarList } from '@/services/Basic';
import { EditOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
interface modalProps {
  currentRow: object;
  carModalVisible: boolean;
  setCarModalVisible: (val: boolean) => void;
}
const CarModal: React.FC<modalProps> = (props) => {
  const columns = [
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            showSearch
            value={text}
            options={allPlateNumber}
            fieldNames={{ label: 'plateNumber', value: 'plateNumber' }}
            onChange={(value, option) => changePlateNumber(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.plateNumber ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.plateNumber ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '运费单价',
      dataIndex: '',
      key: '',
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            /* TODO:待修改 */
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
      title: '价格（包车费）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 150,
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
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      ellipsis: true,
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
            <Popconfirm
              title="删除此行?"
              onConfirm={() => deleteRow(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
            </Popconfirm>
          </div>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const { carModalVisible, setCarModalVisible, currentRow } = props;
  const { ruleCode, rentalFeeCode: feeCode } = currentRow;

  // 选择车牌
  const changePlateNumber = (row: any, value: any, option: any) => {
    handleUpdateRow(row, 'plateNumber', option.plateNumber);
  };
  // 修改价格
  const changeUnitPrice = (row: any, value: any) => {
    handleUpdateRow(row, 'unitPrice', value);
  };
  // 修改备注
  const changeCalcDesc = (row: any, e: any) => {
    handleUpdateRow(row, 'calcDesc', e?.target?.value);
  };
  // 查询详情
  const queryDetail = () => {
    setLoading(true);
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListForFarmByFeeCode(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.data);
          setTotal(res.data?.length || 0);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 获取所有可用车辆（车牌）
  const getAllPlateNumber = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  // 新增一行
  const addRow = () => {
    const newLine = {
      id: 'add' + Date.now(),
      loadingFactoryName: '',
      unloadingFactoryName: '',
      unitPrice: '',
      calcDesc: '',
      isEditing: true,
      ruleCode,
      feeCode,
      category: 2,
      itemCategory: 5, // 车辆
    };
    const copy = [...tableData];
    copy.unshift(newLine);
    setTableData(copy);
    setTotal(copy.length);
  };
  const handleCancel = () => {
    setCarModalVisible(false);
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
  const editRow = (row: any) => {
    handleUpdateRow(row, 'isEditing', true);
  };
  // 保存行
  const saveRow = (row: any) => {
    if (!row.plateNumber || (!row.unitPrice && row.unitPrice != 0)) {
      message.warning('车牌号与价格不能为空！');
      return;
    }
    if (typeof row.id === 'string' && row.id.includes('add')) {
      delete row.id;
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
  // 删除行
  const deleteRow = (id: any) => {
    if (typeof id === 'string' && id.includes('add')) {
      const copy = [...tableData];
      const index = copy.findIndex((item) => {
        return item.id === id;
      });
      copy.splice(index, 1);
      setTableData(copy);
      setTotal(copy.length);
      return
    }
    setLoading(true);
    deleteRowById({ id })
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        queryDetail();
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };

  useEffect(() => {
    queryDetail();
    getAllPlateNumber();
  }, []);
  return (
    <>
      <Modal
        width={950}
        title="指定车辆结算规则详情（固定场车辆）"
        visible={carModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button type="primary" onClick={addRow}>
            新增一行
          </Button>
          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对结算有影响，请注意！！！
          </span>
        </div>
        <Table
          className={styles.proTable}
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          dataSource={tableData}
          pagination={{
            total: total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => {
              return `共 ${total} 条`;
            },
          }}
        />
      </Modal>
    </>
  );
};
export default CarModal;
