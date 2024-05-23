import React, { useState, useEffect } from 'react';
import { Button, message, Table, Input, Popconfirm, Space, Form, Select, Modal, Tag } from 'antd';
import styles from './styles.less';
import {
  queryItemListForFarmByFeeCode,
  updateRuleItemAndSms,
  deleteAndSmsById,
  updateRuleItemApply,
  deleteAndSmsByIdApply,
  deleteRowByIdApply,
  feedCarRuleSyncBatch,
} from '@/services/Rules';

import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import CustomCascader from '@/components/CascaderCustom';
import { getAllLevelLoadingFactory, getAllRegionList } from '@/services/Common';
import { cloneDeep } from 'lodash';
import { getFullPath } from '@/utils/utils';
import UploadModal from '../rule/components/UploadModal';

const QUERY_PARAMS = {
  loadingFarm: '',
  unloadingFarm: '',
  deptName: '',
};
const { confirm } = Modal;
const editColumnsData = [
  {
    title: '装货场名称',
    value: 'loadingFactoryName',
  },
  {
    title: '卸货场名称',
    value: 'unloadingFactoryName',
  },
  {
    title: '结算价格（元/吨）',
    value: 'unitPrice',
  },
  {
    title: '所属大区',
    value: 'deptName',
  },
  {
    title: '备注说明',
    value: 'calcDesc',
  },
];
const FeedCarRule = () => {
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser?.user;
  const { dept: { deptName } = {} } = currentUser;
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [sourceTableData, setSourceTableData] = useState([]);
  const [total, setTotal] = useState(0);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [deptList, setDeptList] = useState([]); //大区列表
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState(null); //提交审核的数据
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [submitType, setSubmitType] = useState('edit'); //提交审核类型  delete 删除

  const ruleCode = 'sr_w_012';
  const feeCode = '3008';
  const [queryParams, setQueryParams] = useState({
    ...QUERY_PARAMS,
  });
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getAllRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data);
      }
    });
  };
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
    } else if (key === 'deptId') {
      newData = {
        ...row,
        deptId: option?.value,
        deptName: option?.label,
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
    // 2023-11-16 校验取消
    const isAdd = !!option?.value?.includes('_add');
    // if (isAdd) {
    //   if (option?.label === row.unloadingFactoryName) {
    //     message.error('装货场与卸货场不能一致');
    //     return;
    //   }
    // } else {
    //   if (option && option?.value !== '-1' && option?.value === row.unloadingFactoryCode) {
    //     message.error('装货场与卸货场不能一致');
    //     return;
    //   }
    // }
    handleUpdateRow(row, 'loadingFactoryInfo', option);
  };
  // 选择卸货场
  const changeUnLoadingFarm = (row: any, value: any, option: any) => {
    // 2023-11-16 校验取消
    const isAdd = !!option?.value?.includes('_add');
    // if (isAdd) {
    //   if (option?.label === row.loadingFactoryName) {
    //     message.error('卸货场与装货场不能一致');
    //     return;
    //   }
    // } else {
    //   if (option && option?.value !== '-1' && option?.value === row.loadingFactoryCode) {
    //     message.error('卸货场与装货场不能一致');
    //     return;
    //   }
    // }
    handleUpdateRow(row, 'unLoadingFactoryInfo', option);
  };
  const changeUnitPrice = (row: any, e: any) => {
    handleUpdateRow(row, 'unitPrice', e?.target?.value);
  };
  const changeCalcDesc = (row: any, e: any) => {
    handleUpdateRow(row, 'calcDesc', e?.target?.value);
  };
  // 查询详情
  const queryDetail = (filterParams: any) => {
    setLoading(true);
    const params = {
      ruleCode,
      feeCode,
      ...filterParams,
    };
    queryItemListForFarmByFeeCode(params)
      .then((res: any) => {
        if (res.code == 200) {
          const data = res.data.map((item) => {
            return {
              ...item,
              isEditing: false,
            };
          });
          setTableData(data);
          setSourceTableData(data);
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
    if (row?.id?.toString()?.indexOf('add') > -1) {
      deleteRow(row.id);
    } else {
      const item = sourceTableData.find((val: any) => val.id == row.id);
      handleUpdateRow(item, 'isEditing', edit);
    }
  };
  // 保存行
  const saveRow = (row: any) => {
    const curRow = { ...row };
    const initRow = sourceTableData.find((it) => it.id === row.id);

    if (
      !curRow.loadingFactoryName ||
      !curRow.unloadingFactoryName ||
      !curRow.unitPrice ||
      !curRow.deptId
    ) {
      message.warning('装货场、卸货场、所属大区、结算价格不能为空！');
      return;
    }
    // if (typeof curRow.id === 'string' && curRow.id.includes('add')) {
    //   curRow.id = null;
    // }
    if (curRow.loadingFactoryCode.includes('_add')) {
      curRow.loadingFactoryCode = '-1';
    }
    if (curRow.unloadingFactoryCode.includes('_add')) {
      curRow.unloadingFactoryCode = '-1';
    }
    const contents = Object.keys(row).reduce((pre: any, cur: any) => {
      if (row[cur] !== initRow[cur]) {
        pre.push({
          before: initRow[cur],
          after: row[cur],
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

    // updateRuleItemAndSms(curRow)
    //   .then((res: any) => {
    //     if (res.code == 200) {
    //       handleUpdateRow(row, 'isEditing', false);
    //       queryDetail(queryParams);
    //     } else {
    //       message.error(res.msg || '系统错误，请稍后重试');
    //     }
    //   })
    //   .catch(() => {
    //     message.error('系统错误，请稍后重试');
    //   });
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
      title: `大区维护饲料车计费规则`,
      oldParam: old_tableData,
      param: new_tableData,
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };
  const handleSave = (otherParams: any) => {
    if (submitType === 'delete') {
      handleDelete(otherParams);
      return;
    }
    const { param } = submitData;

    const params = {
      noticeFlag: 'Y',
      ...submitData,
      ...otherParams,
      param: param.map((item) => {
        const { id, ...rest } = item;
        if (typeof item.id === 'string' && item.id.includes('add') > -1) {
          return {
            ...rest,
          };
        } else {
          return {
            ...item,
          };
        }
      }),
    };

    updateRuleItemApply({ ...params }).then((res: any) => {
      if (res.code === 200) {
        message.success('提交成功');
        queryDetail(queryParams);
      } else {
        message.error(res.msg || '提交失败');
      }
    });
  };
  const handleDelete = (otherParams: any) => {
    deleteRowByIdApply({
      noticeFlag: 'Y',
      ...submitData,
      ...otherParams,
    })
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交审核成功');
        setSelectedRowKeys([]);
        queryDetail(queryParams);
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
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
        queryDetail(queryParams);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 手动同步
  const handleSynchronous = () => {
    confirm({
      title: '提示',
      content: '确定手动同步吗',
      onOk() {
        feedCarRuleSyncBatch({
          ruleCode,
          feeCode,
          ...queryParams,
        }).then((res: any) => {
          if (res.code === 200) {
            message.success('同步成功');
            queryDetail(queryParams);
          }
        });
      },
      onCancel() {
        console.log('Cancel');
      },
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
            changeOnSelect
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
      width: 260,
      render: (text: any, record: any) => {
        if (!record.isEditing) {
          if (record.unloadingFactoryCode == '-1') {
            return <span>{text}</span>;
          }
          const fullOption = getFullPath(allLevelLoadingFactory, record.unloadingFactoryCode);
          fullOption?.shift();
          const path = fullOption?.reduce((a, b) => {
            return a + (a ? '/' : '') + b.label;
          }, '');
          return <span>{path}</span>;
        } else {
          return (
            <CustomCascader
              style={{ width: '100%' }}
              newValue={{ label: record.unloadingFactoryName, value: record.unloadingFactoryCode }}
              options={allLevelLoadingFactory}
              placeholder="请选择或模糊搜索"
              addplaceholder="手动录入选项"
              changeOnSelect
              status={!record.unloadingFactoryName ? 'error' : ''}
              onChange={(val, option) => {
                const current = option?.slice(-1)?.[0];
                changeUnLoadingFarm(record, val, current);
              }}
            />
          );
        }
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
      title: '所属大区',
      dataIndex: 'deptName',
      key: 'deptName',
      width: 150,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Select
            onChange={(e) => handleUpdateRow(record, 'deptId', e)}
            value={record.deptId}
            labelInValue
            style={{ width: '100%' }}
          >
            {deptList.map((it: any) => {
              return (
                <Select.Option key={it.deptId} value={it.deptId}>
                  {it.deptName}
                </Select.Option>
              );
            })}
          </Select>
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      ellipsis: true,
      width: 220,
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
      title: '审核状态',
      dataIndex: 'approvalStatus',
      key: 'approvalStatus',
      width: 100,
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
      width: 80,
      align: 'center',
      fixed: 'right',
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
                {record.approvalStatus === '审核中' ? (
                  ''
                ) : (
                  <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
                )}
                {/* <Popconfirm
                  title="删除此行?"
                  onConfirm={() => deleteRow(record.id)}
                  okText="确定"
                  cancelText="取消"
                  className={styles.__popconfirm}
                >
                  <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
                </Popconfirm> */}
              </>
            )}
          </div>
        );
      },
    },
  ];
  // 查询输入框
  const inputChange = (val: string, name: string) => {
    setQueryParams({
      ...queryParams,
      [name]: val,
    });
  };
  // 查询
  const handleSearch = () => {
    queryDetail(queryParams);
  };
  // 重置
  const handleReset = () => {
    setQueryParams({
      ...QUERY_PARAMS,
    });
    queryDetail(QUERY_PARAMS);
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };
  // 批量删除
  const handleBatchDelete = () => {
    setSubmitType('delete');
    // 用selectedRowKeys过滤sourceTableData
    const initArr = sourceTableData.filter((obj) => selectedRowKeys.includes(obj.id));
    const new_tableData = tableData.filter((obj) => selectedRowKeys.includes(obj.id));

    const params = {
      title: '大区维护饲料车计费规则',
      oldParam: initArr,
      param: new_tableData.map((item: any) => {
        return {
          ...item,
          contents: [
            {
              name: `${item.loadingFactoryName}-${item.unloadingFactoryName}`,
              before: '正常',
              after: '删除',
            },
          ],
        };
      }),
    };
    setUpdateVisible(true);
    setSubmitData(params);
  };
  useEffect(() => {
    queryDetail(queryParams);
    getAllFactory();
    getUserRegionList();
  }, []);
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
  };
  return (
    <div style={{ padding: 10 }}>
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}

      <Form layout={'inline'} style={{ marginBottom: 10 }}>
        <Form.Item label="所属大区">
          <Input
            placeholder="请输入大区"
            onChange={(e) => {
              inputChange(e.target.value, 'deptName');
            }}
            value={queryParams.deptName}
          />
        </Form.Item>
        <Form.Item label="装货场">
          <Input
            placeholder="请输入装货场"
            onChange={(e) => {
              inputChange(e.target.value, 'loadingFarm');
            }}
            value={queryParams.loadingFarm}
          />
        </Form.Item>
        <Form.Item label="卸货场">
          <Input
            placeholder="请输入卸货场"
            onChange={(e) => {
              inputChange(e.target.value, 'unloadingFarm');
            }}
            value={queryParams.unloadingFarm}
          />
        </Form.Item>
        <Form.Item>
          <Button onClick={handleReset} style={{ marginRight: 5 }}>
            重置
          </Button>
          <Button type="primary" onClick={handleSearch}>
            查询
          </Button>
        </Form.Item>
      </Form>
      <div className={styles.btnWarp}>
        <Button type="primary" onClick={addRow}>
          新增一行
        </Button>
        <Space>
          <Button type="primary" onClick={handleAudit}>
            提交审核
          </Button>
          <Button type="primary" onClick={handleBatchDelete} disabled={!selectedRowKeys.length}>
            批量删除
          </Button>
          <Button onClick={handleSynchronous}>手动同步</Button>
        </Space>
      </div>
      <div className={styles.btnWarp}>
        <span style={{ color: 'red', fontSize: '12px' }}>
          *注意：此处新增或删除后，默认同步更新结算规则一、结算规则二的饲料规则，会对结算单产生影响，请谨慎操作！
        </span>
        <span style={{ fontSize: '12px' }}>支持筛选条件下的数据同步</span>
      </div>
      <Table
        columns={columns}
        loading={loading}
        bordered
        rowKey="id"
        scroll={{ x: 1200 }}
        dataSource={tableData}
        rowSelection={rowSelection}
        pagination={{
          total: total,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => {
            return `共 ${total} 条`;
          },
        }}
      />
    </div>
  );
};
export default FeedCarRule;
