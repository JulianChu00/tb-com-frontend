import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Select, Input, InputNumber } from 'antd';
import styles from '@/pages/commonStyle.less';
import { queryItemListByFeeCode, updateItemRule } from '@/services/Rules';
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
            <DeleteOutlined disabled style={{ marginLeft: '20px', cursor: 'no-drop' }} />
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
    const { ruleCode, rentalFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
    };
    queryItemListByFeeCode(params)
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
      id: Date.now(),
      loadingFactoryName: '',
      unloadingFactoryName: '',
      unitPrice: '',
      calcDesc: '',
      isEditing: true,
    };
    const copy = [...tableData];
    copy.push(newLine);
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
    // console.log('copyTable:', copyTable);
    setTableData(copyTable);
  };
  // 编辑行
  const editRow = (row: any) => {
    handleUpdateRow(row, 'isEditing', true);
  };
  // 保存行
  const saveRow = (row: any) => {
    updateItemRule(row).then((res:any)=>{
      if(res.code==200){
        handleUpdateRow(row, 'isEditing', false);
      }
    })
  };

  useEffect(() => {
    queryDetail();
    getAllPlateNumber();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="指定车辆结算规则详情（饲料运输）"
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
