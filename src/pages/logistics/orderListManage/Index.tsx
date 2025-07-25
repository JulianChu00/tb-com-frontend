import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  message,
  Modal,
  Space,
  Tooltip,
  Image,
  Form,
  Collapse,
  Cascader,
  Input,
  Transfer,
  Popconfirm,
  Spin,
  Select,
  Radio,
} from 'antd';
import { history, useActivate } from 'umi';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import styles from './index.less';
import {
  orderTypeList,
  orderStatusList,
  urgentStatusList,
  IMAGE_PATH,
  PAGE_PROPS,
  orderDisplayColumns,
} from '@/utils/common';
import {
  getAllLevelLoadingFactory,
  getOwnRoleRegionList,
  getRelFarmLevel,
} from '@/services/Common';
import {
  batchCancel,
  batchDelete,
  childList,
  dynamicTableSave,
  fastMergeOrder,
  getModelFile,
  getOrderDetailInfo,
  getOrderList,
  listByTableName,
  preOrderEditInfo,
  preOrderReturnApply,
  temporaryTransfer,
  fastMergeOrderPig,
  querySpecialOrderList,
  checkAnotherOrderApi,
} from '@/services/Logistics';

import UploadFileModal from '@/components/Upload/UploadFileModal';
import {
  downloadUrl,
  exportData,
  getFormatDate,
  getCurrentDate,
  replaceRouteUrl,
  hasRole,
  compareFunc,
} from '@/utils/utils';
import { DATE_RANGE } from '@/utils/common';
import moment from 'moment';
import type { ProFormInstance } from '@ant-design/pro-components';
import {
  ApartmentOutlined,
  DownOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  EyeFilled,
  FileTextOutlined,
  RollbackOutlined,
  SettingOutlined,
  SyncOutlined,
  CheckCircleTwoTone,
  MinusCircleTwoTone,
  CloseCircleTwoTone,
} from '@ant-design/icons';
import ChangeTable from './components/ChangeTable';
import MergeModal from './components/MergeModal';
import MergeModalPig from './components/MergeModalPig';
import MergeCarTable from './components/MergeCarTable';
import { differenceBy, merge, uniq } from 'lodash';
import WeekPlan from './components/WeekPlan';
import type { TransferItem } from 'antd/lib/transfer';
import { getListByDeptIdAndUserRel } from '@/services/Basic';
const { Panel } = Collapse;
let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;

