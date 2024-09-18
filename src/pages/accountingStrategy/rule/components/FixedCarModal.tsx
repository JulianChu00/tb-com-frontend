/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-02-15 09:02:37
 * @LastEditTime: 2024-09-18 15:58:16
 */
import React, { useState, useEffect } from 'react';
import {
  Modal,
  Button,
  message,
  Table,
  Select,
  Input,
  InputNumber,
  Popconfirm,
  Space,
  Tag,
} from 'antd';
import styles from '@/pages/commonStyle.less';
import {
  queryFixedFactoryPlateList,
  addFixedFactoryPlate,
  deleteSettleRuleByRuleCode,
  deleteSettleRuleByRuleCodeApply,
  updateFixedFactoryPlate,
  update4FixedFactoryPlateApply,
  add4FixedFactoryPlateApply,
} from '@/services/Rules';
import { getCarList } from '@/services/Basic';
import FixedFeeModal from './FixedFeeModal';
import UploadModal from './UploadModal';

import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
const { Search } = Input;
interface modalProps {
  currentRow: any;
  fixedCarModal: boolean;
  setFixedCarModal: (val: boolean) => void;
  isShowAction: (val: string) => boolean;
}
const editColumnsData = [
  {
    title: '车牌号',
    value: 'plateNumber',
  },
  {
    title: '运费单价',
    value: 'mileageFeeValue',
  },
  {
    title: '价格（包车费）',
    value: 'rentalFeeValue',
  },
  {
    title: '备注说明',
    value: 'calcRuleDesc',
  },
];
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
          <Space style={{ color: '#1890ff', fontSize: '16px' }}>
            {isShowAction(currentRow.deptName) ? (
              record.approvalStatus === '审核中' ? (
                ''
              ) : (
                <EditOutlined onClick={() => editRow(record)} style={{ cursor: 'pointer' }} />
              )
            ) : (
              '-'
            )}
            {isShowAction(currentRow.deptName) ? (
              <SearchOutlined
                onClick={() => {
                  handleSelect(record);
                }}
                style={{ cursor: 'pointer' }}
              />
            ) : (
              ''
            )}

            {/* <Popconfirm
              title="删除此行?"
              onConfirm={() => deleteRow(record)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ cursor: 'pointer' }} />
            </Popconfirm> */}
          </Space>
        );
      },
    },
  ];
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [sourceTableData, setSourceTableData] = useState([]);
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据

  const [total, setTotal] = useState(0);
  const [fixedFeeModalVisible, setFixedFeeModalVisible] = useState(false); // 固定费用计费项弹窗
  const [selectItem, setSelectItem] = useState({});
  // 查询参数
  const [queryParams, setQueryParams] = useState({
    pageNum: 1,
    pageSize: 10,
    plateNumber: '',
  });
  const [allPlateNumber, setAllPlateNumber] = useState([]); // 所有车牌号
  const { fixedCarModal, setFixedCarModal, currentRow, isShowAction } = props;
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [submitType, setSubmitType] = useState('edit'); //提交审核类型  delete 删除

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
          setSourceTableData(res.rows);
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
  const handleSelect = (record: any) => {
    setSelectItem(record);
    setFixedFeeModalVisible(true);
  };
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
    // 取消
    if (!status) {
      if (typeof row.id === 'string' && row.id.includes('add')) {
        deleteRow(row);
        return;
      }
      const initRow = sourceTableData.find((it) => it.id == row.id);
      handleUpdateRow(initRow, 'isEditing', status);
    } else {
      handleUpdateRow(row, 'isEditing', status);
    }
  };
  // 保存行
  const saveRow = (row: any) => {
    if (!row.plateNumber) {
      message.warning('车牌号与价格不能为空！');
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
    // if (typeof row.id === 'string' && row.id.includes('add')) {
    //   delete row.id;
    //   handleCreate(row);
    //   return;
    // }
    // updateFixedFactoryPlate(row)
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
  const handleCreate = (params: any) => {
    if (!params.param.length) return;
    setLoading(true);

    add4FixedFactoryPlateApply(params)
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

    update4FixedFactoryPlateApply(params)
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
      title: `${currentRow.plateNumber}-指定车辆结算规则详情（固定场车辆）`,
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
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setSelectedRowKeys([]);

        message.success('提交审核成功');
        queryDetail(queryParams);
        handleCancel();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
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
      title: `${currentRow.plateNumber}-指定车辆结算规则详情（固定场车辆）`,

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
  const FixedFeeModalProps = {
    currentRow: selectItem,
    fixedFeeModalVisible,
    setFixedFeeModalVisible,
  };
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
  };
  return (
    <>
      {fixedFeeModalVisible ? <FixedFeeModal {...FixedFeeModalProps} /> : ''}
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}

      <Modal
        width={1000}
        title="指定车辆结算规则详情（固定场车辆）"
        visible={fixedCarModal}
        onCancel={handleCancel}
        footer={null}
      >
        <div style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            {/* {isShowAction(currentRow.deptName) ? (
              <Button type="primary" onClick={addRow}>
                新增一行
              </Button>
            ) : (
              ''
            )} */}

            <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
              *注意：此处新增或删除后，会对结算有影响，请注意！！！
            </span>
            {isShowAction(currentRow.deptName) ? (
              <Button type="primary" onClick={handleAudit}>
                提交审核
              </Button>
            ) : (
              ''
            )}
            {isShowAction(currentRow.deptName) ? (
              <Button onClick={handleBatchDelete} type="primary" disabled={!selectedRowKeys.length}>
                批量删除
              </Button>
            ) : (
              ''
            )}
          </Space>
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
          scroll={{ x: 1000 }}
          dataSource={tableData}
          rowSelection={rowSelection}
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
