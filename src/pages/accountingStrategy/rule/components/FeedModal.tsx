import React, { useState, useEffect } from 'react';
import { Modal, Button, message, Table, Select, Input, Popconfirm, Space } from 'antd';
import styles from '@/pages/commonStyle.less';
import { queryItemListForFarmByFeeCode, updateItemRule, deleteRowById } from '@/services/Rules';
import { getAllFeedUnit, getAllFeedFarm } from '@/services/Logistics';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
interface modalProps {
  currentRow: object;
  feedModalVisible: boolean;
  setFeedModalVisible: (val: boolean) => void;
}
const FeedModal: React.FC<modalProps> = (props) => {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const { dept: { deptName } = {} } = currentUser;

  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [allLoadingFarm, setAllLoadingFarm] = useState([]); // 所有装货场
  const [allUnloadingFarm, setAllUnloadingFarm] = useState([]); // 所有卸货场
  const { feedModalVisible, setFeedModalVisible, currentRow } = props;
  const { ruleCode, mileageFeeCode: feeCode } = currentRow;

  const ableColumns = [
    {
      title: '装货场名称',
      dataIndex: 'loadingFactoryName',
      key: 'loadingFactoryName',
      width: 220,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            showSearch
            value={text}
            options={allLoadingFarm}
            fieldNames={{ label: 'factoryName', value: 'factoryCode' }}
            onChange={(value: any, option: any) => changeLoadingFarm(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.factoryName ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.loadingFactoryName ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '卸货场名称',
      dataIndex: 'unloadingFactoryName',
      key: 'unloadingFactoryName',
      width: 160,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            showSearch
            value={text}
            options={allUnloadingFarm}
            fieldNames={{ label: 'departmentName', value: 'departmentCode' }}
            onChange={(value, option) => changeUnLoadingFarm(record, value, option)}
            style={{ width: '100%' }}
            filterOption={(input, option) =>
              (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase())
            }
            status={!record.unloadingFactoryName ? 'error' : ''}
          />
        );
      },
    },
  ];
  let columns = [
    {
      title: '结算价格（元/吨）',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 100,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            defaultValue={text}
            status={!record.unitPrice && record.unitPrice !== 0 ? 'error' : ''}
            onChange={(e) => changeUnitPrice(record, e)}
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
  if (currentRow.carTypeCode !== -1) {
    columns = ableColumns.concat(columns);
  }
  // 选择装货场
  const changeLoadingFarm = (row: any, value: any, option: any) => {
    handleUpdateRow(row, 'loadingFactoryName', option.factoryName);
  };
  // 选择卸货场
  const changeUnLoadingFarm = (row: any, value: any, option: any) => {
    handleUpdateRow(row, 'unloadingFactoryName', option.departmentName);
  };
  const changeUnitPrice = (row: any, e: any) => {
    handleUpdateRow(row, 'unitPrice', e?.target?.value);
  };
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
  // 获取所有装货场
  const getAllLoadingFarm = () => {
    getAllFeedFarm('').then((res: any) => {
      if (res.code == 200) {
        setAllLoadingFarm(res.data);
      }
    });
  };
  // 获取所有卸货场
  const getAllUnloadingFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        setAllUnloadingFarm(res.data);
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
      calcDesc: deptName,
      isEditing: true,
      ruleCode,
      feeCode,
      category: 2,
      itemCategory: 4, // 饲料
    };
    const copy = [...tableData];
    copy.unshift(newLine);
    setTableData(copy);
    setTotal(copy.length);
  };
  const handleCancel = () => {
    setFeedModalVisible(false);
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
  const editRow = (row: any, status: boolean = true) => {
    handleUpdateRow(row, 'isEditing', status);
  };
  // 保存行
  const saveRow = (row: any) => {
    if (!row.loadingFactoryName || !row.unloadingFactoryName || !row.unitPrice) {
      message.warning('装货场、卸货场、结算价格不能为空！');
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
    if (id === undefined || (typeof id === 'string' && id.includes('add'))) {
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
    getAllLoadingFarm();
    getAllUnloadingFarm();
  }, []);
  return (
    <>
      <Modal
        width={'80%'}
        title="运费结算规则详情（饲料）"
        visible={feedModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px' }}>
          <Button type="primary" onClick={addRow} disabled={currentRow.carTypeDesc === '所有车型'}>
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
export default FeedModal;