interface DataType {
  key: React.Key;
  name: string;
  age: number;
  address: string;
}
export default function OrderListManage(props: any) {
  const ref = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const { dispatcher, from } = props.location.query; // url传递的参数
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [queryParams, setQueryParams] = useState<any>({}); //查询参数
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [delLoading, setDelLoading] = useState(false); // 批量删除loading
  const [cancelLoading, setCancelLoading] = useState(false); // 批量取消loading
  const [shortcutLoading, setShortcutLoading] = useState(false); // 快捷合单loading
  const [downLoading, setDownLoading] = useState(false); //下载模板loading
  const [deptNo, setDeptNo] = useState(''); //导出loading
  const [isDelDisabled, setIsDelDisabled] = useState(true); // 删除按钮是否禁用 默认禁用
  const [isCancelDisabled, setIsCancelDisabled] = useState(true); // 取消按钮是否禁用 默认禁用
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); // 已选择的rowKeys
  const [selectedRows, setSelectedRows] = useState<DataType[]>([]); // 已选择的rows
  const [delModal, setDelModal] = useState(false); // 批量删除弹窗
  const [cancelModal, setCancelModal] = useState(false); // 批量取消弹窗
  const [shortcutModal, setShortcutModal] = useState(false); // 快捷合单弹窗
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalPigOpen, setIsModalPigOpen] = useState(false);
  const [carInfo, setCarInfo] = useState([]);
  const [fillOpen, setFillOpen] = useState(false);
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [fillLoading, setFillLoading] = useState<any>(false);
  const [changeCarOpen, setChangeCarOpen] = useState(false);
  const [changeLoading, setChangeLoading] = useState<any>(false);
  const [unloadingFarm, setUnloadingFarm] = useState<any>([]);
  const [loadingFarm, setLoadingFarm] = useState<any>([]);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [realLevelLoadingFactory, setRealLevelLoadingFactory] = useState<any>([]);
  const [weekPlanModal, setWeekPlanModal] = useState<any>(false);
  const [errMsg, setErrMsg] = useState(''); // 关联猪场报错信息
  const [rollback, setRollback] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [rollbackReason, setRollbackReason] = useState('');
  const [logisticsOrderStatusList, setLogisticsOrderStatusList] = useState([]);
  const [curRow, setCurRow] = useState({});
  const [subData, setSubData] = useState<any[]>([]);
  const [subLoading, setSubLoading] = useState(false);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [specialOrderVisible, setSpecialOrderVisible] = useState(false);
  const [specialOrder, setSpecialOrder] = useState('');
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [preOrderFlag, setPreOrderFlag] = useState(1);
  const [carrierFlagParams, setCarrierFlagParams] = useState({
    carrierFlag: 0,
    carrierId: [],
  });
  const [carrierList, setCarrierList] = useState([]); //承运商列表
  // 合单的数据是猪还是饲料
  const [orderType, setOrderType] = useState('feed');
  // 是否指派承运商
  const handleChangeCarrier = (val: any, name: string) => {
    setCarrierFlagParams({
      ...carrierFlagParams,
      [name]: val,
    });
  };
  // 查询承运商列表
  const queryListByDeptIdAndUserRel = () => {
    getListByDeptIdAndUserRel({ deptId: deptNo }).then((res: any) => {
      if (res.code !== 200) {
        setCarrierList([]);
        return;
      }
      setCarrierList(res.rows);
    });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { order_status = [] } = allDicts;
    const new_order_status = order_status?.reduce((a, b) => {
      return merge(a, { [b.dictValue]: b.dictLabel });
    }, {});
    setLogisticsOrderStatusList(new_order_status);
  };
  const toOrderDetail = (orderNo: any) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo, from: 'orderList' },
    });
  };
  const toFeedOrderDetail = (orderNo: any) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/dispatchFeed',
      query: { orderNo, from: 'orderList' },
    });
  };
  // 跳转详情页并聚焦编辑项
  const toOrderDetailAndEdit = ({ orderNo }: any, focus: string) => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo, from: 'orderList', focus },
    });
  };
  // 新增饲料订单
  const toCreateFeedOrder = () => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/createFeedOrder',
      query: { from: 'orderList' },
    });
  };
  // 新增猪只订单
  const toCreateOrder = () => {
    sessionStorage.setItem('alive', '1');
    history.push({
      pathname: '/logistics/order/createOrder',
      query: { from: 'orderList' },
    });
  };
  // 特殊订单
  const toSpecialOrder = () => {
    setSpecialOrderVisible(true);
  };

  // 格式化数据成valueEnum格式
  const formatDept = (deptLists: [][]) => {
    const result = {};
    deptLists.forEach((item: any) => {
      result[item.deptId] = item.deptName;
    });
    return result;
  };
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  // 重置列表
  const reset = () => {
    setLoadingFarm([]);
    setExpandedRowKeys([]);
    setUnloadingFarm([]);
    ref?.current?.reset();
  };
  // 刷新列表
  const refreshData = () => {
    ref?.current?.reload(); // 刷新表格数据
  };
  const getDisplayCol = () => {
    listByTableName({ tableName: 't_order' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(orderDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : orderDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(orderDisplayColumns, disCol, 'key')?.map((val) => val.key);
      setTargetKeys(hideCol);
    });
  };
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) reset();
    getDisplayCol();
    getUserRegionList();
    getAllFactory();
    getRelFarm();
    getListByDict();
    refreshData();
  });
  useEffect(() => {
    getDisplayCol();
    getListByDict();
    getUserRegionList();
    getAllFactory();
    getRelFarm();
    queryListByDeptIdAndUserRel();
  }, []);
  useEffect(() => {
    if (from) {
      formRef.current?.setFieldsValue({ dispatcher: dispatcher });
      refreshData();
      replaceRouteUrl();
    }
    return () => {};
  }, [dispatcher, from]);
  const viewChange = (orderNo: string) => {
    Modal.info({
      title: '查看变动记录',
      content: <ChangeTable orderNo={orderNo} />,
      maskClosable: true,
      width: 900,
      okText: '关闭',
    });
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      if (res.code === 200) {
        setAllLevelLoadingFactory(res.data);
      } else {
        setAllLevelLoadingFactory([]);
      }
    });
  };
  // 获取关联猪场的卸货场
  const getRelFarm = () => {
    getRelFarmLevel().then((res: any) => {
      if (res.code === 200) {
        setRealLevelLoadingFactory(res.data);
        setErrMsg('');
      } else {
        setRealLevelLoadingFactory([]);
        setErrMsg('');
        if (hasRole('zcnq') && res.msg.includes('关联猪场')) {
          setErrMsg(res.msg);
          message.error({ content: res.msg, duration: 0, onClick: () => message.destroy() });
        }
      }
    });
  };
  // 选择装货场
  const changeLoadingFarm = (values: any, option: any) => {
    // const sliceValues: any = cloneDeep(values)?.map((val: any) => {
    //   val.shift();
    //   return val;
    // });
    // const flattenAndUniqVaules = uniq(flatten(sliceValues));
    setLoadingFarm(option);
  };
  // 选择卸货场
  const changeUnloadingFarm = (values: any, option: any) => {
    // const sliceValues: any = cloneDeep(values)?.map((val: any) => {
    //   val.shift();
    //   return val;
    // });
    // const flattenAndUniqVaules = uniq(flatten(sliceValues));
    setUnloadingFarm(option);
  };
  // 子单据表格 render
  const expandedRowRender = (row: any) => {
    const newColumns = [
      // 列表数据
      {
        title: '',
        width: 80,
        ellipsis: true,
        align: 'center',
        dataIndex: 'sec',
        search: false,
        render: () => {
          return ' ';
        },
      },
      {
        title: '文件名/编号',
        ellipsis: true,
        align: 'center',
        dataIndex: 'fileName',
        width: 100,
        search: false,
        hideInTable: hideColumns('fileName'),
        // render: () => {
        //   return '-';
        // },
      },
      {
        title: '订单编号',
        width: 202,
        ellipsis: true,
        search: false,
        align: 'center',
        dataIndex: 'orderNo',
        hideInTable: hideColumns('orderNo'),
        renderText: (text: any, record: any) => {
          if (record.parentOrderNo) {
            return (
              <Tooltip title={record.parentOrderNo}>
                <span
                  style={{
                    color: record.preOrderFlag == 1 ? '#1890ff' : 'inherit',
                    textDecoration: record.parentOrderNo ? 'underline' : 'none',
                  }}
                >
                  {text}
                </span>
              </Tooltip>
            );
          }
          return (
            <span
              style={{
                color: record.preOrderFlag == 1 ? '#1890ff' : 'inherit',
              }}
            >
              {text}
            </span>
          );
        },
      },
      {
        title: '业务类型',
        width: 100,
        ellipsis: true,
        dataIndex: 'orderType',
        align: 'center',
        valueType: 'select',
        valueEnum: orderTypeList,
        initialValue: '0',
        search: false,
        hideInTable: hideColumns('orderType'),
      },
      {
        title: '货物信息',
        width: 150,
        ellipsis: true,
        search: false,
        dataIndex: 'goodsInfo',
        align: 'center',
        hideInTable: hideColumns('goodsInfo'),
        render: (text, record) => {
          const arr = uniq(record.goodsInfo?.split('，') || []);
          return !record.goodsInfo ? (
            text
          ) : (
            <>
              {arr?.length > 1 ? (
                <Collapse
                  className="site-collapse-custom-collapse"
                  accordion
                  ghost
                  expandIconPosition="end"
                  expandIcon={({ isActive }) => (
                    <DownOutlined
                      className="custom-arrow"
                      style={{ color: '#1890ff' }}
                      rotate={isActive ? 180 : 0}
                    />
                  )}
                >
                  <Panel
                    header={
                      <div style={{ whiteSpace: 'nowrap' }}>
                        <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                        <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                      </div>
                    }
                    key="1"
                    className="site-collapse-custom-panel"
                  >
                    {arr?.slice(1, arr?.length).map((val: any) => {
                      return (
                        <div key={val} style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <div>{val?.split('-')?.[0] || ''}</div>
                          <div>{val?.split('-')?.[1] || ''}</div>
                        </div>
                      );
                    })}
                  </Panel>
                </Collapse>
              ) : (
                <div>
                  <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                  <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                </div>
              )}
            </>
          );
        },
      },
      {
        title: '装货场',
        width: 150,
        ellipsis: true,
        align: 'center',
        search: false,
        dataIndex: 'loadingFarm',
        hideInTable: hideColumns('loadingFarm'),
      },
      {
        title: '卸货场',
        width: 238,
        ellipsis: true,
        align: 'center',
        search: false,
        dataIndex: 'unloadingFarm',
        hideInTable: hideColumns('unloadingFarm'),
        // render: (text: any, record: any) => {
        //   if (record.unloadingFarmId == '-1') {
        //     return <span>{text}</span>;
        //   }
        //   const fullOption = getFullPath(allLevelLoadingFactory, record.unloadingFarmId);
        //   fullOption?.shift();
        //   const path = fullOption?.reduce((a, b) => {
        //     return a + (a ? '/' : '') + b.label;
        //   }, '');
        //   return <span>{path || '-'}</span>;
        // },
      },
      {
        title: '养户',
        width: 140,
        ellipsis: true,
        align: 'center',
        search: false,
        dataIndex: 'unloadingPointContact',
        hideInTable: hideColumns('unloadingPointContact'),
      },
      {
        title: '期望卸货日期',
        width: 108,
        ellipsis: true,
        search: false,
        align: 'center',
        dataIndex: 'unloadingTime',
        key: 'unloadingTime',
        valueType: 'dateRange',
        hideInTable: hideColumns('unloadingTime'),
        render: (text: any, { unloadingTime }: any) => {
          return <span>{unloadingTime ? moment(unloadingTime).format('YYYY-MM-DD') : text}</span>;
        },
      },
      {
        title: (
          <>
            <span>车牌号</span>
            <br />
            <span>司机姓名</span>
          </>
        ),
        width: 200,
        ellipsis: false,
        align: 'center',
        search: false,
        dataIndex: 'driverAndCarNo',
        hideInTable: hideColumns('driverAndCarNo'),
        render: (text: any, record: any) => {
          const arr = uniq(record.driverAndCarNo?.split('、') || []);
          if (record.carrierName) {
            return <span>{record.carrierName}</span>;
          }
          return !record.driverAndCarNo && record.orderStatus != 5 && record.preOrderFlag == 1 ? (
            record.carrierName ? (
              <div>{record.carrierName}</div>
            ) : (
              <a
                style={{ color: '#1890ff', textDecoration: 'underline' }}
                onClick={() => {
                  getOrderDetail(record.orderNo, 'fill');
                }}
              >
                点击补充
              </a>
            )
          ) : !record.driverAndCarNo ? (
            record.carrierName || text
          ) : (
            <>
              <div>{record.carrierName}</div>
              {arr?.length > 1 ? (
                <Collapse
                  className="site-collapse-custom-collapse"
                  accordion
                  ghost
                  expandIconPosition="end"
                  expandIcon={({ isActive }) => (
                    <DownOutlined
                      className="custom-arrow"
                      style={{ color: '#1890ff' }}
                      rotate={isActive ? 180 : 0}
                    />
                  )}
                >
                  <Panel
                    header={
                      <div style={{ whiteSpace: 'nowrap' }}>
                        <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                        <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                      </div>
                    }
                    key="1"
                    className="site-collapse-custom-panel"
                  >
                    {arr?.slice(1, arr?.length).map((val: any) => {
                      return (
                        <div key={val} style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <div>{val?.split('-')?.[1] || ''}</div>
                          <div>{val?.split('-')?.[0] || ''}</div>
                        </div>
                      );
                    })}
                  </Panel>
                </Collapse>
              ) : (
                <div>
                  <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                  <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                </div>
              )}
            </>
          );
        },
      },
      {
        title: '是否加急',
        ellipsis: true,
        width: 80,
        align: 'center',
        search: false,
        dataIndex: 'urgentStatus',
        valueType: 'select',
        valueEnum: urgentStatusList,
        initialValue: '0',
        hideInTable: hideColumns('urgentStatus'),
        render: (text: string, record: any) => {
          return (
            <span style={{ color: record.urgentStatus == 2 ? 'rgb(236,27,19)' : '' }}>
              {record.urgentStatus == 1 ? '否' : record.urgentStatus == 2 ? '是' : ''}
            </span>
          );
        },
      },
      {
        title: '创建人',
        ellipsis: true,
        width: 120,
        align: 'center',
        dataIndex: 'dispatcher',
        search: false,
        hideInTable: true,
        renderText: (text: any, record: any) => {
          return (
            <span>
              {(record.dispatcherName || '') +
                (record.dispatcherName && record.dispatcher ? '/' : '') +
                (record.dispatcher || '')}
            </span>
          );
        },
      },
      {
        title: '单据时间',
        search: false,
        ellipsis: false,
        width: 100,
        align: 'center',
        fieldProps: {
          ranges: { ...DATE_RANGE },
        },
        dataIndex: 'orderDate',
        key: 'orderDate',
        valueType: 'dateRange',
        hideInTable: hideColumns('orderDate'),
        initialValue: [
          moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
          moment().format('YYYY-MM-DD'),
        ],
        render: (text: any, record: any) => {
          return <span style={{ fontSize: 12 }}>{getFormatDate(record.orderDate)}</span>;
        },
      },
      {
        title: '数据状态',
        ellipsis: true,
        search: false,
        width: 80,
        align: 'center',
        dataIndex: 'dataStatus',
        valueType: 'select',
        valueEnum: orderStatusList,
        initialValue: '0',
        hideInTable: hideColumns('dataStatus'),
        renderText: (text: string) => {
          return text == '2' ? (
            <a style={{ color: 'rgb(236,27,19)' }}>{orderStatusList[text]}</a>
          ) : (
            <span>{orderStatusList[text]}</span>
          );
        },
      },
      {
        title: '订单状态',
        search: false,
        ellipsis: true,
        width: 80,
        align: 'center',
        dataIndex: 'orderStatus',
        fixed: 'right',
        valueType: 'select',
        valueEnum: logisticsOrderStatusList,
        initialValue: '0',
        hideInTable: hideColumns('orderStatus'),
        renderText: (text: string, record: any) => {
          return text == '1' ? (
            <div style={{ backgroundColor: 'rgb(58,184,76)', color: '#fff' }}>
              {logisticsOrderStatusList[text]}
            </div>
          ) : text == '7' ? (
            <Tooltip title={record.returnReason}>
              <a style={{ textDecoration: 'underline', color: 'red' }}>
                {logisticsOrderStatusList[text]}
              </a>
            </Tooltip>
          ) : (
            <span>{logisticsOrderStatusList[text]}</span>
          );
        },
      },
      {
        title: '操作',
        width: 120,
        dataIndex: 'action',
        key: 'action',
        fixed: 'right',
        search: false,
        hideInTable: hideColumns('action'),
        render: (text: string, record: any) => {
          return (
            <Space size="middle">
              {record.changeStatus == 1 ? (
                <Tooltip
                  title="查看变动"
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <Button
                    type="primary"
                    shape="circle"
                    size="small"
                    icon={<EyeFilled />}
                    onClick={() => viewChange(record.orderNo)}
                  />
                </Tooltip>
              ) : null}
              {record.preOrderFlag == 1 && record.mergeStatus == 1 && record.orderNoByPreOrderNo ? (
                <Tooltip
                  title="查看新订单详情"
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <Button
                    type="primary"
                    shape="circle"
                    size="small"
                    icon={<FileTextOutlined />}
                    onClick={() => toOrderDetail(record.orderNoByPreOrderNo)}
                  />
                </Tooltip>
              ) : null}
              {record.dataStatus == 1 || !record.dataStatus ? (
                <Tooltip
                  title="订单&调度信息"
                  arrowPointAtCenter
                  placement="topRight"
                  trigger={['hover', 'click']}
                  destroyTooltipOnHide={{ keepParent: false }}
                >
                  <div>
                    <Image
                      width={24}
                      style={{ cursor: 'pointer', marginTop: '-5px' }}
                      src={`${IMAGE_PATH}/dispatch.png`}
                      preview={false}
                      onClick={() => {
                        if (record.orderStatus == 1 && record.changeStatus == 1) {
                          Modal.info({
                            title: '查看变动记录',
                            content: <ChangeTable orderNo={record.orderNo} />,
                            maskClosable: true,
                            width: 900,
                            okText: '关闭',
                            onOk: () => { 
                              if(record.orderType == '1'){
                                toFeedOrderDetail(record.orderNo);
                              }else{
                                toOrderDetail(record.orderNo);
                              }
                            },
                          });
                        } else {
                          if(record.orderType == '1'){
                            toFeedOrderDetail(record.orderNo);
                          }else{
                            toOrderDetail(record.orderNo);
                          }
                        }
                      }}
                    />
                  </div>
                </Tooltip>
              ) : (
                <Tooltip
                  title="修改异常"
                  // getPopupContainer={(node) => node}
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <EditOutlined
                    style={{ color: '#1890ff', fontSize: 20 }}
                    onClick={() => {
                      toOrderDetail(record.orderNo);
                    }}
                  />
                </Tooltip>
              )}
              {record.preOrderFlag == 1 && record.orderStatus == '1' ? (
                <Tooltip
                  title="退回"
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <Button
                    shape="circle"
                    type="text"
                    size="small"
                    icon={<RollbackOutlined style={{ color: '#1890ff' }} />}
                    onClick={() => {
                      setCurRow(record);
                      setRollback(true);
                    }}
                  />
                </Tooltip>
              ) : null}
              {record.orderStatus == '2' ? (
                <Tooltip
                  title="换车"
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <Button
                    shape="circle"
                    type="text"
                    size="small"
                    icon={<SyncOutlined style={{ color: '#1890ff' }} />}
                    onClick={() => {
                      getOrderDetail(record.orderNo, 'changeCar');
                    }}
                  />
                </Tooltip>
              ) : null}
            </Space>
          );
        },
      },
    ];
    const data = subData.filter((val: any) =>
      row.preOrderRelList.some((it: any) => it.preOrderNo == val.orderNo),
    );
    return (
      <ProTable
        columns={newColumns}
        loading={subLoading}
        search={false}
        toolBarRender={false}
        scroll={{ x: 1200 }}
        dataSource={data}
        pagination={false}
        showHeader={false}
      />
    );
  };
  // 获取子单据数据
  const getSubData = (record: any) => {
    childList(record?.preOrderRelList)
      .then((res: any) => {
        if (res.code != 200) {
          message.error(res.msg);
          return;
        }
        const data = res.rows || [];
        const filtData = subData.filter(
          (val: any) => !record?.preOrderRelList?.some((it: any) => it.preOrderNo == val.orderNo),
        );
        setSubData([...filtData, ...data]);
      })
      .finally(() => setSubLoading(false));
  };
  // 嵌套表格配置项
  const expandableOption = {
    indentSize: 0,
    expandedRowKeys: expandedRowKeys,
    onExpandedRowsChange: (expandRows: any) => setExpandedRowKeys(expandRows),
    expandedRowRender,
    rowExpandable: (record: any) => !!record?.preOrderRelList?.length,
    onExpand: (expanded: boolean, record: any) => {
      if (expanded) {
        setSubLoading(true);
        getSubData(record);
      }
    },
  };
  const hideColumns = (key: any) => {
    return !displayColumns.some((val) => val.key === key);
  };
  const columns = [
    // 筛选
    {
      title: '装货场',
      key: 'loadingFarm',
      dataIndex: 'loadingFarm',
      hideInTable: true,
      renderFormItem: () => {
        return (
          <Cascader
            options={allLevelLoadingFactory}
            onChange={(value, option) => changeLoadingFarm(value, option)}
            placeholder="选择或模糊搜索"
            showSearch
            changeOnSelect
            multiple={false}
            maxTagCount={1}
            showCheckedStrategy="SHOW_CHILD"
          />
        );
      },
    },
    {
      title: '卸货场',
      key: 'unloadingFarm',
      dataIndex: 'unloadingFarm',
      hideInTable: true,
      renderFormItem: () => {
        return (
          <Cascader
            options={hasRole('zcnq') ? realLevelLoadingFactory : allLevelLoadingFactory}
            onChange={(value, option) => changeUnloadingFarm(value, option)}
            placeholder="选择或模糊搜索"
            showSearch
            changeOnSelect
            multiple={false}
            maxTagCount={1}
            showCheckedStrategy="SHOW_CHILD"
          />
        );
      },
    },
    {
      title: '期望卸货日期',
      key: 'unloadingTime',
      valueType: 'dateRange',
      hideInTable: true,
    },
    {
      title: '订单编号',
      key: 'orderNo',
      hideInTable: true,
    },
    {
      title: '业务类型',
      key: 'orderType',
      valueType: 'select',
      valueEnum: orderTypeList,
      initialValue: hasRole('zcnq') ? '1' : '0',
      hideInTable: true,
      fieldProps: {
        disabled: hasRole('zcnq'),
      },
    },
    {
      title: '订单状态',
      key: 'orderStatus',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      // initialValue: '0',
      hideInTable: true,
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 2,
      },
    },
    {
      title: '创建人',
      key: 'dispatcher',
      hideInTable: true,
    },
    {
      title: '单据时间',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      key: 'orderDate',
      valueType: 'dateRange',
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      hideInTable: true,
    },
    {
      title: '订单发起部门',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      key: 'deptNo',
      formItemProps: { label: '大区' },
      valueType: 'select',
      valueEnum: formatDept(deptList),
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 2,
      },
    },
    {
      title: '数据状态',
      key: 'dataStatus',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
      hideInTable: true,
    },
    {
      title: '是否加急',
      key: 'urgentStatus',
      valueType: 'select',
      valueEnum: urgentStatusList,
      initialValue: '0',
      hideInTable: true,
    },
    {
      title: '车牌号',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      key: 'carNo',
    },
    {
      title: '是否预订单',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      key: 'preOrderFlag',
      valueType: 'checkbox',
      valueEnum: {
        '1': { text: '饲料' },
        '2': { text: '猪只', disabled: hasRole('zcnq') },
      },
      fieldProps: {
        // disabled: hasRole('zcnq'),
      },
    },
    {
      title: '装货时间',
      fieldProps: {
        ranges: { ...DATE_RANGE },
        showTime: { format: 'HH:mm' },
      },
      key: 'loadingTime',
      valueType: 'dateTimeRange',
      hideInTable: true,
    },
    {
      title: '指派承运商',
      width: 150,
      ellipsis: true,
      align: 'center',
      hideInTable: true,
      key: 'carrierFlag',
      renderFormItem: (item, options, form) => {
        return (
          <>
            <Radio.Group
              style={{ width: '31%' }}
              onChange={(e) => {
                handleChangeCarrier(e.target.value, 'carrierFlag');
              }}
              value={carrierFlagParams.carrierFlag}
            >
              <Radio value={0}>否</Radio>
              <Radio value={1}>是</Radio>
            </Radio.Group>
            {carrierFlagParams.carrierFlag ? (
              <Select
                labelInValue
                showSearch
                style={{ width: '69%' }}
                onChange={(value) => {
                  handleChangeCarrier(value, 'carrierId');
                }}
                filterOption={(input, option) =>
                  (option?.carrierName ?? '').toLowerCase().includes(input.toLowerCase())
                }
                mode="multiple"
                fieldNames={{
                  label: 'carrierName',
                  value: 'id',
                }}
                placeholder="支持多选"
                options={carrierList}
                value={carrierFlagParams.carrierId}
              />
            ) : (
              ''
            )}
          </>
        );
      },
    },
    // 列表数据
    {
      title: '文件名/编号',
      ellipsis: true,
      align: 'center',
      dataIndex: 'fileName',
      width: 100,
      search: false,
      hideInTable: hideColumns('fileName'),
      renderText: (text: any, record: any) => {
        return record.preOrderFlag == 1 ? null : (
          <span
            style={{
              color: record.preOrderFlag == 1 && record.changeStatus == 1 ? 'red' : 'inherit',
            }}
          >
            {text || '-'}
          </span>
        );
      },
    },
    {
      title: '订单编号',
      width: 230,
      ellipsis: true,
      search: false,
      align: 'left',
      dataIndex: 'orderNo',
      hideInTable: hideColumns('orderNo'),
      renderText: (text: any, record: any) => {
        return (
          <>
            {record.preOrderRelList?.length ? (
              <>
                <Tooltip
                  title={() => (
                    <>
                      <div>关联预订单：</div>
                      {record?.preOrderRelList?.map((val: any) => {
                        return <div key={val.preOrderNo}>{val.preOrderNo}</div>;
                      })}
                    </>
                  )}
                  arrowPointAtCenter
                  destroyTooltipOnHide={{ keepParent: false }}
                  trigger={['hover', 'click']}
                >
                  <ApartmentOutlined style={{ color: '#1890ff' }} />
                </Tooltip>
                &nbsp;
              </>
            ) : null}
            {record.parentOrderNo ? (
              <Tooltip
                title={
                  <span
                    onClick={() => {
                      // 使用navigator.clipboard.writeText()方法复制文本
                      window.navigator.clipboard
                        .writeText(record.parentOrderNo)
                        .then(function () {
                          message.success('文本已复制到剪贴板');
                        })
                        .catch(function (err) {
                          message.error('复制失败: ', err);
                        });
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    {record.parentOrderNo} 复制
                  </span>
                }
              >
                <span
                  style={{
                    color: '#1890ff',
                    textDecoration: 'underline',
                  }}
                >
                  {text}
                </span>
              </Tooltip>
            ) : (
              <span
                style={{
                  color: record.preOrderFlag == 1 ? '#1890ff' : 'inherit',
                }}
              >
                {text}
              </span>
            )}
            <Tooltip title='未审批'>
              {record.preOrderFlag == 2 && record.oaApproveState == 0 ? <MinusCircleTwoTone twoToneColor="#F6BF77" style={{marginLeft: '6px'}}/> : null}
            </Tooltip>
            <Tooltip title='审核通过'>
              {record.preOrderFlag == 2 && record.oaApproveState == 1 ? <CheckCircleTwoTone style={{marginLeft: '6px'}}/> : null}
            </Tooltip>
            <Tooltip title='审核拒绝'>
              {record.preOrderFlag == 2 && record.oaApproveState == 2 ? <CloseCircleTwoTone twoToneColor="#E25365" style={{marginLeft: '6px'}}/> : null}
            </Tooltip>
          </>
        );
      },
    },
    {
      title: '业务类型',
      width: 100,
      ellipsis: true,
      dataIndex: 'orderType',
      align: 'center',
      valueType: 'select',
      valueEnum: orderTypeList,
      initialValue: '0',
      search: false,
      hideInTable: hideColumns('orderType'),
    },
    {
      title: '货物信息',
      width: 150,
      ellipsis: true,
      search: false,
      dataIndex: 'goodsInfo',
      align: 'center',
      hideInTable: hideColumns('goodsInfo'),
      render: (text: any, record: any) => {
        const arr: any = uniq(record.goodsInfo?.split('，') || []);
        return !record.goodsInfo ? (
          text
        ) : (
          <>
            {arr?.length > 1 ? (
              <Collapse
                className="site-collapse-custom-collapse"
                accordion
                ghost
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                  <DownOutlined
                    className="custom-arrow"
                    style={{ color: '#1890ff' }}
                    rotate={isActive ? 180 : 0}
                  />
                )}
              >
                <Panel
                  header={
                    <div style={{ whiteSpace: 'nowrap' }}>
                      <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                      <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                      <div>{arr?.[0]?.split('-')?.[2] || ''}</div>
                    </div>
                  }
                  key="1"
                  className="site-collapse-custom-panel"
                >
                  {arr?.slice(1, arr?.length).map((val: any) => {
                    return (
                      <div key={val} style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div>{val?.split('-')?.[0] || ''}</div>
                        <div>{val?.split('-')?.[1] || ''}</div>
                        <div>{val?.split('-')?.[2] || ''}</div>
                      </div>
                    );
                  })}
                </Panel>
              </Collapse>
            ) : (
              <div>
                <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                <div>{arr?.[0]?.split('-')?.[2] || ''}</div>
              </div>
            )}
          </>
        );
      },
    },
    {
      title: '装货场',
      width: 150,
      ellipsis: true,
      align: 'center',
      search: false,
      dataIndex: 'loadingFarm',
      hideInTable: hideColumns('loadingFarm'),
      sorter: (a, b) => compareFunc(a.loadingFarm, b.loadingFarm),
    },
    {
      title: '卸货场',
      width: 240,
      ellipsis: true,
      align: 'center',
      search: false,
      dataIndex: 'unloadingFarm',
      hideInTable: hideColumns('unloadingFarm'),
      render: (text: any, record: any) => {
        return <span>{record.unloadingFarmDesc || record.unloadingFarm}</span>;
      },
    },
    {
      title: '养户',
      width: 140,
      ellipsis: true,
      align: 'center',
      search: false,
      dataIndex: 'unloadingPointContact',
      hideInTable: hideColumns('unloadingPointContact'),
    },
    {
      title: '期望卸货日期',
      width: 110,
      ellipsis: true,
      search: false,
      align: 'center',
      dataIndex: 'unloadingTime',
      key: 'unloadingTime',
      valueType: 'dateRange',
      hideInTable: hideColumns('unloadingTime'),
      sorter: (a, b) =>
        new Date(a.unloadingTime || null).getTime() - new Date(b.unloadingTime || null).getTime(),
      render: (text: any, { unloadingTime }: any) => {
        return <span>{unloadingTime ? moment(unloadingTime).format('YYYY-MM-DD') : text}</span>;
      },
    },
    {
      title: (
        <>
          <span>车牌号</span>
          <br />
          <span>司机姓名</span>
        </>
      ),
      width: 200,
      ellipsis: false,
      align: 'center',
      search: false,
      dataIndex: 'driverAndCarNo',
      hideInTable: hideColumns('driverAndCarNo'),
      render: (text: any, record: any) => {
        const arr: any = uniq(record.driverAndCarNo?.split('、') || []);

        return !record.driverAndCarNo && record.orderStatus != 5 && record.preOrderFlag == 1 ? (
          record.carrierName ? (
            <div>{record.carrierName}</div>
          ) : (
            <a
              style={{ color: '#1890ff', textDecoration: 'underline' }}
              onClick={() => {
                getOrderDetail(record.orderNo, 'fill');
              }}
            >
              点击补充
            </a>
          )
        ) : !record.driverAndCarNo ? (
          record.carrierName || text
        ) : (
          <>
            <div>{record.carrierName}</div>

            {arr?.length > 1 ? (
              <Collapse
                className="site-collapse-custom-collapse"
                accordion
                ghost
                expandIconPosition="end"
                expandIcon={({ isActive }) => (
                  <DownOutlined
                    className="custom-arrow"
                    style={{ color: '#1890ff' }}
                    rotate={isActive ? 180 : 0}
                  />
                )}
              >
                <Panel
                  header={
                    <div style={{ whiteSpace: 'nowrap' }}>
                      <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                      <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
                    </div>
                  }
                  key="1"
                  className="site-collapse-custom-panel"
                >
                  {arr?.slice(1, arr?.length).map((val: any) => {
                    return (
                      <div key={val} style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <div>{val?.split('-')?.[1] || ''}</div>
                        <div>{val?.split('-')?.[0] || ''}</div>
                      </div>
                    );
                  })}
                </Panel>
              </Collapse>
            ) : (
              <div>
                <div>{arr?.[0]?.split('-')?.[1] || ''}</div>
                <div>{arr?.[0]?.split('-')?.[0] || ''}</div>
              </div>
            )}
          </>
        );
      },
    },
    {
      title: '是否加急',
      ellipsis: true,
      width: 80,
      align: 'center',
      search: false,
      dataIndex: 'urgentStatus',
      valueType: 'select',
      valueEnum: urgentStatusList,
      initialValue: '0',
      hideInTable: hideColumns('urgentStatus'),
      render: (text: string, record: any) => {
        return (
          <span style={{ color: record.urgentStatus == 2 ? 'rgb(236,27,19)' : '' }}>
            {record.urgentStatus == 1 ? '否' : record.urgentStatus == 2 ? '是' : ''}
          </span>
        );
      },
    },
    {
      title: '创建人',
      ellipsis: true,
      width: 120,
      align: 'center',
      dataIndex: 'dispatcher',
      search: false,
      hideInTable: true,
      renderText: (text: any, record: any) => {
        return (
          <span>
            {(record.dispatcherName || '') +
              (record.dispatcherName && record.dispatcher ? '/' : '') +
              (record.dispatcher || '')}
          </span>
        );
      },
    },
    {
      title: '单据时间',
      search: false,
      ellipsis: false,
      width: 100,
      align: 'center',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      dataIndex: 'orderDate',
      key: 'orderDate',
      valueType: 'dateRange',
      sorter: (a, b) =>
        new Date(a.orderDate || null).getTime() - new Date(b.orderDate || null).getTime(),
      hideInTable: hideColumns('orderDate'),
      initialValue: [
        moment().startOf('month').subtract(3, 'days').format('YYYY-MM-DD'),
        moment().format('YYYY-MM-DD'),
      ],
      render: (text: any, record: any) => {
        const date = getFormatDate(record.orderDate).split(' ');
        return (
          <>
            <span style={{ fontSize: 12 }}>{date[0]}</span>
            <br />
            <span style={{ fontSize: 12 }}>{date[1]}</span>
          </>
        );
      },
    },
    {
      title: '数据状态',
      ellipsis: true,
      search: false,
      width: 80,
      align: 'center',
      dataIndex: 'dataStatus',
      valueType: 'select',
      valueEnum: orderStatusList,
      initialValue: '0',
      hideInTable: hideColumns('dataStatus'),
      renderText: (text: string) => {
        return text == '2' ? (
          <a style={{ color: 'rgb(236,27,19)' }}>{orderStatusList[text]}</a>
        ) : (
          <span>{orderStatusList[text]}</span>
        );
      },
    },
    {
      title: '订单状态',
      search: false,
      ellipsis: true,
      width: 80,
      align: 'center',
      dataIndex: 'orderStatus',
      fixed: 'right',
      valueType: 'select',
      valueEnum: logisticsOrderStatusList,
      initialValue: '0',
      hideInTable: hideColumns('orderStatus'),
      renderText: (text: string, record: any) => {
        return text == '1' ? (
          <div style={{ backgroundColor: 'rgb(58,184,76)', color: '#fff' }}>
            {logisticsOrderStatusList[text]}
          </div>
        ) : text == '7' ? (
          <Tooltip title={record.returnReason}>
            <a style={{ textDecoration: 'underline', color: 'red' }}>
              {logisticsOrderStatusList[text]}
            </a>
          </Tooltip>
        ) : (
          <span>{logisticsOrderStatusList[text]}</span>
        );
      },
    },
    {
      title: '操作',
      width: 120,
      dataIndex: 'action',
      key: 'action',
      fixed: 'right',
      search: false,
      hideInTable: hideColumns('action'),
      render: (text: string, record: any) => {
        return (
          <Space size="middle">
            {record.changeStatus == 1 ? (
              <Tooltip
                title="查看变动"
                arrowPointAtCenter
                destroyTooltipOnHide={{ keepParent: false }}
                trigger={['hover', 'click']}
              >
                <Button
                  type="primary"
                  shape="circle"
                  size="small"
                  icon={<EyeFilled />}
                  onClick={() => viewChange(record.orderNo)}
                />
              </Tooltip>
            ) : null}
            {record.preOrderFlag == 1 && record.mergeStatus == 1 && record.orderNoByPreOrderNo ? (
              <Tooltip
                title="查看新订单详情"
                arrowPointAtCenter
                destroyTooltipOnHide={{ keepParent: false }}
                trigger={['hover', 'click']}
              >
                <Button
                  type="primary"
                  shape="circle"
                  size="small"
                  icon={<FileTextOutlined />}
                  onClick={() => toOrderDetail(record.orderNoByPreOrderNo)}
                />
              </Tooltip>
            ) : null}
            {record.dataStatus == 1 || !record.dataStatus ? (
              <Tooltip
                title="订单&调度信息"
                arrowPointAtCenter
                placement="topRight"
                trigger={['hover', 'click']}
                destroyTooltipOnHide={{ keepParent: false }}
              >
                <div>
                  <Image
                    width={24}
                    style={{ cursor: 'pointer', marginTop: '-5px' }}
                    src={`${IMAGE_PATH}/dispatch.png`}
                    preview={false}
                    onClick={() => {
                      if (record.orderStatus == 1 && record.changeStatus == 1) {
                        Modal.info({
                          title: '查看变动记录',
                          content: <ChangeTable orderNo={record.orderNo} />,
                          maskClosable: true,
                          width: 900,
                          okText: '关闭',
                          onOk: () => { 
                            if(record.orderType == '1'){
                              toFeedOrderDetail(record.orderNo);
                            }else{
                              toOrderDetail(record.orderNo);
                            }
                          },
                        });
                      } else {
                        if(record.orderType == '1'){
                          toFeedOrderDetail(record.orderNo);
                        }else{
                          toOrderDetail(record.orderNo);
                        }
                      }
                    }}
                  />
                </div>
              </Tooltip>
            ) : (
              <Tooltip
                title="修改异常"
                // getPopupContainer={(node) => node}
                arrowPointAtCenter
                destroyTooltipOnHide={{ keepParent: false }}
                trigger={['hover', 'click']}
              >
                <EditOutlined
                  style={{ color: '#1890ff', fontSize: 20 }}
                  onClick={() => {
                    toOrderDetail(record.orderNo);
                  }}
                />
              </Tooltip>
            )}
            {record.orderStatus == 4 && record.orderType != 1 ? (
              <Tooltip
                title="再来一单"
                arrowPointAtCenter
                placement="topRight"
                trigger={['hover', 'click']}
                destroyTooltipOnHide={{ keepParent: false }}
              >
                <div>
                  <Image
                    width={20}
                    style={{ cursor: 'pointer', marginTop: '-5px' }}
                    src={`${IMAGE_PATH}/copy.png`}
                    preview={false}
                    onClick={() => {
                      // toOrderDetail(record.orderNo);
                      checkAnotherOrderApi({orderNo: record.orderNo}).then(res => {
                        if(res.code == 200){
                          history.push({
                            pathname: '/logistics/order/dispatch',
                            query: { orderNo: record.orderNo, from: 'orderList', preOrderFlag: 2, anotherOrderFlag: true },
                          });
                        }else{
                          message.error(res.msg);
                        }
                      })
                    }}
                  />
                </div>
              </Tooltip>
            ) : null}
            {record.preOrderFlag == 1 && record.orderStatus == '1' ? (
              <Tooltip
                title="退回"
                arrowPointAtCenter
                destroyTooltipOnHide={{ keepParent: false }}
                trigger={['hover', 'click']}
              >
                <Button
                  shape="circle"
                  type="text"
                  size="small"
                  icon={<RollbackOutlined style={{ color: '#1890ff' }} />}
                  onClick={() => {
                    setCurRow(record);
                    setRollback(true);
                  }}
                />
              </Tooltip>
            ) : null}
            {record.orderStatus == '2' ? (
              <Tooltip
                title="换车"
                arrowPointAtCenter
                destroyTooltipOnHide={{ keepParent: false }}
                trigger={['hover', 'click']}
              >
                <Button
                  shape="circle"
                  type="text"
                  size="small"
                  icon={<SyncOutlined style={{ color: '#1890ff' }} />}
                  onClick={() => {
                    getOrderDetail(record.orderNo, 'changeCar');
                  }}
                />
              </Tooltip>
            ) : null}
          </Space>
        );
      },
    },
  ];

  // 表格loading
  const [useLoading, setLoading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [uploadFile, setUploadFile] = useState(null);

  const onChange = (file: any) => {
    setUploadFile(file);
  };
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  const downLoadData = () => {
    if (errMsg) {
      message.error(errMsg);
      return;
    }
    setExportLoading(true);
    queryParams.pageSize = 99999999;
    let params = queryParams;
    if (selectedRowKeys && selectedRowKeys.length) {
      params = {
        ids: selectedRowKeys.join(','),
      };
    }
    exportData(
      '/logistics/order/exportList',
      { ...params },
      setExportLoading,
      `订单数据-${getCurrentDate('MMDD')}-${orderTypeList[queryParams.orderType ?? '0']}.xlsx`,
    );
  };
  const downloadModelFile = () => {
    setDownLoading(true);
    getModelFile({ configKey: 'sys.schedule.excel' })
      .then((res: any) => {
        setDownLoading(false);
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        downloadUrl(res.msg, '');
      })
      .catch((err) => {
        setDownLoading(false);
        message.error(err);
      });
  };
  const handleRowSelect = (newSelectedRowKeys: React.Key[], newSelectedRows: DataType[]) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(newSelectedRows);
    if (!newSelectedRows?.length) {
      setIsDelDisabled(queryParams?.dataStatus != 2);
      setIsCancelDisabled(true);
    } else {
      const hasNormal = newSelectedRows.some((val: any) => val.dataStatus != '2');
      setIsDelDisabled(hasNormal);
      const noCancel = newSelectedRows.some((val: any) => !['1', '2'].includes(val.orderStatus));
      setIsCancelDisabled(noCancel);
    }
  };
  const rowSelection = {
    selectedRowKeys,
    onChange: handleRowSelect,
    fixed: true,
    getCheckboxProps: (record: any) => ({
      // disabled: record.preOrderFlag == 1, // 预订单不支持删除
      name: record.id,
    }),
  };
  const handleDelConfirm = () => {
    setDelModal(false);
    setDelLoading(true);
    const params = {
      orderNoList: selectedRows.map((val: any) => val.orderNo),
      ...queryParams,
    };
    batchDelete(params)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('删除成功');
        setSelectedRowKeys([]);
        setSelectedRows([]);
        refreshData();
      })
      .finally(() => {
        setDelLoading(false);
      });
  };
  const handleShortcutConfirm = () => {
    const noPermisson = selectedRows.some(
      (val: any) => (val.preOrderFlag != '1' && val.preOrderFlag != '2') || val.orderStatus != '1',
    );
    if (noPermisson) {
      message.error('选择的单据中有不是预订单或订单状态不是"待处理"的单据，请核对后再操作！');
      return;
    }
    setShortcutModal(false);
    setShortcutLoading(true);
    const params = selectedRows.map((val: any) => val.orderNo);
    // const submitUrl = orderType === 'feed' ? fastMergeOrder : fastMergeOrderPig;
    const submitUrl = fastMergeOrder;
    submitUrl(params)
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        toOrderDetail(res.data);
        setSelectedRowKeys([]);
        setSelectedRows([]);
      })
      .finally(() => {
        setShortcutLoading(false);
      });
  };
  const handleCancelConfirm = () => {
    setCancelModal(false);
    setCancelLoading(true);
    batchCancel(
      selectedRows.map((val: any) => {
        return { orderNo: val.orderNo };
      }),
    )
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        message.success('取消成功');
        refreshData();
        setSelectedRowKeys([]);
        setSelectedRows([]);
      })
      .finally(() => {
        setCancelLoading(false);
      });
  };
  const handleSearch = (query: string) => {
    if (query) {
      setFetching(true);
      fetch(query, (dataList: any) => {
        setOptions(dataList);
        // row.options = dataList;
        setFetching(false);
      });
    } else {
      setOptions([]);
    }
  };
  const fetch = (keyword: string, callback: any) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = keyword;
    const fake = () => {
      querySpecialOrderList({
        orderNo: keyword,
        pageNum: 1,
        pageSize: 20,
        // orderType: preOrderFlag == 1 ? 1 : undefined, //饲料单子
        preOrderFlag: preOrderFlag,
      })
        .then((res: any) => {
          if (res.data && res.data.length) {
            if (currentValue === keyword) {
              const newData = res.data;
              callback(newData || []);
            }
          } else {
            message.error('未查到订单');
            callback([]);
          }
        })
        .finally(() => {
          setFetching(false);
        });
    };
    timeout = setTimeout(fake, 500);
  };
  const delProps = {
    title: (
      <>
        <ExclamationCircleOutlined style={{ color: 'red', marginRight: 10 }} />
        删除提醒
      </>
    ),
    centered: true,
    width: 420,
    closable: false,
    wrapClassName: styles.wrapBox,
    visible: delModal,
    okText: '确认删除',
    onOk: handleDelConfirm,
    onCancel: () => setDelModal(false),
  };
  const shortcutProps = {
    title: '确认快捷合单操作',
    centered: true,
    width: 500,
    closable: false,
    wrapClassName: styles.wrapBox,
    visible: shortcutModal,
    okText: '确认',
    onOk: handleShortcutConfirm,
    onCancel: () => setShortcutModal(false),
  };
  const cancelProps = {
    title: (
      <>
        <ExclamationCircleOutlined style={{ color: 'red', marginRight: 10 }} />
        批量取消订单
      </>
    ),
    centered: true,
    width: 500,
    closable: false,
    wrapClassName: styles.wrapBox,
    visible: cancelModal,
    okText: '确认',
    onOk: handleCancelConfirm,
    onCancel: () => setCancelModal(false),
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onChange,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    value: uploadFile,
    showFooter: false,
    isOrder: true, //
    downloadModelFile,
  };
  const mergeModalProps = {
    isModalOpen,
    setIsModalOpen,
    orderType,
    allLevelLoadingFactory,
    realLevelLoadingFactory,
  };
  const mergeModalPigProps = {
    isModalPigOpen,
    setIsModalPigOpen,
    orderType,
    allLevelLoadingFactory,
    realLevelLoadingFactory,
  };
  const weekPlanModalProps = {
    weekPlanModal,
    setWeekPlanModal,
    defaultUnloadingFarm: unloadingFarm,
  };
  const getOrderDetail = async (orderNo: any, type: any) => {
    setLoading(true);
    const result: any = await getOrderDetailInfo({ orderNo: orderNo });
    setLoading(false);
    if (result.code !== 200) {
      message.error(result.msg);
      return;
    }
    setOrderDetail(result.data);

    const map = {
      fill: setFillOpen,
      changeCar: setChangeCarOpen,
    };
    map[type](true);
  };
  const onChangeFinish = (values: any) => {
    console.log('onFillFinish......values');
    console.log(JSON.stringify(values));
    console.log('onFillFinish......values');
    const { orderVehicle } = values;
    if (!orderVehicle?.[0]?.carNo) {
      // message.warning('请选择调度车辆');
      message.warning('车辆信息没有变化');
      setChangeCarOpen(false);
      return;
    }
    Modal.confirm({
      title: `提示`,
      content: '确认提交？',
      okText: '确认',
      cancelText: '取消',
      centered: true,
      onOk: () => {
        console.log('onFillFinish......orderDetail');
        console.log(JSON.stringify(orderDetail));
        console.log('onFillFinish......orderDetail');
        let params: any = [];
        orderVehicle.forEach((el: any) => {
          // const exist = orderDetail.orderVehicle.some(
          //   (val: any) => val.carNo + val.transportOrderNo == el.carNo + el.transportOrderNo,
          // );

          // if (exist) return;
          if (['1', '3'].includes(String(orderDetail.orderInfo.dispatchType))) {
            params = orderDetail.orderVehicle.map((val: any) => {
              return {
                ...el,
                transportOrderNo: val.transportOrderNo,
              };
            });
            return;
          }
          params.push(el);
        });
        if (!params.length) {
          setChangeCarOpen(false);
          return;
        }
        setChangeLoading(true);
        console.log('onFillFinish......params');
        console.log(JSON.stringify(params));
        console.log('onFillFinish......params');
        temporaryTransfer(params)
          .then((res: any) => {
            if (res.code == 200) {
              message.success('临时换车成功');
              setChangeCarOpen(false);
              refreshData();
            } else {
              const idx = res.msg.indexOf('<br>');
              message.error(idx > -1 ? res.msg.substr(0, idx) : res.msg);
            }
          })
          .finally(() => {
            setChangeLoading(false);
          });
      },
    });
  };
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  // 补充信息确认
  const onFillFinish = (values: any) => {
    const { loadingTime, orderVehicle } = values;
    if (!loadingTime && !orderVehicle?.[0]?.carNo) {
      message.warning('请补充信息');
      return;
    }
    setFillLoading(true);
    const params = { ...orderDetail };
    if (loadingTime) params.orderInfo.loadingTime = loadingTime.format('YYYY-MM-DD HH:mm:ss');
    if (orderVehicle?.[0]?.carNo) params.orderVehicle = orderVehicle;
    preOrderEditInfo(params)
      .then((res: any) => {
        if (res.code == 200) {
          message.success('补充信息成功');
          setFillOpen(false);
          refreshData();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        setFillLoading(false);
      });
  };
  // 确认并调度
  const fillAndDispatch = () => {
    if (!carInfo?.[0]?.carNo) {
      message.warning('请补充信息');
      return;
    }
    setFillLoading(true);
    const params = { ...orderDetail };
    if (carInfo?.[0]?.carNo) params.orderVehicle = carInfo;
    preOrderEditInfo(params)
      .then((res: any) => {
        if (res.code == 200) {
          message.success('补充信息成功');
          setFillOpen(false);
          toOrderDetail(orderDetail?.orderInfo?.orderNo);
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        setFillLoading(false);
      });
  };
  // 退回确认
  const handleOk = () => {
    if (!rollbackReason?.trim()) {
      message.error('请输入退回原因');
      return;
    }
    setConfirmLoading(true);
    const params = {
      orderNo: curRow?.orderNo,
      returnReason: rollbackReason,
    };
    preOrderReturnApply([params])
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setRollback(false);
        message.success('操作成功');
        refreshData();
      })
      .finally(() => setConfirmLoading(false));
  };

  const handleCancel = () => {
    setRollback(false);
  };

  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = orderDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 't_order',
      columnList: new_displayColumns,
    };
    dynamicTableSave(params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg);
        return;
      }
      message.success(res.msg);
    });
  };
  const areAllFieldsEqualToSameValueInArray = (arr: any, fieldName: string, valueArray: any) => {
    if (arr.length === 0) return true; // 或者处理为空数组的情况

    let firstValidValue = null;
    for (const obj of arr) {
      const fieldValue = obj[fieldName];
      const isFieldValueInArray = valueArray.includes(fieldValue);

      if (!isFieldValueInArray) {
        return false;
      }

      // 如果是第一个有效值，则记录下来
      if (firstValidValue === null) {
        firstValidValue = fieldValue;
      }
      // 如果不是第一个有效值，则检查是否与第一个有效值相同
      else if (firstValidValue !== fieldValue) {
        return false;
      }
    }

    return true;
  };

  // 合单调度
  const handleMergeOrder = () => {
    // 判断selectedRows中的数据的orderType是否都一样
    // 是否饲料单子
    const isFeed = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', ['1']);
    // 是否肥猪送宰单子
    const isPig = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', ['3']);
    if (!isFeed && !isPig) {
      message.error('请选择饲料或猪只单子进行合单操作！');
      return;
    }
    setOrderType('feed');
    setIsModalOpen(true);
  };
  // 合单调度-猪只
  const handleMergePigOrder = () => {
    // 判断selectedRows中的数据的orderType是否都一样
    // 是否饲料单子
    const isFeed = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', ['1']);
    // 是否肥猪送宰单子
    const isPig = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', ['3']);
    if (!isFeed && !isPig) {
      message.error('请选择饲料或猪只单子进行合单操作！');
      return;
    }
    // setOrderType(isFeed ? 'feed' : 'pig');
    setOrderType('pig');
    setIsModalPigOpen(true);
  };
  return (
    <GridContent>
      {uploadModalVisible ? <UploadFileModal {...uploadProps} /> : ''}
      {/* 批量删除弹窗 */}
      <Modal {...delProps} style={{ textAlign: 'center' }}>
        <p>
          是否确认删除
          <span style={{ color: 'red' }}>
            {selectedRows?.length ? '所选' : '全部'}(不包含预订单)
          </span>
          异常数据！
        </p>
        <p>数据一旦删除不可恢复，请谨慎操作！</p>
        <p style={{ color: 'red' }}>异常数据再次导入需修改文件名称</p>
      </Modal>
      {/* 快捷合单弹窗 */}
      <Modal {...shortcutProps} style={{ textAlign: 'center' }}>
        <p>您已选择预订单进行快捷合单操作，请确认单据是否选择正确，合单后原单据将不可操作！</p>
        <p style={{ color: 'red' }}>
          注意：如果选择的预订单信息不一致的情况，基本信息从第一个预订单上获取，货物信息合并所有预订单。
        </p>
        <p>确认请点击【确认】，若误操作请【取消】！</p>
      </Modal>
      {/* 批量取消弹窗 */}
      <Modal {...cancelProps} style={{ textAlign: 'center' }}>
        <p>取消订单后，关联的运输单将同时取消，不可编辑且不生成结算单。</p>
        <p style={{ color: 'red' }}>请谨慎操作并对所选数据仔细核对！</p>
        <p>确认请点击【确认】，若误操作请【取消】！</p>
      </Modal>
      {/* 合单弹窗 */}
      <MergeModal {...mergeModalProps} />
      <MergeModalPig {...mergeModalPigProps} />
      {/* 饲料周计划弹窗 */}
      <WeekPlan {...weekPlanModalProps} />
      {/* 退回弹窗 */}
      <Modal
        title="是否退回"
        destroyOnClose={true}
        visible={rollback}
        centered={true}
        confirmLoading={confirmLoading}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <Input
          placeholder="请输入退回原因，50字以内"
          // value={rollbackReason}
          maxLength={50}
          onChange={(e) => setRollbackReason(e?.target?.value)}
        />
      </Modal>
      {/* 特殊订单弹窗 */}
      <Modal
        title="操作提示"
        destroyOnClose={true}
        visible={specialOrderVisible}
        centered={true}
        confirmLoading={confirmLoading}
        onOk={() => {
          setSpecialOrderVisible(false);

          history.push({
            pathname: '/logistics/order/dispatch',
            query: { orderNo: specialOrder, from: 'orderList', preOrderFlag: 2, specialOrderFlag: 1 },
          });
        }}
        onCancel={() => {
          setSpecialOrderVisible(false);
        }}
      >
        <div style={{ marginBottom: '10px' }}>
          <span>订单类型：</span>
          <Radio.Group value={preOrderFlag} onChange={(e) => {
            setPreOrderFlag(e.target.value);
          }}>
            <Radio value={1}>饲料</Radio>
            <Radio value={2}>猪只</Radio>
          </Radio.Group>
        </div>
        <Select
          style={{ width: '100%' }}
          placeholder="请输入订单号模糊查询后选择进行关联"
          showSearch
          autoFocus
          allowClear={false}
          defaultActiveFirstOption={false}
          showArrow={false}
          filterOption={(input, option) =>
            (option?.orderNo ?? '').toLowerCase().includes(input.toLowerCase())
          }
          onSearch={(value) => handleSearch(value)}
          onChange={(value, option) => setSpecialOrder(value)}
          notFoundContent={fetching ? <Spin size="small" /> : null}
          fieldNames={{ label: 'orderNo', value: 'orderNo' }}
          options={options}
        />
        {preOrderFlag == 1 ? (<><div>适用场景：无饲料计划情况下，转料或者料塔装不下时</div>
        <div style={{ color: 'red' }}>*特殊订单需要关联已有订单才可继续，请勿关联错误！！</div></>):
        (<><div>适用场景：猪只预订单调度后仍需再次调度</div>
          <div style={{ color: 'red' }}>*特殊订单需要关联已有猪只预订单才可继续，请勿关联错误！！</div></>)
        }
      </Modal>
      {/* 补充信息弹窗 */}
      <Modal
        title="补充信息"
        width={800}
        onCancel={() => setFillOpen(false)}
        visible={fillOpen}
        destroyOnClose={true}
        footer={null}
      >
        <Form name="basic" onFinish={onFillFinish} autoComplete="off">
          {/* {!orderDetail?.orderInfo?.loadingTime ? (
            <Form.Item label="装货时间" name="loadingTime">
              <DatePicker showTime placeholder="请选择日期" />
            </Form.Item>
          ) : null} */}
          {!orderDetail?.orderVehicle?.length ? (
            <Form.Item label="" name="orderVehicle">
              {/* 车辆编辑 */}
              <MergeCarTable onChange={onCarChange} />
            </Form.Item>
          ) : null}
          <Form.Item label="" style={{ color: 'red' }}>
            提示：点击确认仅仅是完成车辆的补充，如需调度确认生成运输单，并发短信给司机请点击【确认并调度】跳转到详情页中操作
          </Form.Item>
          <Form.Item style={{ textAlign: 'center' }}>
            <Space>
              <Button onClick={() => setFillOpen(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={fillLoading}>
                确认
              </Button>
              <Button
                style={{ marginLeft: 20 }}
                type="primary"
                loading={fillLoading}
                onClick={fillAndDispatch}
              >
                确认并调度
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
      {/* 临时换车弹窗 */}
      <Modal
        title={
          <div>
            临时换车【
            <span style={{ color: 'rgb(226, 23, 23)' }}>
              用于已经派车，但车辆无法到位或司机不能执行时
            </span>
            】
          </div>
        }
        width={900}
        onCancel={() => setChangeCarOpen(false)}
        visible={changeCarOpen}
        destroyOnClose={true}
        footer={null}
      >
        <Form name="basic" onFinish={onChangeFinish} autoComplete="off">
          <Form.Item label="" name="orderVehicle">
            {/* 车辆编辑 */}
            {changeCarOpen ? <MergeCarTable dateSource={orderDetail?.orderVehicle} /> : null}
          </Form.Item>
          <div style={{ color: 'rgb(226, 23, 23)', marginBottom: 24 }}>
            *注意：换车以后，原车辆的运输单会自动变为【已取消】，即不再进行费用结算，请知悉！
          </div>
          <Form.Item style={{ textAlign: 'center' }}>
            <Space>
              <Button onClick={() => setChangeCarOpen(false)}>取消</Button>
              <Button type="primary" htmlType="submit" loading={changeLoading}>
                确认
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
      <ProTable
        columns={columns}
        expandable={expandableOption}
        loading={useLoading}
        rowSelection={rowSelection}
        actionRef={ref}
        formRef={formRef}
        options={false}
        tableAlertRender={false}
        rowKey="id"
        scroll={{ x: 1200 }}
        postData={(data) => {
          setLoading(false);
          return data;
        }}
        search={{
          defaultCollapsed: false,
          labelWidth: 100,
          span: {
            xs: 24,
            sm: 24,
            md: 12,
            lg: 8,
            xl: 6,
            xxl: 6,
          },
        }}
        pagination={{ ...PAGE_PROPS }}
        headerTitle={
          <Space>
            <Button key="merge" type="primary" onClick={handleMergeOrder}>
              饲料-合单调度
            </Button>
            <Button key="merge" type="primary" onClick={handleMergePigOrder}>
              猪只-合单调度
            </Button>
            <Button
              key="viewPlan"
              type="primary"
              loading={shortcutLoading}
              onClick={() => {
                if (!selectedRows.length) {
                  message.error('请至少选择一条预订单！');
                  return;
                }
                // 判断selectedRows中的数据的orderType是否都一样
                // 是否饲料单子
                const isFeed = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', [
                  '1',
                ]);
                // 是否肥猪送宰单子
                const isPig = areAllFieldsEqualToSameValueInArray(selectedRows, 'orderType', ['3']);
                if (!isFeed && !isPig) {
                  message.error('请选择饲料或猪只单子进行合单操作！');
                  return;
                }

                // if (isFeed) {
                //   const loadingFarmArr = selectedRows.map((item: any) => item.loadingFarm);
                //   const unloadingFarmArr = selectedRows.map((item: any) => item.unloadingFarm);
                //   const loadingFarmSameFlag = loadingFarmArr.every((item: any) => item === loadingFarmArr[0]);
                //   const unloadingFarmSameFlag = unloadingFarmArr.every((item: any) => item === unloadingFarmArr[0]);
                //   if (!loadingFarmSameFlag || !unloadingFarmSameFlag) {
                //     message.error('不同装卸货场单据不可进行合单，请重新操作。');
                //     return;
                //   }
                // }

                setOrderType(isFeed ? 'feed' : 'pig');
                setShortcutModal(true);
              }}
            >
              快捷合单
            </Button>
            <Button
              key="split"
              type="primary"
              disabled={hasRole('zcnq')}
              loading={shortcutLoading}
              onClick={() => {
                setWeekPlanModal(true);
              }}
            >
              查看饲料周计划
            </Button>
          </Space>
        }
        toolBarRender={() => [
          <Button key="add" type="primary" disabled={hasRole('zcnq')} onClick={toCreateFeedOrder}>
            新增饲料订单申请
          </Button>,
          <Button
            key="specil"
            style={{ background: '#87d068', color: '#fff' }}
            onClick={toSpecialOrder}
          >
            特殊订单
          </Button>,
          <Button key="add" type="primary" disabled={hasRole('zcnq')} onClick={toCreateOrder}>
            新增猪只订单
          </Button>,
          <Button
            key="delete"
            type="primary"
            disabled={isDelDisabled || hasRole('zcnq')}
            loading={delLoading}
            onClick={() => setDelModal(true)}
          >
            异常数据删除
          </Button>,
          <Button
            key="cancel"
            type="primary"
            disabled={isCancelDisabled}
            loading={cancelLoading}
            onClick={() => setCancelModal(true)}
          >
            取消订单
          </Button>,
          <Button
            key="import"
            type="primary"
            disabled={hasRole('zcnq')}
            onClick={() => {
              setUploadModalVisible(true);
            }}
          >
            导入
          </Button>,
          <Button
            key="export"
            type="primary"
            disabled={exportLoading}
            loading={exportLoading}
            onClick={() => {
              downLoadData();
            }}
          >
            导出
          </Button>,
          <Button key="downLoad" loading={downLoading} onClick={downloadModelFile}>
            下载模板文件
          </Button>,
          <Tooltip title="自定义列" key="setting">
            <Popconfirm
              icon={<></>}
              placement="bottomRight"
              showCancel={false}
              title={
                <Transfer
                  dataSource={orderDisplayColumns}
                  listStyle={{ height: 350, width: 200 }}
                  titles={['显示列', '隐藏列']}
                  targetKeys={targetKeys}
                  onChange={onTransferChange}
                  render={(item) => item.title}
                />
              }
            >
              <Button type="link" size="large" icon={<SettingOutlined />} />
            </Popconfirm>
          </Tooltip>,
        ]}
        onReset={reset}
        request={(params) => {
          if (errMsg) {
            message.error(errMsg);
            return [];
          }
          setExpandedRowKeys([]);
          setLoading(true);
          const { carrierFlag, carrierId } = carrierFlagParams;
          const carrierIds = carrierId ? carrierId.map((it) => it.value).join(',') : ''; //指派承运商
          const formParams = { ...formRef?.current?.getFieldsValue() };
          if (formParams.orderDate) {
            formParams.startTime =
              getFormatDate(formParams.orderDate[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.endTime = getFormatDate(formParams.orderDate[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.unloadingTime) {
            formParams.unloadingTimeStart =
              getFormatDate(formParams.unloadingTime[0], 'YYYY-MM-DD') + ' 00:00:00';
            formParams.unloadingTimeEnd =
              getFormatDate(formParams.unloadingTime[1], 'YYYY-MM-DD') + ' 23:59:59';
          }
          if (formParams.loadingTime) {
            formParams.loadingTimeStart = getFormatDate(
              formParams.loadingTime[0],
              'YYYY-MM-DD HH:mm',
            );
            formParams.loadingTimeEnd = getFormatDate(
              formParams.loadingTime[1],
              'YYYY-MM-DD HH:mm',
            );
          }
          if (formParams.orderType == 0) delete formParams.orderType;
          if (formParams.dataStatus == 0) delete formParams.dataStatus;
          if (formParams.orderStatus) formParams.orderStatus = formParams.orderStatus.toString();
          if (formParams.urgentStatus == 0) delete formParams.urgentStatus;
          if (formParams.unloadingTime) delete formParams.unloadingTime;
          if (formParams.loadingTime) delete formParams.loadingTime;

          // formParams.unloadingFarmCodes = unloadingFarm;
          // formParams.loadingFarmCodes = loadingFarm;
          formParams.unloadingFarm = unloadingFarm?.slice(-1)?.[0]?.label || '';
          formParams.loadingFarm = loadingFarm?.slice(-1)?.[0]?.label || '';
          formParams.pageNum = params.current ? params.current : 0;
          formParams.pageSize = params.pageSize ? params.pageSize : 20;
          formParams.carrierFlag = carrierFlag;
          formParams.carrierIds = carrierIds;
          if (formParams.deptNo) formParams.deptNo = formParams.deptNo.toString();
          if (formParams.createBy) formParams.createBy = formParams.createBy.trim();
          if (formParams.fileName) formParams.fileName = formParams.fileName.trim();
          if (formParams.orderNo) formParams.orderNo = formParams.orderNo.trim();
          if (formParams.preOrderFlag) formParams.preOrderFlag = formParams.preOrderFlag.toString();
          // delete params.current;
          delete formParams.orderDate;
          setIsDelDisabled(formParams?.dataStatus != 2);

          setQueryParams(formParams);
          localStorage.setItem('orderQuery', JSON.stringify(formParams));

          return getOrderList(formParams);
        }}
      />
    </GridContent>
  );
}
