/*
 * @fileTile:
 * @Description: 所有业务类型规则
 * @Autor: zsf
 * @Date: 2023-02-27 11:03:19
 * @LastEditTime: 2024-05-25 16:21:46
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  Table,
  Button,
  InputNumber,
  Input,
  Select,
  Space,
  message,
  Popconfirm,
  Tag,
} from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import FixedFeeModal from './FixedFeeModal';
import {
  queryFixedFactoryPlateList,
  deleteSettleRuleByRuleCode,
  deleteSettleRuleByRuleCodeApply,
  add4CarrierPlateNumber,
  update4CarrierPlateNumber,
  update4CarrierPlateNumberApply,
  add4CarrierPlateNumberApply,
} from '@/services/Rules';
import { getCarList } from '@/services/Basic';
import KMSubsidyRulesModal from './KMSubsidyRulesModal';
import UploadModal from './UploadModal';

const { Search } = Input;
const editColumnsData = [
  {
    title: '车牌号',
    value: 'plateNumber',
  },
  {
    title: '尿素费',
    value: 'ureaFeeValue',
  },
  {
    title: '公里补贴费(元/KM)',
    value: 'subsidyFeeValue',
  },
  {
    title: '租赁费(包月)',
    value: 'rentalFeeValue',
  },
  {
    title: '里程单价(元/KM)',
    value: 'mileageFeeValue',
  },
  {
    title: '吨位单价(元/吨)',
    value: 'tonnageFeeValue',
  },
  {
    title: '备注说明',
    value: 'calcRuleDesc',
  },
];
export default function AllRulesModal(props: any) {
  const { allRuleVisible, currentRow, setAllRuleVisible } = props;
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [selectItem, setSelectItem] = useState({});
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const [selectRow, setSelectRow] = useState({});
  const [KMSubsidyRulesModalVisible, setKMSubsidyRulesModalVisible] = useState(false); // 公里补贴结算规则详情弹窗
  const [sourceTableData, setSourceTableData] = useState([]);
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [submitType, setSubmitType] = useState('edit'); //提交审核类型  delete 删除

  // 查询参数
  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 10,
    plateNumber: '',
  });

  const handleCancel = () => {
    setAllRuleVisible(false);
  };
  // 获取所有可用车辆（车牌）
  const getAllPlateNumber = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setAllPlateNumber(res.data);
      }
    });
  };
  // 查询列表
  const queryData = (filterParams: any) => {
    setLoading(true);
    const { category, carTypeCode } = currentRow;
    const params = {
      ...filterParams,
      category,
      carTypeCode,
    };
    queryFixedFactoryPlateList(params)
      .then((res: any) => {
        if (res.code == 200) {
          setTableData(res.rows);
          setSourceTableData(res.rows);
          setTotal(res.total || 0);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  useEffect(() => {
    queryData(queryParams);
    getAllPlateNumber();
  }, []);

  const handleSearch = (value: string) => {
    const params = {
      ...queryParams,
      plateNumber: value,
    };
    setQueryParams({
      ...params,
    });
    queryData(params);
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
        queryData(queryParams);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 编辑行
  const editRow = (row: any, status: boolean = true) => {
    handleUpdateRow(row, 'isEditing', status);
  };
  // 查看公里补贴费详细规则
  const viewRules = (row: string, type: string) => {
    setSelectRow(row);
    if (type === 'subsidyFeeValue') {
      // 公里补贴费
      setKMSubsidyRulesModalVisible(true);
    }
  };

  const addRow = () => {
    const { category, carTypeCode } = currentRow;
    const newLine = {
      id: 'add' + Date.now(),
      isEditing: true,
      category,
      carTypeCode,
      carTypeDesc: '车牌号规则',
      ureaFeeValue: 0,
      subsidyFeeValue: 0,
      rentalFeeValue: 0,
      mileageFeeValue: 0,
      tonnageFeeValue: 0,
      calcRuleDesc: '',
      plateNumber: '',
    };
    const copy = [newLine, ...tableData];
    setTableData(copy);
    setTotal(total + 1);
  };

  const handleSelect = (record: any) => {
    setSelectItem(record);
    setFixedFeeModalVisible(true);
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
  // 保存行
  const saveRow = (row: any) => {
    if (
      !row.plateNumber ||
      (!row.ureaFeeValue && row.ureaFeeValue != 0) ||
      (!row.rentalFeeValue && row.rentalFeeValue != 0) ||
      (!row.tonnageFeeValue && row.tonnageFeeValue != 0) ||
      (!row.mileageFeeValue && row.mileageFeeValue != 0)
    ) {
      message.warning('车牌号、尿素费、租赁费、里程单价、吨位单价不能为空！');
      return;
    }
    const beforeData = sourceTableData.find((it) => it.id === row.id) || {};
    const contents = Object.keys(row).reduce((pre: any, cur: any) => {
      if (row[cur] !== beforeData[cur]) {
        pre.push({
          before: beforeData[cur],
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
  };
  const handleCreate = (params: any) => {
    if (!params.param.length) return;
    setLoading(true);
    add4CarrierPlateNumberApply(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          handleCancel();
          message.success('新增数据提交审核成功');
        } else {
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch(() => {
        message.error('系统错误，请稍后重试');
      });
  };
  const handleEdit = (params: any) => {
    if (!params.param.length) return;
    setLoading(true);
    update4CarrierPlateNumberApply(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          handleCancel();
          message.success('修改数据提交审核成功');
        } else {
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch(() => {
        message.error('系统错误，请稍后重试');
      });
  };
  const columns = [
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 200,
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
      title: (
        <>
          <span>尿素费</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'ureaFeeValue',
      key: 'ureaFeeValue',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => handleUpdateRow(record, 'ureaFeeValue', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.ureaFeeValue && record.ureaFeeValue != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: (
        <>
          <span>公里补贴费</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'subsidyFeeValue',
      key: 'subsidyFeeValue',
      width: 120,
      render: (text: any, record: any) => {
        return (
          <a
            onClick={() => {
              viewRules(record, 'subsidyFeeValue');
            }}
          >
            查看规则
          </a>
        );
        // return !record.isEditing ? (
        //   <span>{text}</span>
        // ) : (
        //   <InputNumber
        //     defaultValue={text}
        //     onChange={(value) => handleUpdateRow(record, 'subsidyFeeValue', value)}
        //     controls={false}
        //     min={0}
        //     precision={2}
        //     status={!record.subsidyFeeValue && record.subsidyFeeValue != 0 ? 'error' : ''}
        //   />
        // );
      },
    },
    {
      title: (
        <>
          <span>租赁费</span>
          <br />
          <span>(包月)</span>
        </>
      ),
      dataIndex: 'rentalFeeValue',
      key: 'rentalFeeValue',
      width: 120,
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
      title: (
        <>
          <span>里程单价</span>
          <br />
          <span>(元/KM)</span>
        </>
      ),
      dataIndex: 'mileageFeeValue',
      key: 'mileageFeeValue',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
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
      title: (
        <>
          <span>吨位单价</span>
          <br />
          <span>(元/吨)</span>
        </>
      ),
      dataIndex: 'tonnageFeeValue',
      key: 'tonnageFeeValue',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <InputNumber
            defaultValue={text}
            onChange={(value) => handleUpdateRow(record, 'tonnageFeeValue', value)}
            controls={false}
            min={0}
            precision={2}
            status={!record.tonnageFeeValue && record.tonnageFeeValue != 0 ? 'error' : ''}
          />
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcRuleDesc',
      key: 'calcRuleDesc',
      width: 120,
      render: (text: any, record: any) => {
        return !record.isEditing ? (
          <span>{text}</span>
        ) : (
          <Input
            placeholder="请输入200字以内汉字"
            value={text}
            onChange={(e) => handleUpdateRow(record, 'calcRuleDesc', e.target.value)}
          />
        );
      },
    },
    {
      title: '操作人',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
      render: (_, record: any) => {
        return <span>{record.updateBy || record.createBy}</span>;
      },
    },
    {
      title: '修改时间',
      dataIndex: 'fixedFee',
      key: 'fixedFee',
      width: 120,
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
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {record.approvalStatus === '审核中' ? (
              ''
            ) : (
              <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
            )}

            <SearchOutlined
              onClick={() => {
                handleSelect(record);
              }}
              style={{ cursor: 'pointer', marginLeft: '10px' }}
            />
            {/* <Popconfirm
              title="删除此行?"
              onConfirm={() => deleteRow(record)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ cursor: 'pointer', marginLeft: '10px', color: 'red' }} />
            </Popconfirm> */}
          </div>
        );
      },
    },
  ];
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
      title: `${currentRow.deptName}-指定车辆结算规则详情(物流公司对承运商结算车辆)`,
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
    const addParam =
      param.filter((it) => typeof it.id === 'string' && it.id.includes('add') > -1) || [];
    const editParam = param.filter((it) => typeof it.id === 'number') || [];
    const addParams = {
      ...submitData,
      ...otherParams,
      oldParam: [],
      param: addParam.map((item) => {
        const { id, ...rest } = item;
        return {
          ...rest,
        };
      }),
    };
    const editParams = {
      ...submitData,
      ...otherParams,
      param: editParam,
    };
    handleCreate(addParams);
    handleEdit(editParams);
  };
  const handleDelete = (otherParams: any) => {
    deleteSettleRuleByRuleCodeApply({
      ...submitData,
      ...otherParams,
    })
      .then((res: any) => {
        setLoading(false);
        if (res.code == 200) {
          handleCancel();
          message.success('提交审核成功');
          setSelectedRowKeys([]);
        } else {
          message.error(res.msg || '系统错误，请稍后重试');
        }
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 批量删除
  const handleBatchDelete = () => {
    setSubmitType('delete');
    // 用selectedRowKeys过滤sourceTableData
    const initArr = sourceTableData.filter((obj) => selectedRowKeys.includes(obj.id));
    const new_tableData = tableData.filter((obj) => selectedRowKeys.includes(obj.id));
    const params = {
      title: `${currentRow.deptName}-指定车辆结算规则详情(物流公司对承运商结算车辆)`,
      oldParam: initArr,
      param: new_tableData.map((item: any) => {
        return {
          ...item,
          contents: [
            {
              name: `${item.plateNumber}`,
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
  const rowSelection = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
  };
  // 固定费用计费项
  const FixedFeeModalProps = {
    currentRow: selectItem,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
  };
  //
  const KMSubsidyRulesModalProps = {
    currentRow: selectRow,
    KMSubsidyRulesModalVisible,
    setKMSubsidyRulesModalVisible,
    formType: 'allRules',
  };
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
  };
  return (
    <>
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}
      {KMSubsidyRulesModalVisible ? <KMSubsidyRulesModal {...KMSubsidyRulesModalProps} /> : ''}
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}

      <Modal
        width={'80%'}
        title="指定车辆结算规则详情(物流公司对承运商结算车辆)"
        visible={allRuleVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Button type="primary" onClick={addRow}>
              新增一行
            </Button>
            <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
              *注意：此处新增或删除后，会对结算有影响，请注意！！！
            </span>
            <Button type="primary" onClick={handleAudit}>
              提交审核
            </Button>
            <Button onClick={handleBatchDelete} type="primary" disabled={!selectedRowKeys.length}>
              批量删除
            </Button>
          </Space>
          <div>
            <Search placeholder="输入车牌号查询" onSearch={handleSearch} enterButton="查询" />
          </div>
        </div>
        <Table
          columns={columns}
          loading={loading}
          bordered
          rowKey="id"
          size="small"
          scroll={{ y: 500 }}
          dataSource={tableData}
          rowSelection={rowSelection}
          pagination={{
            total: total,
            showSizeChanger: true,
            showQuickJumper: false,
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
              queryData(params);
            },
          }}
        />
      </Modal>
    </>
  );
}
