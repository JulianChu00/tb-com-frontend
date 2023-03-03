/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-02-15 09:02:37
 * @LastEditTime: 2023-02-24 09:21:20
 */
import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Select, Input, InputNumber, Popconfirm, Space } from 'antd';
import styles from '@/pages/commonStyle.less';
import {
  queryFixedFactoryPlateList,
  addFixedFactoryPlate,
  deleteSettleRuleByRuleCode,
  updateFixedFactoryPlate,
} from '@/services/Rules';
import { getCarList } from '@/services/Basic';
import FixedFeeModal from './FixedFeeModal';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
const { Search } = Input;
interface modalProps {
  currentRow: any;
  fixedCarModal: boolean;
  setFixedCarModal: (val: boolean) => void;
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
            onChange={(value, option) => handleUpdateRow(record, 'plateNumber', option.plateNumber)}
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
      dataIndex: 'mileageFeeValue',
      key: 'mileageFeeValue',
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            /* TODO:待修改 */
            onChange={(value) => handleUpdateRow(record, 'mileageFeeValue', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.mileageFeeValue && record.mileageFeeValue != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '价格（包车费）',
      dataIndex: 'rentalFeeValue',
      key: 'rentalFeeValue',
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => handleUpdateRow(record, 'rentalFeeValue', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.rentalFeeValue && record.rentalFeeValue != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcRuleDesc',
      key: 'calcRuleDesc',
      width: 200,

      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            defaultValue={text}
            onChange={(e) => handleUpdateRow(record, 'calcRuleDesc', e?.target?.value)}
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
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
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
          <Space style={{ color: '#1890ff', fontSize: '16px' }}>
            <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
            <SearchOutlined
              onClick={() => {handleSelect(record)}}
              style={{ cursor: 'pointer' }}
            />
            <Popconfirm
              title="删除此行?"
              onConfirm={() => deleteRow(record)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ cursor: 'pointer' }} />
            </Popconfirm>
          </Space>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [selectItem,setSelectItem]=useState({})
  // 查询参数
  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 10,
    plateNumber: '',
  });
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const { fixedCarModal, setFixedCarModal, currentRow } = props;

  // 查询详情
  const queryDetail = (filterParams: any) => {
    setLoading(true);
    const { category, carTypeCode, deptId } = currentRow;
    const params = {
      ...filterParams,
      category,
      deptId,
      carTypeCode,
    };
    queryFixedFactoryPlateList(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.rows);
          setTotal(res.total || 0);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const handleSearch = (value: string) => {
    const params = {
      ...queryParams,
      plateNumber: value,
    };
    setQueryParams({
      ...params,
    });
    queryDetail(params);
  };
  // 获取所有可用车辆（车牌）
  const getAllPlateNumber = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  const handleSelect=(record:any)=>{
    setSelectItem(record)
    setFixedFeeModalVisible(true)
  }
  // 新增一行
  const addRow = () => {
    const { category, deptName, deptId } = currentRow;

    const newLine = {
      id: 'add' + Date.now(),
      isEditing: true,
      category,
      deptId,
      deptName,
      carTypeCode: 10,
      carTypeDesc: '固定场车牌',
      mileageFeeValue: 0,
      rentalFeeValue: 0,
      calcRuleDesc: '',
      plateNumber: '',
    };
    const copy = [newLine, ...tableData];
    setTableData(copy);
    setTotal(copy.length);
  };
  const handleCancel = () => {
    setFixedCarModal(false);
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
    handleUpdateRow(row, 'isEditing', status);

    // 取消
    if (!status) {
      if (typeof row.id === 'string' && row.id.includes('add')) {
        deleteRow(row);
        return;
      }
      queryDetail(queryParams);
    }
  };
  // 保存行
  const saveRow = (row: any) => {
    if (!row.plateNumber || (!row.mileageFeeValue && row.rentalFeeValue != 0)) {
      message.warning('车牌号与价格不能为空！');
      return;
    }
  
    if (typeof row.id === 'string' && row.id.includes('add')) {
      delete row.id;
      handleCreate(row);
      return;
    }
    updateFixedFactoryPlate(row)
      .then((res: any) => {
        if (res.code == 200) {
          handleUpdateRow(row, 'isEditing', false);
          queryDetail(queryParams);
        } else {
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch(() => {
        message.error('系统错误，请稍后重试');
      });
  };
  const handleCreate = (row: any) => {
    addFixedFactoryPlate(row)
      .then((res: any) => {
        if (res.code == 200) {
          handleUpdateRow(row, 'isEditing', false);
          queryDetail(queryParams);
        } else {
          handleUpdateRow(row, 'id',   'add' + Date.now(),);
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch(() => {
        message.error('系统错误，请稍后重试');
      });
  };
  // 删除行
  const deleteRow = (record: any) => {
    const { id, ruleCode } = record;
    if (typeof id === 'string' && id.includes('add')) {
      const copy = [...tableData];
      const index = copy.findIndex((item) => {
        return item.id === id;
      });
      copy.splice(index, 1);
      setTableData(copy);
      setTotal(copy.length);
      return;
    }
    setLoading(true);
    deleteSettleRuleByRuleCode({ ruleCode })
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        queryDetail(queryParams);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };

  useEffect(() => {
    queryDetail(queryParams);
    getAllPlateNumber();
  }, []);

  const FixedFeeModalProps = {
    currentRow:selectItem,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
  };
  return (
    <>
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}

      <Modal
        width={950}
        title="指定车辆结算规则详情（固定场车辆）"
        visible={fixedCarModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Button type="primary" onClick={addRow}>
              新增一行
            </Button>
            <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
              *注意：此处新增或删除后，会对结算有影响，请注意！！！
            </span>
          </div>
          <div>
            <Search placeholder="输入车牌号查询" onSearch={handleSearch} enterButton="查询" />
          </div>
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
            current: queryParams.pageNum,
            pageSize: queryParams.pageSize,
            showTotal: (total) => {
              return `共 ${total} 条`;
            },
            onChange: (page: number, pageSize: number) => {
              const obj = {
                pageNum: page,
                pageSize,
              };
              const params = {
                ...queryParams,
                ...obj,
              };
              setQueryParams(params);
              queryDetail(params);
            },
          }}
        />
      </Modal>
    </>
  );
};
export default CarModal;
