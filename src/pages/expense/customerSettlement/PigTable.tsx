import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';
import type { InputRef } from 'antd';
import { Affix, Button, Form } from 'antd';
import {
  Popconfirm,
  Modal,
  Select,
  Tooltip,
  message,
  InputNumber,
  Space,
  Table,
  Input,
  Spin,
  DatePicker,
} from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable from '@ant-design/pro-table';
import styles from '../expenseStyle.less';
import { history, Prompt, useActivate, useModel } from 'umi';
import type { BaseSelectRef } from 'rc-select';
import styles1 from '@/pages/commonStyle.less';
import {
  compareFunc,
  getMomentDate,
  hideColumns,
  hideParentColumns,
  openNewRoute,
  replaceRouteUrl,
} from '@/utils/utils';
import moment from 'moment';
import {
  useCallbackState,
  exportData,
  getCurrentDate,
  getResidueHeightByDOMRect,
} from '@/utils/utils';
import {
  customerPigList,
  customerPigCompositeSubmit,
  customerPigFinanceSubmit,
  customerPigSapSubmit,
  customerPigSapSave,
  customerPigRollback,
  customerPigManuallyModify,
  customerPigResetSettlement,
  customerPigSapSaveNoSettle,
} from '@/services/Expense';
import { getCarList, getCompanyOrigin } from '@/services/Basic';
import { queryAllCompany } from '@/services/Freight';
import UploadFile from '../../basicManage/driverManage/UploadFile';
import NodeMsgModal from '../components/NodeMsgModal';
import ManualCalculationModal from '../components/ManualCalculationModal';
import { LeftStatusAction, RightNormalAction } from '../components/TableAction';
import PaginationIndex from '../components/PaginationIndex';
import {
  getSZCheck,
  getCWBCheck,
  DEFAULT_FORMAT,
  getTime,
  combinationParams,
  getDownLoadName,
} from '../util';
import {
  customerPigDisplayColumns,
  DATE_RANGE,
  IMAGE_PATH,
  SETTLE_EXPORT_PIG_COMMON,
} from '@/utils/common';
import { LoadingG } from '@/components/Loading';
import { dynamicTableSave, getSapCostCenterList, listByTableName } from '@/services/Logistics';
import type { TransferItem } from 'antd/lib/transfer';
import { differenceBy, differenceWith, filter } from 'lodash';
import type { DataType } from '@/type';
import { SettleQuery } from '@/components/SettleQuery';
import Draggable from 'react-draggable';
import type { DraggableData, DraggableEvent } from 'react-draggable';
import { SearchOutlined } from '@ant-design/icons';
import CustomIcon from '@/utils/CustomIcon';

const align = 'center';

// 格式化字典接口数据成valueEnum格式（对象格式）
function formatDictData(data: any) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
}
function formatCompanyData(data: any) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].companyId] = data[i].company;
  }
  return obj;
}
let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;

