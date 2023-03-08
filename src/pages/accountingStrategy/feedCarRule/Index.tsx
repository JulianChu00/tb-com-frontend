import React, { useState, useEffect } from 'react';
import { Button, message, Table, Select, Input, Popconfirm, Space } from 'antd';
import styles from './styles.less';
import {
  queryItemListForFarmByFeeCode,
  updateRuleItemAndSms,
  deleteAndSmsById,
} from '@/services/Rules';
import { getAllFeedUnit, getAllFeedFarm } from '@/services/Logistics';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import CustomCascader from '@/components/CascaderCustom';
import { getAllLevelLoadingFactory } from '@/services/Common';
import { cloneDeep } from 'lodash';

const FeedCarRule = () => {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const { dept: { deptName } = {} } = currentUser;
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [sourceTableData, setSourceTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [allLoadingFarm, setAllLoadingFarm] = useState([]); // 所有装货场
  const [allUnloadingFarm, setAllUnloadingFarm] = useState([]); // 所有卸货场
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [extraParams, setExtraParams] = useState({});
  const ruleCode = 'sr_w_012';
  const feeCode = '3008';

  // 更新行-通用方法
  const handleUpdateRow = (row: any, key: any, option: any) => {
    let newData;
    if (key == 'loadingFactoryInfo') {
      newData = {
        ...row,
        loadingFactoryName: option?.label,
        loadingFactoryCode: option?.value,
      };
    } else if (key == 'unLoadingFactoryInfo') {
      newData = {
        ...row,
        unloadingFactoryName: option?.label,
        unloadingFactoryCode: option?.value,
      };
    } else {
      newData = {
        ...row,
        [key]: option,
      };
    }
    const copyTable = cloneDeep(tableData);
    const index = tableData.findIndex((val: any) => val.id == row.id);
    copyTable.splice(index, 1, newData);
    setTableData(copyTable);
  };
  // 选择装货场
  const changeLoadingFarm = (row: any, value: any, option: any) => {
    const isAdd = !!option?.value?.includes('_add');
    if (isAdd) {
      if (option?.label === row.unloadingFactoryName) {
        message.error('装货场与卸货场不能一致');
        return;
      }
    } else {
      if (option && option?.value !== '-1' && option?.value === row.unloadingFactoryCode) {
        message.error('装货场与卸货场不能一致');
        return;
      }
    }
    handleUpdateRow(row, 'loadingFactoryInfo', option);
  };
  // 选择卸货场
  const changeUnLoadingFarm = (row: any, value: any, option: any) => {
    const isAdd = !!option?.value?.includes('_add');
    if (isAdd) {
      if (option?.label === row.loadingFactoryName) {
        message.error('卸货场与装货场不能一致');
        return;
      }
    } else {
      if (option && option?.value !== '-1' && option?.value === row.loadingFactoryCode) {
        message.error('卸货场与装货场不能一致');
        return;
      }
    }
    handleUpdateRow(row, 'unLoadingFactoryInfo', option);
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
          setSourceTableData(res.data);
          setTotal(res.data?.length || 0);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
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
  // 编辑行
  const editRow = (row: any, edit: boolean = true) => {
    if (row.id.toString().indexOf('add') > -1) {
      deleteRow(row.id);
    } else {
      const item = sourceTableData.find((val: any) => val.id == row.id);
      handleUpdateRow(item, 'isEditing', edit);
    }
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
    if (row.loadingFactoryCode.includes('_add')) {
      row.loadingFactoryCode = '-1';
    }
    if (row.unloadingFactoryCode.includes('_add')) {
      row.unloadingFactoryCode = '-1';
    }
    updateRuleItemAndSms(row)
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
    deleteAndSmsById({ id })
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
  const columns = [
    {
      title: '装货场名称',
      dataIndex: 'loadingFactoryName',
      key: 'loadingFactoryName',
      width: 220,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <CustomCascader
            style={{ width: '100%' }}
            newValue={{ label: record.loadingFactoryName, value: record.loadingFactoryCode }}
            options={allLevelLoadingFactory}
            placeholder="请选择或模糊搜索"
            addplaceholder="手动录入选项"
            status={!record.loadingFactoryName ? 'error' : ''}
            onChange={(val, option) => {
              const current = option?.slice(-1)?.[0];
              changeLoadingFarm(record, val, current);
            }}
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
          <CustomCascader
            style={{ width: '100%' }}
            newValue={{ label: record.unloadingFactoryName, value: record.unloadingFactoryCode }}
            options={allLevelLoadingFactory}
            placeholder="请选择或模糊搜索"
            addplaceholder="手动录入选项"
            status={!record.unloadingFactoryName ? 'error' : ''}
            onChange={(val, option) => {
              const current = option?.slice(-1)?.[0];
              changeUnLoadingFarm(record, val, current);
            }}
          />
        );
      },
    },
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
      width: 120,
      align: 'center',
      render: (text: string, record: any) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {record.isEditing ? (
              <Space size={0}>
                <Button type="link" size="small" onClick={() => saveRow(record)}>
                  保存
                </Button>
                <Button type="link" size="small" onClick={() => editRow(record, false)}>
                  取消
                </Button>
              </Space>
            ) : (
              <>
                <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
                <Popconfirm
                  title="删除此行?"
                  onConfirm={() => deleteRow(record.id)}
                  okText="确定"
                  cancelText="取消"
                  className={styles.__popconfirm}
                >
                  <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
                </Popconfirm>
              </>
            )}
          </div>
        );
      },
    },
  ];

  useEffect(() => {
    queryDetail();
    getAllFactory();
    getAllLoadingFarm();
    getAllUnloadingFarm();
  }, []);
  return (
    <>
      <div style={{ marginBottom: '10px' }}>
        <Button type="primary" onClick={addRow}>
          新增一行
        </Button>
        <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
          *注意：此处新增或删除后，会对结算有影响，请注意！！！
        </span>
      </div>
      <Table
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
    </>
  );
};
export default FeedCarRule;
