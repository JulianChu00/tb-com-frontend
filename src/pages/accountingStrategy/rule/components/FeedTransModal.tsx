import React, { useState, useEffect, useRef } from 'react';
import {
  Row,
  Col,
  Modal,
  Button,
  message,
  InputNumber,
  Image,
  Form,
  Select,
  Input,
  Space,
  Tag,
} from 'antd';
import { history } from 'umi';

import { EditOutlined, DeleteOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import {
  deleteRowById,
  deleteRowByIdApply,
  queryItemListForFarmByFeeCode,
  updateRuleItemApply,
  updateItemRule,
} from '@/services/Rules';

import type { ActionType } from '@ant-design/pro-components';
import { EditableProTable } from '@ant-design/pro-components';
import { cloneDeep, merge, get } from 'lodash';
import { useModel } from 'umi';
import CustomCascader from '@/components/CascaderCustom';
import { getCarrierList } from '@/services/Basic';
import { downloadUrl, exportFile, getFullPath } from '@/utils/utils';
import UploadModal from './UploadModal';
import API from '@/services/Audit';
import ImagePreview from '@/components/ImagePreview';
import { getModelFile } from '@/services/Logistics';
const { Option } = Select;

interface modalProps {
  currentRow: object;
  feedTransModal: boolean;
  isShowCarrierName?: boolean;
  allLevelLoadingFactory: any;
  setFeedTransModal: (val: boolean) => void;
  isShowAction: (val: string) => boolean;
}
const QUERY_PARAMS = {
  loadingFarm: '',
  unloadingFarm: '',
  approvalStatus: '',
};
const editColumnsData = [
  {
    title: '装货场名称',
    value: 'loadingFactoryCode',
  },
  {
    title: '卸货场名称',
    value: 'unloadingFactoryCode',
  },
  {
    title: '结算运距',
    value: 'referMileage',
  },
  {
    title: '吨运价',
    value: 'unitPrice',
  },
  {
    title: '吨公里运价',
    value: 'referPrice',
  },
  {
    title: '备注说明',
    value: 'calcDesc',
  },
];
const { confirm } = Modal;
const FeedTransModalRulesModal: React.FC<modalProps> = (props) => {
  const { initialState } = useModel('@@initialState');
  const loadingFarm = get(history, 'location.query.loadingFarm', ''); //从运输单详情页跳转
  const unloadingFarm = get(history, 'location.query.unloadingFarm', ''); //从运输单详情页跳转

  const currentUser = initialState?.currentUser?.user;
  const { dept: { deptName } = {} } = currentUser;
  const actionRef = useRef<ActionType>();
  const [loading, setLoading] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [initTableData, setInitTableData] = useState([]);
  const [pageSize, setPgeSize] = useState(10);
  const [totalData, setTotalData] = useState(0); //表格总数
  const [extraParams, setExtraParams] = useState({});
  const [editableKeys, setEditableRowKeys] = useState<React.Key[]>(() => []);
  const [uploadVisible, setUpdateVisible] = useState(false);
  const [submitData, setSubmitData] = useState({}); //提交审核的数据
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [submitType, setSubmitType] = useState('edit'); //提交审核类型  delete 删除
  const [auditStatusOptions, setAuditStatusOptions] = useState([]); // 审核状态 1待审批 2通过 3驳回 4删除
  const [uploadType, setUploadType] = useState(''); //上传附件类型
  const envHost = sessionStorage.getItem('host');
  const [imgIds, setImgIds] = useState([]);
  const [imgVisible, setVisible] = useState(false);
  const {
    feedTransModal,
    setFeedTransModal,
    currentRow,
    allLevelLoadingFactory,
    isShowCarrierName,
    isShowAction,
  } = props;
  const [carrierList, setCarrierList] = useState([]); //承运商下拉
  const [queryParams, setQueryParams] = useState({
    ...QUERY_PARAMS,
    loadingFarm,
    unloadingFarm,
  });
  const columns = [
    {
      title: '装货场名称',
      dataIndex: 'loadingFactoryName',
      key: 'loadingFactoryName',
      width: 220,
      align: 'center',
      ellipsis: true,
      readonly: '装货场名称',
      // renderFormItem: ({ entry }, { record }) => {
      //   return (
      //     <CustomCascader
      //       style={{ width: '100%' }}
      //       newValue={{ label: record.loadingFactoryName, value: record.loadingFactoryCode }}
      //       options={allLevelLoadingFactory}
      //       placeholder="请选择或模糊搜索"
      //       addplaceholder="手动录入选项"
      //       changeOnSelect
      //       status={record.loadingFactoryCode ? '' : 'error'}
      //       onChange={(val, option) => {
      //         const current = option?.slice(-1)?.[0];
      //         setExtraParams({
      //           ...extraParams,
      //           id: record.id,
      //           loadingFactoryCode: current?.value?.includes('_add') ? '-1' : current?.value,
      //           loadingFactoryName: current?.label,
      //         });
      //       }}
      //     />
      //   );
      // },
      // render: (text: any, record: any) => {
      //   return <span>{record.loadingFactoryName}</span>;
      // },
    },

    {
      title: '卸货场名称',
      dataIndex: 'unloadingFactoryCode',
      key: 'unloadingFactoryCode',
      width: 260,
      ellipsis: true,
      align: 'center',
      readonly: '卸货场名称',
      // renderFormItem: ({ index }, { record }) => {
      //   return (
      //     <CustomCascader
      //       style={{ width: '100%' }}
      //       newValue={{ label: record.unloadingFactoryName, value: record.unloadingFactoryCode }}
      //       options={allLevelLoadingFactory}
      //       placeholder="请选择或模糊搜索"
      //       addplaceholder="手动录入选项"
      //       changeOnSelect
      //       status={record.unloadingFactoryCode ? '' : 'error'}
      //       onChange={(val, option) => {
      //         const current = option?.slice(-1)?.[0];
      //         setExtraParams({
      //           ...extraParams,
      //           id: record.id,
      //           unloadingFactoryCode: current?.value?.includes('_add') ? '-1' : current?.value,
      //           unloadingFactoryName: current?.label,
      //         });
      //       }}
      //     />
      //   );
      // },
      render: (text: any, record: any) => {
        if (record.unloadingFactoryCode == '-1') {
          return <span>{record.unloadingFactoryName}</span>;
        }
        const fullOption = getFullPath(allLevelLoadingFactory, record.unloadingFactoryCode);
        fullOption?.shift();
        const path = fullOption?.reduce((a, b) => {
          return a + (a ? '/' : '') + b.label;
        }, '');
        return <span>{path}</span>;
      },
      renderFormItem: ({ index }, { record }) => {
        if (record.unloadingFactoryCode == '-1') {
          return <span>{record.unloadingFactoryName}</span>;
        }
        const fullOption = getFullPath(allLevelLoadingFactory, record.unloadingFactoryCode);
        fullOption?.shift();
        const path = fullOption?.reduce((a, b) => {
          return a + (a ? '/' : '') + b.label;
        }, '');
        return <span>{path}</span>;
      },
    },
    {
      title: '所属大区',
      dataIndex: 'deptName',
      key: 'deptName',
      width: 120,
      ellipsis: true,
      align: 'center',
      readonly: '所属大区',
    },
    {
      title: '结算运距',
      dataIndex: 'referMileage',
      key: 'referMileage',
      width: 140,
      ellipsis: true,
      align: 'center',
      renderFormItem: ({ index }, { record }) => {
        const referMileage = tableData[index]?.referMileage ?? 'readonly';
        return referMileage !== 'readonly' || record.id.toString().indexOf('add') > -1 ? (
          <InputNumber
            controls={false}
            precision={2}
            min={0}
            status={record.referMileage > -1 ? '' : 'error'}
          />
        ) : (
          <span>{record.referMileage ?? '-'}</span>
        );
      },
    },
    // {
    //   title: '承运商',
    //   dataIndex: 'carrierCode',
    //   key: 'carrierCode',
    //   width: 160,
    //   ellipsis: true,
    //   align: 'center',
    //   renderFormItem: ({ index }, { record }) => {
    //     return (
    //       <Select
    //         filterOption={(input, option) => {
    //           return (option?.children ?? '').toLowerCase().includes(input.toLowerCase());
    //         }}
    //         showSearch
    //       >
    //         {carrierList.map((it: any) => {
    //           return (
    //             <Select.Option key={it.id} value={it.id.toString()}>
    //               {it.carrierName}
    //             </Select.Option>
    //           );
    //         })}
    //       </Select>
    //     );
    //   },
    //   render: (text: any, record: any) => {
    //     return <span>{record.carrierName}</span>;
    //   },
    // },
    {
      title: '吨运价(元/吨)',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      width: 140,
      ellipsis: true,
      align: 'center',
      renderFormItem: ({ index }, { record }) => {
        const unitPrice = tableData[index]?.unitPrice ?? 'readonly';
        return unitPrice !== 'readonly' || record.id.toString().indexOf('add') > -1 ? (
          <InputNumber
            controls={false}
            precision={2}
            min={0}
            status={record.unitPrice > -1 ? '' : 'error'}
          />
        ) : (
          <span>{record.unitPrice ?? '-'}</span>
        );
      },
    },
    {
      title: '吨公里运价(元/吨*公里)',
      dataIndex: 'referPrice',
      key: 'referPrice',
      width: 200,
      ellipsis: true,
      align: 'center',
      renderFormItem: ({ index }, { record }) => {
        const referPrice = tableData[index]?.referPrice ?? 'readonly';
        return referPrice !== 'readonly' || record.id.toString().indexOf('add') > -1 ? (
          <InputNumber
            controls={false}
            precision={2}
            min={0}
            status={record.referPrice > -1 ? '' : 'error'}
          />
        ) : (
          <span>{record.referPrice ?? '-'}</span>
        );
      },
    },
    {
      title: '标准线路',
      dataIndex: 'standardLine',
      key: 'standardLine',
      width: 150,
      ellipsis: true,
      align: 'center',
      readonly: '标准线路',
      render: (text: any, record: any) => {
        const { standardLine, standardLineFileName } = record;
        const fileIdList: any = standardLine ? standardLine?.split(';') : [];
        const fileNameList: any = standardLineFileName ? standardLineFileName?.split(';') : [];
        const fileList = fileIdList.map((item, index) => {
          return {
            id: item,
            name: fileNameList[index],
          };
        });
        const fileName = ['jpg', 'png', '.jpeg'];
        if (standardLine) {
          return (
            <>
              {fileList.map((item) => {
                //  item.name是否包含fileName中的后缀
                if (fileName.includes(item.name.split('.')[1])) {
                  return (
                    <div>
                      <Image
                        preview={{ visible: false }}
                        width={80}
                        height={50}
                        src={`${envHost}logistics/fileUploadBase/download?id=${item.id}`}
                        onClick={() => {
                          setImgIds([item.id]);
                          setTimeout(() => {
                            setVisible(true);
                          }, 100);
                        }}
                      />
                      <div
                        onClick={() => {
                          handleDownload(item);
                        }}
                        style={{ fontSize: 12, cursor: 'pointer', color: '#2db7f5' }}
                      >
                        {item.name}
                      </div>
                    </div>
                  );
                } else {
                  return (
                    <div
                      onClick={() => {
                        handleDownload(item);
                      }}
                      style={{ fontSize: 12, cursor: 'pointer', color: '#2db7f5' }}
                    >
                      {item.name}
                    </div>
                  );
                }
              })}
              <Button
                type="link"
                onClick={() => {
                  handleUpdateRoute(record);
                }}
                disabled={!isShowAction(currentRow.deptName)}
              >
                上传附件
              </Button>
            </>
          );
        }
        return (
          <Button
            type="link"
            onClick={() => {
              handleUpdateRoute(record);
            }}
            disabled={!isShowAction(currentRow.deptName)}
          >
            上传附件
          </Button>
        );
      },
    },
    {
      title: '备注说明',
      dataIndex: 'calcDesc',
      key: 'calcDesc',
      align: 'center',
      ellipsis: true,
      fieldProps: {
        maxLength: 1000,
      },
      width: 220,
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
      width: 100,
      align: 'center',
      fixed: 'right',
      valueType: 'option',
      render: (text, record, _, action) => {
        return (
          <div style={{ color: '#1890ff', fontSize: '16px' }}>
            {isShowAction(currentRow.deptName, currentRow) ? (
              record.approvalStatus === '审核中' ? (
                ''
              ) : (
                <EditOutlined
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    action?.startEditable?.(record.id);
                  }}
                />
              )
            ) : (
              '-'
            )}
            {/* <Popconfirm
              title="删除此行?"
              onConfirm={() => delRow(record.id)}
              okText="确定"
              cancelText="取消"
            >
              <DeleteOutlined style={{ marginLeft: '20px', cursor: 'pointer' }} />
            </Popconfirm> */}
          </div>
        );
      },
    },
  ];
  const handleDownload = (it: any) => {
    exportFile('/logistics/fileUploadBase/download', { id: it.id }, it.name);
  };
  // 标准线路上传附件
  const handleUpdateRoute = (record: any) => {
    setUpdateVisible(true);
    setSubmitType('route');
    setSubmitData(record);
  };
  const getAuditStatusOptions = () => {
    API.getAuditStatusList('').then((res: any) => {
      if (res.code == 200) {
        const data = res.data;
        // if(data.length===4) data.pop()
        setAuditStatusOptions(data);
      }
    });
  };
  const handleCancel = () => {
    setFeedTransModal(false);
  };
  // 查询详情
  const queryDetail = (filterParams: any) => {
    setLoading(true);
    const { ruleCode, tonnageFeeCode: feeCode } = currentRow;
    const params = {
      ruleCode,
      feeCode,
      ...filterParams,
    };
    queryItemListForFarmByFeeCode(params)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        const newData = res.data.map((it: any) => {
          return {
            ...it,
            deptName: currentRow.deptName,
            deptId: currentRow.deptId,
          };
        });
        setTableData(newData);
        setInitTableData(newData);
        setTotalData(res.data.length);
      })
      .catch((err) => {
        setLoading(false);
        message.error(err);
      });
  };
  // 标准线路上传附件
  const handleUpdateItemRule = (otherParams: any) => {
    const { files } = otherParams;
    const standardLine = files.map((it) => it.fileId).join(';');
    const params = {
      ...submitData,
      standardLine,
    };

    updateItemRule({ ...params }).then((res: any) => {
      if (res.code === 200) {
        message.success('保存成功');
        queryDetail(queryParams);
      } else {
        message.error(res.msg || '保存成功');
      }
    });
  };

  const handleSave = (otherParams: any) => {
    if (submitType === 'route') {
      handleUpdateItemRule(otherParams);
      return;
    }
    if (submitType === 'delete') {
      handleDelete(otherParams);
      return;
    }
    const { param } = submitData;
    const newParam = param.map((item: any) => {
      const { id, ...rest } = item;
      if (typeof id === 'string' && id.includes('add')) {
        return {
          ...rest,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    const newParams = {
      ...submitData,
      ...otherParams,
      param: newParam,
    };
    setLoading(true);
    updateRuleItemApply(newParams)
      .then((res: any) => {
        setLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('提交审核成功');

        queryDetail(queryParams);
        handleCancel();
      })
      .catch((err: any) => {
        setLoading(false);
        message.error(err);
      });
  };
  const handleDelete = (otherParams: any) => {
    deleteRowByIdApply({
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
  // 修改每行规则明细
  const UpdateItemRule = (rowData: any) => {
    const beforeData = initTableData.find((it) => it.id === rowData.id) || {};
    const { carrierCode } = rowData;
    const carrier = carrierList.find((it) => it.id == carrierCode);
    const curRow = { ...rowData, carrierName: carrier?.carrierName || '' };

    if (curRow.id === extraParams.id) merge(curRow, extraParams);
    if (!curRow.referPrice || curRow.unitPrice < 0) {
      message.error('吨运价、吨公里运价不能为空！');
      actionRef?.current?.startEditable?.(curRow.id);
      throw new Error('吨运价、吨公里运价不能为空！');
    }
    // if (!curRow.loadingFactoryCode || !curRow.unloadingFactoryCode || curRow.unitPrice < 0) {
    //   message.error('装货场、卸货场、结算价格不能为空！');
    //   actionRef?.current?.startEditable?.(curRow.id);
    //   throw new Error('装货场、卸货场、结算价格不能为空！');
    // }
    // 2023-11-16 校验取消
    // if (
    //   curRow.loadingFactoryCode === curRow.unloadingFactoryCode &&
    //   curRow.loadingFactoryName === curRow.unloadingFactoryName
    // ) {
    //   message.error('装货场与卸货场不能一致');
    //   throw new Error('装货场与卸货场不能一致');
    // }
    // if (curRow.loadingFactoryCode.includes('_add')) {
    //   curRow.loadingFactoryCode = '-1';
    // }
    // if (curRow.unloadingFactoryCode.includes('_add')) {
    //   curRow.unloadingFactoryCode = '-1';
    // }
    // 对比data和row中不同的字段
    const factoryCode = {
      loadingFactoryCode: 'loadingFactoryName',
      unloadingFactoryCode: 'unloadingFactoryName',
    };

    const contents = Object.keys(curRow).reduce((pre: any, cur: any) => {
      if (curRow[cur] !== beforeData[cur]) {
        pre.push({
          before: ['loadingFactoryCode', 'unloadingFactoryCode'].includes(cur)
            ? beforeData[factoryCode[cur]]
            : beforeData[cur],
          after: ['loadingFactoryCode', 'unloadingFactoryCode'].includes(cur)
            ? extraParams[factoryCode[cur]]
            : curRow[cur],
          name: editColumnsData.find((it) => it.value === cur)?.title,
        });
      }
      return pre;
    }, []);
    let new_tableData = tableData;
    // new_tableData中是否存在curRow
    const curRowIndex = new_tableData.findIndex((it) => it.id === curRow.id);
    if (typeof curRow.id === 'string' && curRow.id.includes('add') > -1 && curRowIndex === -1) {
      new_tableData = [curRow, ...tableData];
    }
    let tableArr = new_tableData.map((item: any) => {
      if (item.id === curRow.id) {
        const new_content = contents.filter((it) => it.name);
        return {
          ...curRow,
          ...extraParams,
          contents: new_content && new_content.length ? new_content : null,
        };
      } else {
        return { ...item };
      }
    });
    setExtraParams({});
    setTableData(tableArr);
  };

  const handleAudit = () => {
    if (actionRef?.current?.editableKeys.length) {
      message.error('请先保存修改');
      return;
    }

    // 比较tableData和initTableData是否值一样
    if (JSON.stringify(tableData) === JSON.stringify(initTableData)) {
      message.info('无需提交审核');
      return;
    }
    // 校验选中的数据
    const selectTableData = tableData.filter((obj) => selectedRowKeys.includes(obj.id));
    // 判断tableData中是否有loadingFactoryCode和unloadingFactoryCode都相同的数据
    const hasDuplicateSampleData = selectTableData.some((item, index, array) => {
      return (
        array.filter(
          (innerItem) =>
            innerItem.loadingFactoryCode === item.loadingFactoryCode &&
            innerItem.unloadingFactoryCode === item.unloadingFactoryCode &&
            innerItem.unloadingFactoryName === item.unloadingFactoryName,
        ).length > 1
      );
    });
    // if (hasDuplicateSampleData) {
    //   message.warn('不能存在两条数据的装卸货场都一致');
    //   return;
    // }

    setSubmitType('edit');
    const new_tableData = tableData.filter((it) => it.contents);
    // 用new_tableData过滤initTableData
    const old_tableData = initTableData.filter((item: any) => {
      const item2 = new_tableData.find((it) => it.id === item.id);
      if (item2 && item2.contents) {
        return true;
      } else {
        return false;
      }
    });
    const params = {
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(里程运费结算规则详情（饲料运输）)`,
      oldParam: old_tableData,
      param: new_tableData,
    };

    setUpdateVisible(true);
    setSubmitData(params);
  };
  const delRow = (rowId: any) => {
    setLoading(true);
    deleteRowById({ id: rowId })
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
  // 获取承运商下拉
  const queryCarrierList = () => {
    getCarrierList({ pageNum: 1, pageSize: 999999 }).then((res: any) => {
      if (res.success) {
        setCarrierList(res.data);
      }
    });
  };
  useEffect(() => {
    queryCarrierList();
    getAuditStatusOptions();
    queryDetail(queryParams);
  }, []);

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
    // 用selectedRowKeys过滤initTableData
    const filterArr = tableData.filter((obj) => selectedRowKeys.includes(obj.id));
    // 找出filterArr中id包含add的数据
    const addArr = filterArr
      .filter((item) => item.id.toString().includes('add'))
      .map((it) => {
        return it.id;
      });
    // 如果勾选的数据全都是本次新增的  直接删除
    if (addArr.length === selectedRowKeys.length) {
      const new_tableData = tableData.filter((obj) => !selectedRowKeys.includes(obj.id));
      setTableData(new_tableData);
      return;
    }
    setSubmitType('delete');
    // 从tableData中删除addArr数据
    const delete_tableData = tableData.filter((obj) => !addArr.includes(obj.id));
    setTableData(delete_tableData);
    // 编辑的老数据
    const editArr = filterArr
      .filter((item) => !item.id.toString().includes('add'))
      .map((it) => {
        return it.id;
      });
    // 用selectedRowKeys过滤sourceTableData
    const initArr = initTableData.filter((obj) => editArr.includes(obj.id));
    const new_tableData = tableData.filter((obj) => editArr.includes(obj.id));

    const params = {
      title: `${currentRow.deptName}-${currentRow.orderTypeDesc}(里程运费结算规则详情（饲料运输）)`,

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

  // 点击新增出现提示弹窗
  const showNoticeModal = () => {
    Modal.info({
      title: '操作提示',
      okText: '知道了',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <div>当前业务操作已关闭，请移至OA系统申请新增计费规则！</div>
          <div style={{ color: 'red' }}>
            *申请审批通过后，系统会自动处理对应计费项，务必使用规定模式进行操作，否则会导致同步失败。批量修改可导入！
          </div>
        </div>
      ),
      onOk() {
        console.log('OK');
      },
    });
  };
  const addRow = () => {
    const newLine = {
      id: Date.now() + 'add',
      ruleCode: currentRow.ruleCode,
      feeCode: currentRow.tonnageFeeCode,
      // feeCode: currentRow.mileageFeeCode,
      itemCategory: 4,
      category: 1,
      calcDesc: deptName,
      deptName: currentRow.deptName,
      deptId: currentRow.deptId,
    };
    actionRef.current?.addEditRecord?.(
      {
        ...newLine,
      },
      { position: 'top' },
    );
  };
  const uploadModalProps = {
    uploadVisible,
    setUpdateVisible,
    handleSave,
    submitType,
    submitData,
  };
  return (
    <>
      {uploadVisible ? <UploadModal {...uploadModalProps} /> : ''}
      {imgVisible ? (
        <ImagePreview imgVisible={imgVisible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
      <Modal
        width={'80%'}
        title="里程运费结算规则详情（饲料运输）"
        visible={feedTransModal}
        onCancel={handleCancel}
        footer={null}
      >
        <Form layout={'inline'} style={{ marginBottom: 10 }}>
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
          <Form.Item label="审核状态">
            <Select
              style={{ width: 180 }}
              onChange={(e) => {
                inputChange(e, 'approvalStatus');
              }}
              value={queryParams.approvalStatus}
            >
              {auditStatusOptions.map((item: any) => {
                return (
                  <Option value={item.desc} key={item.desc}>
                    {item.desc}
                  </Option>
                );
              })}
            </Select>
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
        <Space style={{ marginBottom: 10 }}>
          <Button type="primary" onClick={showNoticeModal}>
            新增一行
          </Button>

          <span style={{ color: 'red', fontSize: '12px', marginLeft: '20px' }}>
            *注意：此处新增或删除后，会对里程运费结算有影响，请注意！！！
          </span>
          {isShowAction(currentRow.deptName, currentRow) ? (
            <>
              <Button
                type="primary"
                onClick={handleAudit}
                disabled={loading || !selectedRowKeys.length}
                loading={loading}
              >
                提交审核
              </Button>
              <Button onClick={handleBatchDelete} type="primary" disabled={!selectedRowKeys.length}>
                批量删除
              </Button>
            </>
          ) : (
            ''
          )}
        </Space>

        <EditableProTable
          style={{ width: '100%', overflow: 'auto' }}
          actionRef={actionRef}
          // 结算规则三 才有承运商字段(v4.6.0.1版本去掉承运商字段)
          columns={
            !isShowCarrierName
              ? columns.filter((item) => item.dataIndex !== 'carrierCode')
              : columns
          }
          loading={loading}
          bordered
          rowKey="id"
          value={tableData}
          pagination={{
            total: totalData,
            pageSize: pageSize,
            showSizeChanger: true,
            showQuickJumper: true,
            onShowSizeChange: (current, size) => {
              setPgeSize(size);
            },
          }}
          rowSelection={rowSelection}
          tableAlertRender={false}
          recordCreatorProps={false}
          editable={{
            type: 'multiple',
            editableKeys,
            actionRender: (row, config, defaultDom) => [defaultDom.save, defaultDom.cancel],
            onSave: async (rowKey, data, row) => {
              const { index, ...rest } = data;
              UpdateItemRule(rest);
            },
            onChange: setEditableRowKeys,
          }}
        />
      </Modal>
    </>
  );
};
export default FeedTransModalRulesModal;