function PigTable(props: any, ref: any) {
  const { depId, depName, stateCodeList, from, settleNo } = history.location?.query;
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const [settleQueryForm] = Form.useForm();
  const draggleRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    handleSapSave,
  }));
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) handleReset();
  });

  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const currentUserRole = currentUser.roles || [];
  const isCWBCheck = getCWBCheck(currentUserRole); //是否财务部
  const isZHBCheck = getSZCheck(currentUserRole); //是否综合部
  const [stateDescList, setStateDescList] = useState([]); //节点下拉
  const [carTypeList, setCarTypeList] = useState([]); //车辆类型下拉
  const [orderTypeList, setOrderTypeList] = useState([]); //业务类型下拉
  const [carAttributeList, setCarAttributeList] = useState([]); //车辆属性类型下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); //车辆副属性类型下拉
  const [carCodeList, setCarCodeList] = useState([]); //车牌号下拉
  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState<DataType[]>([]); //表格数据
  const [totalRow, setTotalRow] = useState<DataType[]>([]); //合计行数据
  const [initTableData, setInitTableData] = useState<DataType[]>([]); //初始化获取的表格数据
  const [totalData, setTotalData] = useState(0); //表格总数
  const [companyList, setCompanyList] = useState([]); // 所属公司下拉
  const [allCarrier, setAllCarrier] = useState([]); // 运费所属公司，下拉
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [editRowkey, setEditRowkey] = useState<React.Key>(''); //移入行标记
  const [manualCalculationVisible, setManualCalculationVisible] = useState(false); //人工计算弹窗
  const [nodeModalVisible, setNodeModalVisible] = useState(false); //节点信息弹窗
  const [selectRowItem, setSelectRowItem] = useState({}); //当前点击数据Id
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); //选择表格Id
  const [selectedRows, setSelectedRows] = useState([]); //选中表格数据
  const [abnormalStatus, setAbnormalStatus] = useState(1);
  const [resetLoading, setResetLoading] = useState(false); //重算loading
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [costModalOpen, setCostModalOpen] = useState(false);
  const [curRow, setCurRow] = useState({});
  const [saved, setSaved] = useState(false);
  const [location, setLocation] = useState({ pathname: '' });
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [bounds, setBounds] = useState({ left: 0, top: 0, bottom: 0, right: 0 });
  const [unloadingFarm, setUnloadingFarm] = useState<any>([]);
  const [loadingFarm, setLoadingFarm] = useState<any>([]);

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });

  const getDisplayCol = () => {
    listByTableName({ tableName: 'settle_customer_pig' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(customerPigDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : customerPigDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(customerPigDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
    });
  };
  // 查询列表
  const queryCustomerPigList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);

    customerPigList({ ...queryParams }).then((res: any) => {
      if (res.success) {
        const sourceData = res.data || [];
        const data = sourceData.filter((val) => val.plateNumber !== '合计');

        const newData = data.map((it: any) => {
          return {
            ...it,
            oldTransportInfo: it.remark,
            newTransportInfo: '',
          };
        });
        setTableData(newData);
        setTotalRow(sourceData.slice(-1));
        setInitTableData(data);
        setTotalData(res.total);
        setLoading(false);
      }
    });
  };
  // 获取运费所属公司
  const getAllCarrier = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCarrier(res.data);
      }
    });
  };
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setCarCodeList(res.data || []);
      }
    });
  };

  // 组织查询、导出参数
  const getQueryParams = (pageProps?: any) => {
    const formParams = settleQueryForm?.getFieldsValue() || {};
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    const {
      settleTime,
      stateOperateTime,
      carrierName,
      stateDesc,
      plateNumber,
      specialSwitch,
      transportCreateTime,
      settleMonth,
      loadingTime,
      costCenter,
      loadingFarm: loadingFarmValue,
      unloadingFarm: unloadingFarmValue,
      dept,
      ...restParams
    } = formParams;
    const { pageNum, pageSize } = pageParams;
    const newPageNum = pageProps?.pageNum;
    const newPageSize = pageProps?.pageSize;
    const calcStatus = pageProps?.calcStatus;
    const newCalcStatus = calcStatus || abnormalStatus || 1;
    const queryParams = {
      ...restParams,
      plateNumberList: plateNumber,
      stateCodeList: stateDesc,
      costCenterList: costCenter && costCenter.map((val: any) => val.label),
      deptIdsStr: dept ? dept.toString() : '',

      pageNum: newPageNum || pageNum,
      pageSize: newPageSize || pageSize,
      settleTimeStart:
        Array.isArray(settleTime) && settleTime.length
          ? moment(settleTime[0]).format('YYYY-MM-DD')
          : '',
      settleTimeEnd:
        Array.isArray(settleTime) && settleTime.length
          ? moment(settleTime[1]).format('YYYY-MM-DD')
          : '',
      stateOperateTimeStart:
        Array.isArray(stateOperateTime) && stateOperateTime.length
          ? moment(stateOperateTime[0]).format('YYYY-MM-DD')
          : '',
      stateOperateTimeEnd:
        Array.isArray(stateOperateTime) && stateOperateTime.length
          ? moment(stateOperateTime[1]).format('YYYY-MM-DD')
          : '',
      loadingTimeStart:
        Array.isArray(loadingTime) && loadingTime.length
          ? moment(loadingTime[0]).format('YYYY-MM-DD')
          : '',
      loadingTimeEnd:
        Array.isArray(loadingTime) && loadingTime.length
          ? moment(loadingTime[1]).format('YYYY-MM-DD')
          : '',
      settleMonthStart:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[0]).format('YYYY-MM')
          : '',
      settleMonthEnd:
        Array.isArray(settleMonth) && settleMonth.length
          ? moment(settleMonth[1]).format('YYYY-MM')
          : '',
      transportCreateTimeStart:
        Array.isArray(transportCreateTime) && transportCreateTime.length
          ? moment(transportCreateTime[0]).format('YYYY-MM-DD')
          : '',
      transportCreateTimeEnd:
        Array.isArray(transportCreateTime) && transportCreateTime.length
          ? moment(transportCreateTime[1]).format('YYYY-MM-DD')
          : '',
      specialSwitch:
        Array.isArray(specialSwitch) && specialSwitch.length ? specialSwitch.toString() : undefined,
      calcStatus: newCalcStatus == 2 ? newCalcStatus : null,
      // costCenter: costCenter && costCenter.map((val: any) => val.label)?.toString(),
      loadingFarm: loadingFarmValue ? loadingFarm?.slice(-1)?.[0]?.label : undefined,
      unloadingFarm: unloadingFarmValue ? unloadingFarm?.slice(-1)?.[0]?.label : undefined,
    };
    for (const key in combinationParams) {
      const paramsItem = formParams[combinationParams[key]];
      queryParams[key] =
        paramsItem && Array.isArray(paramsItem) && paramsItem.length ? paramsItem.toString() : [];
    }
    return queryParams;
  };

  // 综合部、财务部、上传sap参数组织
  const getSubmitParams = (record?: DataType) => {
    const formParams = settleQueryForm?.getFieldsValue() || {};
    const {
      bizTypeCodeList,
      carChildPropertyCodeList,
      carParentPropertyCodeList,
      carTypeCodeList,
      manageCompanyCodeList,
      debitCreditInvoiceCode,
      orderNo,
      settleNo,

      settleTime,
      stateOperateTime,
      transportCreateTime,
      carrierName,
      stateDesc,
      plateNumber,
      specialSwitch,
      loadingTime,
      settleMonth,
      costCenter,
      loadingFarm: loadingFarmValue,
      unloadingFarm: unloadingFarmValue,
      ...restParams
    } = formParams;
    const newCalcStatus = abnormalStatus || 1;
    // const queryParams = {
    //   ...restParams,
    //   debitCreditInvoiceCode: debitCreditInvoiceCode || '', //借贷项发票编码
    //   orderNo: orderNo || '', //	订单编号
    //   settleNo: settleNo || '', //	结算单号
    //   bizTypeCodeList: bizTypeCodeList || [], //业务类型编码
    //   plateNumberList: plateNumber || [], //当前节点
    //   carChildPropertyCodeList: carChildPropertyCodeList || [], //车辆子属性编码
    //   carParentPropertyCodeList: carParentPropertyCodeList || [], //车辆父属性编码
    //   carTypeCodeList: carTypeCodeList || [], //	车辆类型编码
    //   carrierIdList: carrierName || [], //承运商
    //   stateCodeList: stateDesc || [], //当前节点
    //   manageCompanyCodeList: manageCompanyCodeList || [], //管理公司Id列表

    //   settleTimeStart: settleTime ? moment(settleTime[0]).format('YYYY-MM-DD') : '',
    //   settleTimeEnd: settleTime ? moment(settleTime[1]).format('YYYY-MM-DD') : '',
    //   stateOperateTimeStart: stateOperateTime
    //     ? moment(stateOperateTime[0]).format('YYYY-MM-DD')
    //     : '',
    //   stateOperateTimeEnd: stateOperateTime ? moment(stateOperateTime[1]).format('YYYY-MM-DD') : '',
    //   loadingTimeStart: loadingTime && moment(loadingTime[0]).format('YYYY-MM-DD'),
    //   loadingTimeEnd: loadingTime && moment(loadingTime[1]).format('YYYY-MM-DD'),
    //   settleMonthStart: settleMonth && moment(settleMonth[0]).format('YYYY-MM'),
    //   settleMonthEnd: settleMonth && moment(settleMonth[1]).format('YYYY-MM'),
    //   transportCreateTimeStart:
    //     transportCreateTime && moment(transportCreateTime[0]).format('YYYY-MM-DD'),
    //   transportCreateTimeEnd:
    //     transportCreateTime && moment(transportCreateTime[1]).format('YYYY-MM-DD'),
    //   specialSwitch:
    //     Array.isArray(specialSwitch) && specialSwitch.length ? specialSwitch.toString() : undefined,
    //   calcStatus: newCalcStatus == 2 ? newCalcStatus : null,
    //   costCenter: costCenter && costCenter.map((val: any) => val.label)?.toString(),
    //   loadingFarm: loadingFarmValue ? loadingFarm?.slice(-1)?.[0]?.label : undefined,
    //   unloadingFarm: unloadingFarmValue ? unloadingFarm?.slice(-1)?.[0]?.label : undefined,
    // };
    const queryParams = getQueryParams();
    for (const key in combinationParams) {
      const paramsItem = formParams[combinationParams[key]];
      queryParams[key] = paramsItem || [];
    }
    // 如果是点击当前行操作
    // 优先考虑行操作  其次是勾选数据 再次是查询参数
    const params = record?.id
      ? { settleIdList: [record.id] }
      : selectedRowKeys.length
      ? { settleIdList: selectedRowKeys }
      : queryParams;
    return params;
  };

  // 格式化运费归属下拉成ValueEnum格式
  const formatCarrier2ValueEnum = (data: any) => {
    const newObj = {};
    data.map((item: any) => {
      newObj[item.depId] = {
        text: `${item.depName}`,
      };
    });
    return newObj;
  };

  // 刷新列表
  const refreshData = () => {
    // ref?.current?.reload(); // 刷新表格数据
    setSelectedRowKeys([]);
    setSelectedRows([]);
    queryCustomerPigList();
  };

  const handleReset = () => {
    settleQueryForm?.resetFields();
    setLoadingFarm([]);
    setUnloadingFarm([]);
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };
  // 查询
  const handleSubmit = () => {
    handlePageParams({
      pageNum: 1,
      pageSize: 20,
    });
  };

  // 获取所需字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const {
      state_enum = [],
      car_attribute = [],
      car_sub_attribute = [],
      car_type = [],
      // mange_company = [],
      order_type = [],
    } = allDicts;
    setStateDescList(state_enum);
    setCarAttributeList(car_attribute);
    setCarSubAttributeList(car_sub_attribute);
    setCarTypeList(car_type);
    setOrderTypeList(order_type);
  };
  useEffect(() => {
    getDisplayCol();
    getAllCarrier();
    queryCarCodeList();
    getListByDict();
    getCompanyList();
    // setTimeout(() => {
    //   setYData(getResidueHeightByDOMRect());
    // }, 0);
    const timer = setInterval(() => {
      // 5分钟保存一次页面
      handleSapSave({ buttonType: 'saveData' });
    }, 1000 * 60 * 5);
    return () => {
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (from) {
      settleQueryForm?.setFieldsValue({
        stateDesc: stateCodeList?.split(','),
        settleNo,
        settleTime: settleNo ? [] : [moment().startOf('month'), moment()],
      });
      replaceRouteUrl();
    }
    refreshData();

    return () => {};
  }, [from, stateCodeList, settleNo]);
  useEffect(() => {
    if (location.pathname) {
      history.push({
        pathname: location.pathname,
        query: location.query,
      });
    }
  }, [location]);
  // 获取所属公司
  const getCompanyList = async () => {
    const res: any = (await getCompanyOrigin()) || {};
    const data = res.data;
    setCompanyList(data);
  };

  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCustomerPigList(data);
    });
  };
  // 确认导入文件
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  // 导出
  const handleDownLoadData = () => {
    const targetItem = customerPigDisplayColumns.filter((val: any) => targetKeys.includes(val.key));
    const new_list = differenceWith(
      SETTLE_EXPORT_PIG_COMMON,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const queryParams = getQueryParams();
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    queryParams.columnList = new_list;
    setExportLoading(true);
    let params = queryParams;
    if (selectedRowKeys && selectedRowKeys.length) {
      params = {
        settleIdList: selectedRowKeys,
        columnList: new_list,
      };
    }
    const bizTypeCodeList = queryParams.bizTypeCodeList || [];
    const orderTypeName = orderTypeList
      .filter((v) => bizTypeCodeList.some((val) => val === v.dictValue))
      .map((it) => it.dictLabel);
    const orderType = orderTypeName.length ? orderTypeName.join('、') : '猪只';

    exportData(
      '/logistics/settle/customer/pig/batchExport',
      { ...params },
      setExportLoading,
      getDownLoadName(orderType, '客户'),
      'post',
    );
  };
  // 综合部核对完成
  const handleCompositeSubmit = (record: any) => {
    setLoading(true);
    const params = getSubmitParams(record);
    customerPigCompositeSubmit({ ...params })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('综合部核对成功');
          refreshData();
        } else {
          message.error(res.msg || '综合部核对失败');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 财务核对完成
  const handleFinanceSubmit = (record: any) => {
    setLoading(true);
    const params = getSubmitParams(record);
    customerPigFinanceSubmit({ ...params })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('财务核对成功');
          refreshData();
        } else {
          message.error(res.msg || '财务核对失败');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 上传sap核对完成
  const handleSapSubmit = (record: any) => {
    // if (selectedRows.length) {
    //   const isSapUser = selectedRows.filter((it) => !it.sapPersonCode).length > 0;
    //   if (isSapUser) {
    //     message.warning('请联系管理员给数据添加责任人');
    //     return;
    //   }
    // }
    setLoading(true);

    const params = getSubmitParams(record);
    customerPigSapSubmit({ ...params })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('上传sap核对成功');
          refreshData();
        } else {
          message.error(res.msg || '上传sap核对失败');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // 再次修订
  const handlePigRollback = (record: DataType) => {
    const params = getSubmitParams(record);
    setLoading(true);
    customerPigRollback({ ...params })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('再次修订成功');
          refreshData();
        } else {
          showErrorModal(res.msg);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 展示报错提示弹窗
  const showErrorModal = (msg: string) => {
    Modal.error({
      title: '操作失败提醒',
      okText: '关闭',
      content: (
        <div>
          {msg}
          <br />
          <span>以上结算单操作失败，请确认关联结算单信息</span>
        </div>
      ),
    });
  };
  // 保存数据接口
  const handleSaveData = (data: DataType[], callback?: any) => {
    setLoading(true);
    customerPigSapSave({ settleModifyInfoList: data })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('保存数据成功');
          // callback不是布尔类型 并且存在------函数
          if (typeof callback !== 'boolean' && callback) {
            callback();
            refreshData();
            // callback是布尔类型 并且为true
          } else if (typeof callback === 'boolean' && callback) {
            refreshData();
          }
        } else {
          const data = res.data || [];
          Modal.error({
            title: '异常提示',
            content: data.length ? data[0].calcStatus : '保存数据失败',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 保存数据接口-不重算
  const handleSaveNoSettleData = (data: DataType[], callback?: any) => {
    setLoading(true);
    return customerPigSapSaveNoSettle({ settleModifyInfoList: data })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('保存数据成功');
          // callback不是布尔类型 并且存在------函数
          if (typeof callback !== 'boolean' && callback) {
            callback();
            refreshData();
            // callback是布尔类型 并且为true
          } else if (typeof callback === 'boolean' && callback) {
            refreshData();
          }
        } else {
          const data = res.data || [];
          Modal.error({
            title: '异常提示',
            content: data.length ? data[0].calcStatus : '保存数据失败',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 保存数据完成
  const handleSapSave = (record: any) => {
    // 数据是否被修改过
    let isEdited = false;
    const { buttonType, oldTransportInfo, remark, newTransportInfo, ...restRecord } = record;
    // 提交参数
    let dataParams: DataType[] = [];
    // 保存操作当前行
    if (record && record.id) {
      // 找出当前行数据的初始数据
      const currentRowInitData = initTableData.find((it) => it.id === record.id);
      // 当前行 是否修改过
      isEdited = JSON.stringify(restRecord) !== JSON.stringify(currentRowInitData);
      if (isEdited) {
        dataParams = [
          {
            ...restRecord,
            remark: `${oldTransportInfo || ''}${oldTransportInfo ? '|' : ''}${
              newTransportInfo || ''
            }`,
          },
        ];
      }
    } else if (selectedRows && selectedRows.length) {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(selectedRows) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = selectedRows
          .filter((it) => it.isEdit)
          .map((item: any) => {
            return {
              ...item,
              remark: `${item.oldTransportInfo || ''}${item.oldTransportInfo ? '|' : ''}${
                item.newTransportInfo || ''
              }`,
            };
          });
        dataParams = isEditData;
      }
    } else {
      // 整体数据是否被修改过
      isEdited = JSON.stringify(tableData) !== JSON.stringify(initTableData);
      // 找出修改过的数据
      if (isEdited) {
        const isEditData = tableData
          .filter((it) => it.isEdit)
          .map((item: any) => {
            return {
              ...item,
              remark: `${item.oldTransportInfo || ''}${item.oldTransportInfo ? '|' : ''}${
                item.newTransportInfo || ''
              }`,
            };
          });
        dataParams = isEditData;
      }
    }

    // 点击【保存数据】按钮或【自动保存】 并且有改动数据
    if (buttonType === 'saveData') {
      // 离开页面时保存 不刷新数据
      const isRefresh = record?.isRefresh || true;
      if (dataParams.length) {
        handleSaveData(dataParams, isRefresh);
        return;
      }
      return;
    }
    // 点击【保存数据】按钮-不重算
    if (buttonType === 'saveNoSettle') {
      if (dataParams.length) {
        handleSaveNoSettleData(dataParams, true);
        return;
      }
      return;
    }
    // 综合部核对
    if (buttonType === 'composite') {
      if (dataParams.length) {
        // 有改动数据---先保存 再操作
        // handleSaveData(dataParams, () => {
          handleCompositeSubmit(restRecord);
        // });
      } else {
        handleCompositeSubmit(restRecord);
      }
      return;
    }
    if (buttonType === 'finance') {
      if (dataParams.length) {
        // handleSaveData(dataParams, () => {
          handleFinanceSubmit(restRecord);
        // });
      } else {
        handleFinanceSubmit(restRecord);
      }
      return;
    }
    if (buttonType === 'sap') {
      if (dataParams.length) {
        // handleSaveData(dataParams, () => {
          handleSapSubmit(restRecord);
        // });
      } else {
        handleSapSubmit(restRecord);
      }
      return;
    }
    // 再次修订
    if (buttonType === 'rollback') {
      if (dataParams.length) {
        handleSaveData(dataParams, () => {
          handlePigRollback(restRecord);
        });
      } else {
        handlePigRollback(restRecord);
      }
      return;
    }
    // 重新结算
    if (buttonType === 'resettlement') {
      if (dataParams.length) {
        handleSaveData(dataParams, () => {
          handleResetSettlement(restRecord);
        });
      } else {
        handleResetSettlement(restRecord);
      }
      return;
    }
    return;
  };
  // 点击运输单号 跳转运输单详情页
  const goToTransportOrderDetail = (orderNo: string) => {
    openNewRoute(`/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`);
    // history.push(`/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`);
  };
  // 人工计算
  const handlesetManualCalculation = (record: DataType) => {
    setSelectRowItem(record);
    setManualCalculationVisible(true);
  };
  // 手动修改保存
  const handleManuallyModify = async (values: any) => {
    const { mileageFee, total, emptyFee, rentalFee, shuntingFee, ventingFee } = values;
    try {
      await customerPigSapSave({
        settleModifyInfoList: [
          { ...selectRowItem, emptyFee, rentalFee, shuntingFee, ventingFee },
        ] as any,
      });
      const params = {
        emptyFee,
        rentalFee,
        shuntingFee,
        ventingFee,
        mileageFee,
        total,
        id: selectRowItem.id,
      };
      customerPigManuallyModify({ ...params }).then((res: any) => {
        if (res.code === 200) {
          message.success('保存成功');
          refreshData();
          setSelectRowItem({});
          setManualCalculationVisible(false);
        } else {
          message.error(res.msg || '保存失败');
        }
      });
    } catch (error) {
      message.error('保存失败');
    }
  };
  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: DataType | undefined = initTableData.find((it) => it.id === id);
    const nameList = ['freightAttributionId', 'settleMonth', 'costCenterCode'];
    const new_tableData = tableData.map((item: DataType) => {
      // 修改账期、运费归属
      if (nameList.includes(name)) {
        // 多选时 全部修改
        if (
          (selectedRowKeys.length &&
            selectedRowKeys.includes(id) &&
            selectedRowKeys.includes(item.id)) ||
          item.id === id
        ) {
          if (name === 'freightAttributionId') {
            // 修改运费归属 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              freightAttributionName: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'costCenterCode') {
            const { costCenter, costCenterCode, profitCenter, profitCenterCode } = val || {};
            return {
              ...item,
              costCenter,
              costCenterCode,
              profitCenter,
              profitCenterCode,
              isEdit: currentRowInit && currentRowInit[name] !== val.costCenterCode,
            };
          }
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      } else {
        if (item.id === id) {
          if (name === 'freightAttributionId') {
            // 修改运费归属 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              freightAttributionName: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'costCenterCode') {
            const { costCenter, costCenterCode, profitCenter, profitCenterCode } = val || {};
            return {
              ...item,
              costCenter,
              costCenterCode,
              profitCenter,
              profitCenterCode,
              isEdit: currentRowInit && currentRowInit[name] !== val.costCenterCode,
            };
          }
          return {
            ...item,
            [name]: val,
            isEdit: currentRowInit && currentRowInit[name] !== val ? true : false,
          };
        }
        return {
          ...item,
        };
      }
    });
    if (selectedRowKeys.length) {
      const filteredObjs = new_tableData.filter((obj) => selectedRowKeys.includes(obj.id));
      setSelectedRows(filteredObjs);
    }
    setTableData(new_tableData);
  };
  // 鼠标离开行
  const handleSaveRow = (record: DataType) => {
    setEditRowkey('');
    // 取出当前修改的数据 提交给后台接口
    const currentRow: DataType | undefined = tableData.find((it) => it.id === record.id);

    const new_currentRow = {
      ...currentRow,
    };

    const inputArr = [
      'totalMileage',
      'navigationMileage',
      'heavyVehicleMileage',
      'settlementMileage',
      'carWashingFee',
      'cateringFee',
      'hotelExpense',
      'ureaFee',
      'tollInAdvance',
      'fuelInAdvance',
      'heavyVehicleToll',
      'idleExpenses',
      'otherExpenses',
      'shuntingFee',
      'ventingFee',
      'emptyFee',
      'rentalFee',
      'lossPenalty',
    ];
    for (const key of inputArr) {
      new_currentRow[key] = Number(currentRow && currentRow[key] ? currentRow[key].toFixed(2) : 0);
    }
    // 计算 且数据入库
    handleSapSave({ ...new_currentRow, buttonType: 'saveData' });
  };
  // 鼠标离开事件
  const handleMouseLeave = (record: DataType) => {
    const new_currentRow = {
      ...record,
    };
    const inputArr = [
      'totalMileage',
      'navigationMileage',
      'heavyVehicleMileage',
      'settlementMileage',
      'carWashingFee',
      'cateringFee',
      'hotelExpense',
      'ureaFee',
      'tollInAdvance',
      'fuelInAdvance',
      'heavyVehicleToll',
      'idleExpenses',
      'otherExpenses',
      'shuntingFee',
      'ventingFee',
      'emptyFee',
      'rentalFee',
      'lossPenalty',
    ];
    for (const key of inputArr) {
      new_currentRow[key] = Number(record && record[key] ? Number(record[key]).toFixed(2) : 0);
    }
    const new_tableData = tableData.map((item: DataType) => {
      if (item.id === record.id) {
        return {
          ...new_currentRow,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(new_tableData);
  };

  // 查看当前节点信息
  const handlePreviewNode = (record: DataType) => {
    setSelectRowItem(record);
    setNodeModalVisible(true);
  };

  // 重新结算
  const handleResetSettlement = (record: any) => {
    setResetLoading(true);
    const params = getSubmitParams(record);
    customerPigResetSettlement({ ...params })
      .then((res: any) => {
        if (res.code == 200) {
          message.success('重新结算成功');
          refreshData();
        } else {
          showErrorModal(res.msg);
        }
      })
      .finally(() => {
        setResetLoading(false);
      });
  };
  // 列表勾选相关
  const onSelectChange = (newSelectedRowKeys: React.Key[], selectedRows: []) => {
    setSelectedRowKeys(newSelectedRowKeys);
    setSelectedRows(selectedRows);
  };
  const rowSelection = {
    fixed: true,
    selectedRowKeys,
    onChange: onSelectChange,
  };
  const fetch = (keyword: string, carrierId: any, callback: any) => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
    currentValue = keyword;
    const fake = () => {
      getSapCostCenterList({
        carrierId: carrierId,
        likeKey: keyword,
      })
        .then((res: any) => {
          if (res.code == 200) {
            if (currentValue === keyword) {
              const newData = res.data?.map((val: any) => {
                return {
                  ...val,
                  labelInValue: val.costCenter + ' ' + val.costCenterCode,
                };
              });
              callback(newData || []);
            }
          } else {
            message.error(res.msg);
            callback([]);
          }
        })
        .finally(() => {
          setFetching(false);
        });
    };
    timeout = setTimeout(fake, 500);
  };

  const onSearch = (row: any) => {
    setCostModalOpen(true);
    setCurRow(row);
    inputRef.current?.blur();
    setTimeout(() => {
      selectRef.current?.focus();
    }, 0);
  };
  const handleSearch = (query: string, row: any) => {
    if (query) {
      setFetching(true);
      fetch(query, row.carrierId, (dataList: any) => {
        setOptions(dataList);
        // row.options = dataList;
        setFetching(false);
      });
    } else {
      setOptions([]);
    }
  };
  const columns = [
    {
      title: '账期',
      dataIndex: 'settleMonth',
      key: 'settleMonth',
      align: align,
      width: 110,
      ellipsis: true,
      fixed: 'left',
      valueType: 'dateRange',
      fieldProps: {
        picker: 'month',
        format: 'YYYY-MM',
        ranges: { ...DATE_RANGE },
      },
      order: 16,
      hideInTable: hideColumns(displayColumns, 'settleMonth'),
      sorter: (a: any, b: any) =>
        new Date(a.settleMonth || null).getTime() - new Date(b.settleMonth || null).getTime(),
      render: (text: string, record: any) => {
        const { stateCode } = record;
        const isZHB = [1, 2].includes(stateCode) && isZHBCheck;
        const isCWB = [3, 4, 5, 6].includes(stateCode) && isCWBCheck;
        if (record.id === editRowkey && (isZHB || isCWB)) {
          return (
            // <InputNumber
            //   style={{ width: '100%' }}
            //   value={text}
            //   controls={false}
            //   precision={2}
            //   onInput={(value) => {
            //     handleInputChange(value, 'navigationMileage', record.id);
            //   }}
            // />
            <DatePicker
              picker="month"
              allowClear={false}
              value={getMomentDate(record.settleMonth)}
              style={{ width: '100%' }}
              onChange={(date: any, dateString: string) => {
                handleInputChange(dateString, 'settleMonth', record.id);
              }}
            />
          );
        }
        return <span>{record.settleMonth ? moment(record.settleMonth).format('YY-MM') : ''}</span>;
      },
    },
    {
      title: '归属大区',
      dataIndex: 'deptName',
      key: 'deptName',
      search: true,
      width: 150,
      hideInTable: hideColumns(displayColumns, 'deptName'),
    },
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '成本中心',
      dataIndex: 'costCenter',
      key: 'costCenter',
      width: 300,
      align: align,
      ellipsis: true,
      // fixed: 'left',
      hideInTable: hideColumns(displayColumns, 'costCenter'),
      sorter: (a: any, b: any) => compareFunc(a.costCenter, b.costCenter),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <Input
              placeholder="支持模糊查询选择"
              readOnly
              ref={inputRef}
              onFocus={() => onSearch(record)}
              value={
                record.costCenterCode ? record.costCenter + ' ' + record.costCenterCode : undefined
              }
            />
          );
        }
        return (
          <span>
            {record.costCenterCode
              ? (record.costCenter ?? '') + ' ' + (record.costCenterCode ?? '')
              : text}
          </span>
        );
      },
    },
    {
      title: '结算单号',
      dataIndex: 'settleNo',
      key: 'settleNo',
      width: 150,
      align: align,
      hideInTable: hideColumns(displayColumns, 'settleNo'),
      render: (text: string, record: DataType) => {
        const { carChildPropertyCode, calcStatus } = record;
        if (calcStatus !== '正常') {
          // (calcStatus：'正常', '异常:原因')
          return (
            <Tooltip placement="top" title={calcStatus}>
              <span style={{ color: 'red' }}>{text}</span>
            </Tooltip>
          );
        }
        //包月车是蓝色字体
        return (
          <span
            style={{
              color: carChildPropertyCode === 2 ? '#1890ff' : '',
            }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '借贷项发票编码',
      dataIndex: 'debitCreditInvoiceCode',
      key: 'debitCreditInvoiceCode',
      align: align,
      width: 150,
      ellipsis: true,
      search: false,
      hideInTable: hideColumns(displayColumns, 'debitCreditInvoiceCode'),
    },
    {
      title: '运输单号',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      align: align,
      width: 150,
      search: false,
      hideInTable: hideColumns(displayColumns, 'transportOrderNo'),
      render: (text: string, record: any) => {
        const {
          transportOrderTime,
          startPoint,
          loadingPoint,
          carrierName,
          plateNumber,
          driverName,
          unloadingPoint,
          endPoint,
          manageCompanyDesc,
          carCarrierName, // 车辆的承运商名称
          carManageCompanyDesc, // 车辆管理公司名称
        } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>运输单时间：{transportOrderTime}</div>
                <div>承运商-所属公司：{carrierName}</div>
                <div>承运商-管理公司：{manageCompanyDesc}</div>
                <div>
                  司机：{driverName} 车牌：{plateNumber}
                </div>
                <div>起点：{startPoint}</div>
                <div>装货点：{loadingPoint}</div>
                <div>卸货点：{unloadingPoint}</div>
                <div>终点：{endPoint}</div>
              </div>
            }
          >
            <span
              className={styles1.operateText}
              onClick={() => {
                goToTransportOrderDetail(text);
              }}
            >
              {text}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      align: align,
      ellipsis: true,
      fixed: 'left',
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        maxTagCount: 1,

        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      valueEnum: carCodeList,
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
      sorter: (a: any, b: any) => compareFunc(a.plateNumber, b.plateNumber),
    },
    {
      title: '运费归属',
      dataIndex: 'freightAttributionIdList',
      key: 'freightAttributionIdList',
      width: 150,
      ellipsis: true,
      align: align,
      valueType: 'select',
      valueEnum: formatCarrier2ValueEnum(allCarrier),
      initialValue: depId ? [depId] : [],
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
        showSearch: true,
        optionFilterProp: 'children',
        filterOption: (input: any, option: any) => (option?.label ?? '').includes(input),
      },
      hideInTable: hideColumns(displayColumns, 'freightAttributionIdList'),
      sorter: (a: any, b: any) => compareFunc(a.freightAttributionName, b.freightAttributionName),
      render: (text: string, record: any) => {
        // 综合部和财务部能修改
        const isZHBChange = isZHBCheck && record.id === editRowkey; //综合部
        const isCWBChange = isCWBCheck && record.id === editRowkey; //综合部
        if (isZHBChange || isCWBChange) {
          return (
            <Select
              showSearch
              style={{ width: '100%' }}
              options={allCarrier}
              value={record.freightAttributionId}
              labelInValue={true}
              fieldNames={{ label: 'depName', value: 'depId' }}
              filterOption={(input, option) => {
                return option?.depName.toLowerCase().includes(input.toLowerCase());
              }}
              onChange={(value) => {
                handleInputChange(value, 'freightAttributionId', record.id);
              }}
            />
          );
        }
        return <span>{record.freightAttributionName}</span>;
      },
    },
    {
      title: '装货时间',
      dataIndex: 'loadingTime',
      key: 'loadingTime',
      width: 100,
      ellipsis: false,
      align: align,
      hideInTable: true,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
    },
    {
      title: '货物数据',
      align: align,
      search: false,
      ellipsis: true,
      hideInTable: hideParentColumns(displayColumns, '货物数据'),
      children: [
        {
          title: '货物类型 (头数/均重KG)',
          dataIndex: 'goodsInfoJson',
          key: 'goodsInfoJson',
          width: 180,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'goodsInfoJson'),
          render: (text: string, record: DataType) => {
            // 考虑多个货物情况 （换行展示）
            const { deathQuantity, deathRemark, lackQuantity, goodsInfoJson } = record;
            const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];
            return (
              <>
                {goodsList.map((item: any, index: number) => {
                  return (
                    <Tooltip
                      placement="top"
                      key={index}
                      title={
                        <div>
                          <span>死亡数：【{deathQuantity}头】</span>
                          <span>缺少数：【{lackQuantity}头】</span>
                          <div>备注说明:{deathRemark}</div>
                        </div>
                      }
                    >
                      <span>
                        {item.goodsName}({parseInt(item.goodsQuantity)}/
                        {item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                      </span>
                    </Tooltip>
                  );
                })}
              </>
            );
          },
        },
      ],
    },
    {
      title: '里程数据（单位：公里-KM）',
      align: align,
      search: false,
      hideInTable: hideParentColumns(displayColumns, '里程数据（单位：公里-KM）'),
      children: [
        {
          title: '全程里程',
          dataIndex: 'totalMileage',
          key: 'totalMileage',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'totalMileage'),
          sorter: (a: any, b: any) => a.totalMileage - b.totalMileage,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'totalMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '全程导航里程',
          dataIndex: 'navigationMileage',
          key: 'navigationMileage',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'navigationMileage'),
          sorter: (a: any, b: any) => a.navigationMileage - b.navigationMileage,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'navigationMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车里程',
          dataIndex: 'heavyVehicleMileage',
          key: 'heavyVehicleMileage',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'heavyVehicleMileage'),
          sorter: (a: any, b: any) => a.heavyVehicleMileage - b.heavyVehicleMileage,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'heavyVehicleMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车导航里程',
          dataIndex: 'loadedVehicleNavigationMileage',
          key: 'loadedVehicleNavigationMileage',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'loadedVehicleNavigationMileage'),
          sorter: (a: any, b: any) =>
            a.loadedVehicleNavigationMileage - b.loadedVehicleNavigationMileage,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'loadedVehicleNavigationMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '结算里程',
          dataIndex: 'settlementMileage',
          key: 'settlementMileage',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'settlementMileage'),
          sorter: (a: any, b: any) => a.settlementMileage - b.settlementMileage,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'settlementMileage', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
      ],
    },
    {
      title: '结算数据(单位：元)',
      align: align,
      search: false,
      hideInTable: hideParentColumns(displayColumns, '结算数据(单位：元)'),
      children: [
        {
          title: '洗消费',
          dataIndex: 'carWashingFee',
          key: 'carWashingFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'carWashingFee'),
          sorter: (a: any, b: any) => a.carWashingFee - b.carWashingFee,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'carWashingFee', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '餐补费',
          dataIndex: 'cateringFee',
          key: 'cateringFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'cateringFee'),
          sorter: (a: any, b: any) => a.cateringFee - b.cateringFee,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'cateringFee', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '住宿费',
          dataIndex: 'hotelExpense',
          key: 'hotelExpense',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'hotelExpense'),
          sorter: (a: any, b: any) => a.hotelExpense - b.hotelExpense,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'hotelExpense', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '尿素费',
          dataIndex: 'ureaFee',
          key: 'ureaFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'ureaFee'),
          sorter: (a: any, b: any) => a.ureaFee - b.ureaFee,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  controls={false}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'ureaFee', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },

        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 120,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'tollInAdvance'),
          sorter: (a: any, b: any) => a.tollInAdvance - b.tollInAdvance,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'tollInAdvance', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'fuelInAdvance'),
          sorter: (a: any, b: any) => a.fuelInAdvance - b.fuelInAdvance,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'fuelInAdvance', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车过桥过路费',
          dataIndex: 'heavyVehicleToll',
          key: 'heavyVehicleToll',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'heavyVehicleToll'),
          sorter: (a: any, b: any) => a.heavyVehicleToll - b.heavyVehicleToll,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  controls={false}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'heavyVehicleToll', record.id);
                  }}
                />
              );
            }
            return <span>{text || 0}</span>;
          },
        },
        {
          title: '闲置(隔离)费用',
          dataIndex: 'idleExpenses',
          key: 'idleExpenses',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'idleExpenses'),
          sorter: (a: any, b: any) => a.idleExpenses - b.idleExpenses,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  controls={false}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'idleExpenses', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'otherExpenses'),
          sorter: (a: any, b: any) => a.otherExpenses - b.otherExpenses,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  style={{ width: '100%' }}
                  controls={false}
                  value={text}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'otherExpenses', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
        {
          title: '调车费',
          dataIndex: 'shuntingFee',
          key: 'shuntingFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'shuntingFee'),
          sorter: (a: any, b: any) => a.shuntingFee - b.shuntingFee,
          // render: (text: string, record: any) => {
          //   if (record.id === editRowkey) {
          //     return (
          //       <InputNumber
          //         style={{ width: '100%' }}
          //         controls={false}
          //         value={text}
          //         precision={2}
          //         onChange={(value) => {
          //           handleInputChange(value, 'shuntingFee', record.id);
          //         }}
          //       />
          //     );
          //   }
          //   return <span>{text}</span>;
          // },
        },
        {
          title: '放空费',
          dataIndex: 'ventingFee',
          key: 'ventingFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'ventingFee'),
          sorter: (a: any, b: any) => a.ventingFee - b.ventingFee,
          // render: (text: string, record: any) => {
          //   if (record.id === editRowkey) {
          //     return (
          //       <InputNumber
          //         style={{ width: '100%' }}
          //         controls={false}
          //         value={text}
          //         precision={2}
          //         onChange={(value) => {
          //           handleInputChange(value, 'ventingFee', record.id);
          //         }}
          //       />
          //     );
          //   }
          //   return <span>{text}</span>;
          // },
        },
        {
          title: '空车费',
          dataIndex: 'emptyFee',
          key: 'emptyFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'emptyFee'),
          sorter: (a: any, b: any) => a.emptyFee - b.emptyFee,
          // render: (text: string, record: any) => {
          //   if (record.id === editRowkey) {
          //     return (
          //       <InputNumber
          //         style={{ width: '100%' }}
          //         controls={false}
          //         value={text}
          //         precision={2}
          //         onChange={(value) => {
          //           handleInputChange(value, 'emptyFee', record.id);
          //         }}
          //       />
          //     );
          //   }
          //   return <span>{text}</span>;
          // },
        },
        {
          title: '租赁费(包月)',
          dataIndex: 'rentalFee',
          key: 'rentalFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'rentalFee'),
          sorter: (a: any, b: any) => a.rentalFee - b.rentalFee,
          // render: (text: string, record: any) => {
          //   if (record.id === editRowkey) {
          //     return (
          //       <InputNumber
          //         style={{ width: '100%' }}
          //         controls={false}
          //         value={text}
          //         precision={2}
          //         onChange={(value) => {
          //           handleInputChange(value, 'rentalFee', record.id);
          //         }}
          //       />
          //     );
          //   }
          //   return <span>{text}</span>;
          // },
        },
        {
          title: '里程运费',
          dataIndex: 'mileageFee',
          key: 'mileageFee',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'mileageFee'),
          sorter: (a: any, b: any) => a.mileageFee - b.mileageFee,
        },
        {
          title: '运费单价',
          dataIndex: 'feePrice',
          key: 'feePrice',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'feePrice'),
          sorter: (a: any, b: any) => a.feePrice - b.feePrice,
        },
        {
          title: '罚款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'lossPenalty'),
          sorter: (a: any, b: any) => a.lossPenalty - b.lossPenalty,
          render: (text: string, record: any) => {
            if (record.id === editRowkey) {
              return (
                <InputNumber
                  value={text}
                  style={{ width: '100%' }}
                  controls={false}
                  precision={2}
                  onChange={(value) => {
                    handleInputChange(value, 'lossPenalty', record.id);
                  }}
                />
              );
            }
            return <span>{text}</span>;
          },
        },
      ],
    },
    {
      title: '预结算金额',
      dataIndex: 'specialAmount',
      key: 'specialAmount',
      width: 100,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'specialAmount'),
    },
    {
      title: '结算金额',
      dataIndex: 'total',
      key: 'total',
      width: 100,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'total'),
      sorter: (a: any, b: any) => a.total - b.total,
      render: (text: number, record: DataType) => {
        const { calcProcess } = record;
        const specialAmount = record.specialAmount ? Number(record.specialAmount) : 0;
        const total = record.total ? Number(record.total) : 0;
        return (
          <Tooltip placement="top" title={calcProcess}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span
                style={{
                  color:
                    specialAmount == total ? '#000' : total > specialAmount ? '#FF0000' : '#32B515',
                }}
              >
                {text}
              </span>
              {specialAmount == total || !total ? (
                ''
              ) : total > specialAmount ? (
                <img src={`${IMAGE_PATH}/arrow-up.png`} style={{ width: 12 }} />
              ) : (
                <img src={`${IMAGE_PATH}/arrow-down.png`} style={{ width: 12 }} />
              )}
            </div>
          </Tooltip>
        );
      },
    },
    // {
    //   title: '预结算金额',
    //   dataIndex: 'total',
    //   key: 'total',
    //   width: 100,
    //   align: align,
    //   search: false,
    //   hideInTable: hideColumns(displayColumns, 'total'),
    //   sorter: (a: any, b: any) => a.total - b.total,
    //   render: (text: number, record: DataType) => {
    //     const { calcProcess } = record;
    //     return (
    //       <Tooltip placement="top" title={calcProcess}>
    //         <span
    //           onMouseLeave={(e) => {
    //             e.preventDefault();
    //             e.stopPropagation();
    //           }}
    //         >
    //           {text}
    //         </span>
    //       </Tooltip>
    //     );
    //   },
    // },
    // {
    //   title: '结算金额',
    //   dataIndex: 'specialAmount',
    //   key: 'specialAmount',
    //   width: 100,
    //   align: align,
    //   search: false,
    //   hideInTable: hideColumns(displayColumns, 'specialAmount'),
    //   render: (text: number, record: DataType) => {
    //     const specialAmount = record.specialAmount ? Number(record.specialAmount) : 0;
    //     const total = record.total ? Number(record.total) : 0;
    //     return (
    //       <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    //         <span
    //           style={{
    //             color:
    //               specialAmount == total ? '#000' : specialAmount > total ? '#FF0000' : '#32B515',
    //           }}
    //         >
    //           {text}
    //         </span>
    //         {specialAmount == total || !specialAmount ? (
    //           ''
    //         ) : specialAmount > total ? (
    //           <img src={`${IMAGE_PATH}/arrow-up.png`} style={{ width: 12 }} />
    //         ) : (
    //           <img src={`${IMAGE_PATH}/arrow-down.png`} style={{ width: 12 }} />
    //         )}
    //       </div>
    //     );
    //   },
    // },
    {
      title: '备注',
      dataIndex: 'remark',
      key: 'remark',
      width: 140,
      align: align,
      search: false,
      ellipsis: true,
      hideInTable: hideColumns(displayColumns, 'remark'),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <Tooltip placement="top" title={record.oldTransportInfo}>
              <Input
                value={record.newTransportInfo}
                style={{ width: '100%' }}
                onChange={(e) => {
                  handleInputChange(e.target.value, 'newTransportInfo', record.id);
                }}
              />
            </Tooltip>
          );
        }
        return (
          <Tooltip placement="top" title={record.oldTransportInfo}>
            <span>
              {record.oldTransportInfo}
              {record.newTransportInfo && record.oldTransportInfo ? '|' : ''}
              {record.newTransportInfo}
            </span>
          </Tooltip>
        );
      },
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 110,
      ellipsis: false,
      align: align,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      // 默认当月1号到今天
      initialValue: [moment().startOf('month').format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
      hideInTable: hideColumns(displayColumns, 'settleTime'),
      sorter: (a: any, b: any) =>
        new Date(a.settleTime || null).getTime() - new Date(b.settleTime || null).getTime(),
      render: (text: string, record: any) => {
        const date = record.createTime
          ? moment(record.createTime).format(DEFAULT_FORMAT)?.split(' ')
          : '';
        return (
          <>
            <span>{date?.[0] || ''}</span>
            <br />
            <span>{date?.[1] || ''}</span>
          </>
        );
      },
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      ellipsis: true,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      formItemProps: { label: '选择节点' },
      valueEnum: formatDictData(stateDescList),
      hideInTable: hideColumns(displayColumns, 'stateDesc'),
      sorter: (a: any, b: any) => compareFunc(a.stateDesc, b.stateDesc),
      renderText: (text: string, record: DataType) => {
        return (
          <span
            className={styles1.operateText}
            onMouseLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onClick={() => {
              handlePreviewNode(record);
            }}
          >
            {text}
          </span>
        );
      },
    },
    {
      title: '节点操作时间',
      dataIndex: 'stateOperateTime',
      key: 'stateOperateTime',
      width: 100,
      align: align,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆类型',
      dataIndex: 'carTypeCodeList',
      key: 'carTypeCodeList',
      width: 100,
      align: align,
      search: false,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatDictData(carTypeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆属性',
      dataIndex: 'carParentPropertyCodeList',
      key: 'carParentPropertyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatDictData(carAttributeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '车辆用途',
      dataIndex: 'carChildPropertyCodeList',
      key: 'carChildPropertyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '业务类型',
      dataIndex: 'bizTypeCodeList',
      key: 'bizTypeCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatDictData(orderTypeList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '管理公司',
      dataIndex: 'manageCompanyCodeList',
      key: 'manageCompanyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
        maxTagCount: 1,
      },
      valueEnum: formatCompanyData(companyList),
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '运输单时间',
      dataIndex: 'transportCreateTime',
      key: 'transportCreateTime',
      width: 100,
      align: align,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '标记',
      dataIndex: 'specialSwitch',
      key: 'specialSwitch',
      width: 100,
      align: align,
      valueType: 'checkbox',
      valueEnum: {
        2: {
          text: '开物-邦尼',
        },
      },
      hideInTable: true, //不出现在表格列中
    },
    {
      title: '责任人',
      dataIndex: 'sapPerson',
      key: 'sapPerson',
      width: 100,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'sapPerson'),
      render: (text: any, record: any) => {
        const { sapPerson, sapPersonCode } = record;
        if (sapPerson) {
          return (
            <>
              {sapPerson}({sapPersonCode})
            </>
          );
        }
        return '';
      },
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: 120,
      align: align,
      search: false,
      fixed: 'right',
      hideInTable: hideColumns(displayColumns, 'action'),
      render: (text: string, record: any) => {
        const { stateCode } = record;
        return (
          <div>
            <Space>
              {/* {editRowkey === record.id && (isZHBCheck || isCWBCheck) ? (
                <div
                  style={{ color: 'red', cursor: 'pointer' }}
                  onMouseLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => {
                    handleSaveRow(record);
                  }}
                >
                  保存
                </div>
              ) : (
                ''
              )} */}
              {/* 综合部物流专员 */}
              {[1, 2].includes(stateCode) && isZHBCheck ? (
                <Popconfirm
                  title="确定保存数据并核对吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'composite' });
                    // handleCompositeSubmit(record);
                  }}
                  okButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  cancelButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <span style={{ color: '#1890ff', cursor: 'pointer' }}>核对完成</span>
                </Popconfirm>
              ) : (
                ''
              )}
              {/*  财务部会计*/}
              {[3, 4].includes(stateCode) && isCWBCheck ? (
                <Popconfirm
                  title="确定保存数据并核对吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'finance' });

                    // handleFinanceSubmit(record);
                  }}
                  okButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  cancelButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <span style={{ color: '#1890ff', cursor: 'pointer' }}>财务复核</span>
                </Popconfirm>
              ) : (
                ''
              )}
              {[5, 6].includes(stateCode) && isCWBCheck ? (
                <Popconfirm
                  title="确定保存数据并上传SAP吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'sap' });

                    // handleSapSubmit(record);
                  }}
                  okButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  cancelButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <span style={{ color: '#1890ff', cursor: 'pointer' }}>上传SAP</span>
                </Popconfirm>
              ) : (
                ''
              )}
              {stateCode == 7 && isCWBCheck ? (
                <Popconfirm
                  title="确定保存数据并再次修订吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'rollback' });

                    // handlePigRollback(record);
                  }}
                  okButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  cancelButtonProps={{
                    onMouseLeave: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    },
                  }}
                  okText="确定"
                  cancelText="取消"
                >
                  <span style={{ color: '#ccc', cursor: 'pointer' }}>再次修订</span>
                </Popconfirm>
              ) : (
                ''
              )}
            </Space>
            <Space>
              {isZHBCheck || isCWBCheck ? (
                <div
                  style={{ color: '#1890ff', cursor: 'pointer' }}
                  onMouseLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={() => {
                    handlesetManualCalculation(record);
                  }}
                >
                  人工计算
                </div>
              ) : (
                ''
              )}
              {([1, 2].includes(stateCode) && isZHBCheck) ||
              ([3, 4, 5, 6].includes(stateCode) && isCWBCheck) ? (
                <div style={{ color: '#1890ff', cursor: 'pointer' }}>
                  <Popconfirm
                    placement="topRight"
                    title="是否确认删除结算单及相关联的其他结算单？"
                    okText="确认"
                    cancelText="取消"
                    onConfirm={() => handleResetSettlement(record)}
                  >
                    重算
                  </Popconfirm>
                </div>
              ) : (
                ''
              )}
            </Space>
          </div>
        );
      },
    },
  ];
  const totalRows = ({
    plateNumber,
    totalPigNum,
    totalMileage,
    navigationMileage,
    heavyVehicleMileage,
    loadedVehicleNavigationMileage,
    settlementMileage,
    carWashingFee,
    cateringFee,
    hotelExpense,
    ureaFee,
    tollInAdvance,
    fuelInAdvance,
    heavyVehicleToll,
    idleExpenses,
    otherExpenses,
    shuntingFee,
    ventingFee,
    emptyFee,
    rentalFee,
    mileageFee,
    lossPenalty,
    total,
    specialAmount,
  }: any) => {
    const totalRenderList = [
      { value: plateNumber },
      { value: '-', hideInTable: hideColumns(displayColumns, 'settleMonth') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'deptName') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'costCenter') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'settleNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'debitCreditInvoiceCode') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'transportOrderNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'freightAttributionIdList') },
      { value: `${totalPigNum}头`, hideInTable: hideColumns(displayColumns, 'goodsInfoJson') },
      { value: totalMileage, hideInTable: hideColumns(displayColumns, 'totalMileage') },
      { value: navigationMileage, hideInTable: hideColumns(displayColumns, 'navigationMileage') },
      {
        value: heavyVehicleMileage,
        hideInTable: hideColumns(displayColumns, 'heavyVehicleMileage'),
      },
      {
        value: loadedVehicleNavigationMileage,
        hideInTable: hideColumns(displayColumns, 'loadedVehicleNavigationMileage'),
      },
      { value: settlementMileage, hideInTable: hideColumns(displayColumns, 'settlementMileage') },
      { value: carWashingFee, hideInTable: hideColumns(displayColumns, 'carWashingFee') },
      { value: cateringFee, hideInTable: hideColumns(displayColumns, 'cateringFee') },
      { value: hotelExpense, hideInTable: hideColumns(displayColumns, 'hotelExpense') },
      { value: ureaFee, hideInTable: hideColumns(displayColumns, 'ureaFee') },
      { value: tollInAdvance, hideInTable: hideColumns(displayColumns, 'tollInAdvance') },
      { value: fuelInAdvance, hideInTable: hideColumns(displayColumns, 'fuelInAdvance') },
      { value: heavyVehicleToll, hideInTable: hideColumns(displayColumns, 'heavyVehicleToll') },
      { value: idleExpenses, hideInTable: hideColumns(displayColumns, 'idleExpenses') },
      { value: otherExpenses, hideInTable: hideColumns(displayColumns, 'otherExpenses') },
      { value: shuntingFee, hideInTable: hideColumns(displayColumns, 'shuntingFee') },
      { value: ventingFee, hideInTable: hideColumns(displayColumns, 'ventingFee') },
      { value: emptyFee, hideInTable: hideColumns(displayColumns, 'emptyFee') },
      { value: rentalFee, hideInTable: hideColumns(displayColumns, 'rentalFee') },
      { value: mileageFee, hideInTable: hideColumns(displayColumns, 'mileageFee') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'feePrice') },
      { value: lossPenalty, hideInTable: hideColumns(displayColumns, 'lossPenalty') },
      { value: specialAmount, hideInTable: hideColumns(displayColumns, 'specialAmount') },
      { value: total, hideInTable: hideColumns(displayColumns, 'total') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'remark') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'settleTime') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'stateDesc') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'action') },
    ];
    return (
      <Table.Summary fixed>
        <Table.Summary.Row>
          {filter(totalRenderList, (o: any) => !o.hideInTable).map(({ value }, id) => (
            <Table.Summary.Cell align="center" key={id} index={id}>
              {value}
            </Table.Summary.Cell>
          ))}
        </Table.Summary.Row>
      </Table.Summary>
    );
  };
  const filterAbnormal = () => {
    setAbnormalStatus(abnormalStatus == 1 ? 2 : 1);
    queryCustomerPigList({ calcStatus: abnormalStatus == 1 ? 2 : 1 });
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = customerPigDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_customer_pig',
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
  const onStart = (_event: DraggableEvent, uiData: DraggableData) => {
    const { clientWidth, clientHeight } = window.document.documentElement;
    const targetRect = draggleRef.current?.getBoundingClientRect();
    if (!targetRect) {
      return;
    }
    setBounds({
      left: -targetRect.left + uiData.x,
      right: clientWidth - (targetRect.right - uiData.x),
      top: -targetRect.top + uiData.y,
      bottom: clientHeight - (targetRect.bottom - uiData.y),
    });
  };
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    fromType: 'pigCustomer',
    onDownloadModelFile: handleDownLoadData,
  };
  const nodeMsgModalProps = {
    nodeModalVisible,
    setNodeModalVisible,
    setSelectRowItem,
    selectRowItem,
    fromType: 'pigCustomer',
  };
  const manualCalculationProps = {
    manualCalculationVisible,
    setManualCalculationVisible,
    selectRowItem,
    setSelectRowItem,
    handleManuallyModify,
    formLabel: '里程运费',
    formName: 'mileageFee',
    type: 'pigSettlement',
  };
  const settleQueryProps = {
    type: 'pigCustomer',
    open,
    setOpen,
    handleReset,
    handleSubmit,
    settleQueryForm,
    carCodeList,
    allCarrier,
    stateDescList,
    carTypeList,
    carSubAttributeList,
    orderTypeList,
    companyList,
    carAttributeList,
    setUnloadingFarm,
    setLoadingFarm,
    refreshData,
    stateCodeList,
    settleNo,
  };
  return (
    <GridContent>
      {/* 离开承运商结算页面提示是否保存 */}
      <Prompt
        when={!saved}
        message={(location) => {
          Modal.confirm({
            title: '提示',
            content: '当前未保存草稿，是否保存后离开该页面?',
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              handleSapSave({ isRefresh: false });
              setSaved(true);
              setLocation(location);
            },
            onCancel: () => {},
          });
          return false;
        }}
      />
      <LoadingG show={resetLoading} tip="重算中，请稍后" />

      {/* 导入 */}
      {uploadModalVisible ? <UploadFile {...uploadProps} /> : ''}
      {/* 节点信息 */}
      {nodeModalVisible ? <NodeMsgModal {...nodeMsgModalProps} /> : ''}
      {/* 人工计算 */}
      {manualCalculationVisible ? <ManualCalculationModal {...manualCalculationProps} /> : ''}
      {/* 选择成本中心 */}
      <Modal
        title="选择成本中心"
        visible={costModalOpen}
        centered
        destroyOnClose
        width={900}
        onOk={() => setCostModalOpen(false)}
        onCancel={() => setCostModalOpen(false)}
      >
        <Select
          style={{ width: '100%' }}
          placeholder="支持模糊查询选择"
          showSearch
          labelInValue
          autoFocus
          ref={selectRef}
          allowClear={false}
          defaultValue={
            curRow.costCenterCode
              ? {
                  value: curRow.costCenterCode,
                  label: curRow.costCenter + ' ' + curRow.costCenterCode,
                }
              : null
          }
          defaultActiveFirstOption={false}
          showArrow={false}
          filterOption={(input, option) =>
            (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
          }
          status={!curRow.costCenterCode ? 'error' : ''}
          onSearch={(value) => handleSearch(value, curRow)}
          onChange={(value, option) => handleInputChange(option, 'costCenterCode', curRow.id)}
          notFoundContent={fetching ? <Spin size="small" /> : null}
          fieldNames={{ label: 'labelInValue', value: 'costCenterCode' }}
          options={options}
        />
      </Modal>
      {/* 抽屉筛选 */}
      <SettleQuery {...settleQueryProps} />
      {/* <Draggable
        disabled={disabled}
        bounds={bounds}
        onStart={(event, uiData) => onStart(event, uiData)}
      >
        <Affix
          offsetBottom={20}
          style={{ position: 'absolute', bottom: 100, right: 50, zIndex: 10000 }}
          onMouseOver={(e) => {
            if (disabled) {
              setDisabled(false);
            }
            e.stopPropagation();
          }}
          onMouseOut={(e) => {
            setDisabled(true);
            e.stopPropagation();
          }}
        >
          <Button
            type="primary"
            ref={draggleRef}
            style={{
              width: '100%',
              cursor: 'move',
            }}
            onClick={(e) => {
              console.log(e);
              setOpen(!open);
            }}
            icon={<SearchOutlined />}
            size="large"
            shape="circle"
          />
        </Affix>
      </Draggable> */}
      <ProTable
        className={styles.proTable}
        rowSelection={rowSelection}
        size="small"
        rowClassName="rowStyle"
        columns={columns}
        loading={loading}
        pagination={false}
        options={{ fullScreen: true, setting: false, density: false, search: false, reload: false }}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        headerTitle={
          <LeftStatusAction
            onSapSave={handleSapSave}
            isCWBCheck={isCWBCheck}
            isZHBCheck={isZHBCheck}
            selectedRows={selectedRows}
            filterAbnormal={filterAbnormal}
            abnormalStatus={abnormalStatus}
            orderTypeList={orderTypeList}
            getSubmitParams={getSubmitParams}
            fromType="pigCustomer"
            refreshData={refreshData}
          />
        }
        toolBarRender={() => [
          <RightNormalAction
            getSubmitParams={getSubmitParams}
            getQueryParams={getQueryParams}
            onDownLoadData={handleDownLoadData}
            setUploadModalVisible={setUploadModalVisible}
            exportLoading={exportLoading}
            fromType="pigCustomer"
            isCWBCheck={isCWBCheck}
            isZHBCheck={isZHBCheck}
            refreshData={refreshData}
            settleType={3}
            tableRender={() => {
              setYData(getResidueHeightByDOMRect());
            }}
            displayCol={customerPigDisplayColumns}
            targetKeys={targetKeys}
            onTransferChange={onTransferChange}
            selectedRowKeys={selectedRowKeys}
          />,
        ]}
        rowKey="id"
        search={false}
        dataSource={tableData}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
        }}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: (event) => {
              if (isCWBCheck || isZHBCheck) {
                setEditRowkey(record.id);
              }
            },
            // 鼠标移出行即保存  效果不好 暂时去掉
            onMouseLeave: (event) => {
              setEditRowkey('');
              handleMouseLeave(record);
            },
          };
        }}
      />
      <PaginationIndex
        total={totalData}
        pageSize={pageParams.pageSize}
        current={pageParams.pageNum}
        onChangePage={(page: number, pageSize: number) => {
          const obj = {
            pageNum: page,
            pageSize: pageSize,
          };
          handlePageParams(obj);
        }}
      />
    </GridContent>
  );
}
export default forwardRef(PigTable);
