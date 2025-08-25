/*
 * @fileTile:生猪结算列表
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-15 09:48:32
 * @LastEditTime: 2024-09-29 10:28:17
 */
import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from 'react';
import type { InputRef } from 'antd';
import { Button, DatePicker, Form, Table } from 'antd';
import type { BaseSelectRef } from 'rc-select';
import { Popconfirm, Modal, Select, Tooltip, message, InputNumber, Spin, Input, Space } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import type { ActionType, ProFormInstance } from '@ant-design/pro-table';
import { useActivate, history, Prompt, useModel } from 'umi';
import ProTable from '@ant-design/pro-table';
import styles1 from '@/pages/commonStyle.less';
import styles from '../../expense/expenseStyle.less';
import moment from 'moment';
import {
  compareFunc,
  getMomentDate,
  hideColumns,
  hideParentColumns,
  openNewRoute,
  replaceRouteUrl,
} from '@/utils/utils';
import { getRolesAuthority } from '@/utils/utils';
import { DEFAULT_ROLE } from '../common';
import { LoadingG } from '@/components/Loading';

import { useCallbackState, exportData } from '@/utils/utils';
import UploadFile from '../../basicManage/driverManage/UploadFile';
import NodeMsgModal from '../../expense/components/NodeMsgModal';
import SpecialCalculationModal from '../../expense/components/SpecialCalculationModal';
import { LeftStatusAction, RightNormalAction } from '../../expense/components/TableAction';
import PaginationIndex from '../../expense/components/PaginationIndex';
import { getCarrierList } from '@/services/Basic';
import {
  carrierFeedList,
  carrierFeedCompositeSubmit,
  carrierFeedFinanceSubmit,
  carrierFeedSapSubmit,
  carrierFeedSapSave,
  carrierFeedRollback,
  carrierFeedManuallyModify,
  carrierFeedResetSettlement,
  carrierFeedSapSaveNoSettle,
} from '@/services/Expense';
import {
  getDQCheck,
  getDQCWBCheck,
  DEFAULT_FORMAT,
  combinationParams,
  getDownLoadName,
} from '../../expense/util';
import { getCarList, getCompanyOrigin } from '@/services/Basic';
import { queryAllCompany } from '@/services/Freight';
import { dynamicTableSave, getSapCostCenterList, listByTableName } from '@/services/Logistics';
import { cloneDeep, differenceBy, differenceWith, filter } from 'lodash';
import {
  DATE_RANGE,
  IMAGE_PATH,
  regionCarrierFeedDisplayColumns,
  SETTLE_EXPORT_CARRIER_FEED,
} from '@/utils/common';
import type { DataType } from '@/type';
import { getAllLevelLoadingFactory } from '@/services/Common';
import { TransferItem } from 'antd/lib/transfer';
import { SettleQuery } from '@/components/SettleQuery';
import ApplyFileModal from '../../expense/components/ApplyFileModal';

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

function FeedTable(props: any, ref: any) {
  const { depId, depName } = history.location?.query;
  useImperativeHandle(ref, () => ({
    handleSapSave,
  }));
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

  const { stateCodeList, from, settleNo } = history.location?.query;
  // 缓存组件激活时触发
  useActivate(() => {
    if (!sessionStorage.getItem('alive')) handleReset();
  });
  const inputRef = useRef<InputRef>(null);
  const selectRef = useRef<BaseSelectRef>(null);
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const currentUserRole = currentUser.roles || [];
  const [settleQueryForm] = Form.useForm();

  const isOperate = !getRolesAuthority(currentUserRole, DEFAULT_ROLE); //给大区的调度员和物流经理可以查看导出，但是不能编辑

  const isCWBCheck = getDQCWBCheck(currentUserRole); //是否财务部+管理角色
  const isZHBCheck = getDQCheck(currentUserRole); //是否综合部+管理角色
  const [carrierList, setCarrierList] = useState({}); //承运商下拉
  const [stateDescList, setStateDescList] = useState([]); //节点下拉
  const [carTypeList, setCarTypeList] = useState([]); //车辆类型下拉
  const [orderTypeList, setOrderTypeList] = useState([]); //业务类型下拉
  const [carAttributeList, setCarAttributeList] = useState([]); //车辆属性类型下拉
  const [carSubAttributeList, setCarSubAttributeList] = useState([]); //车辆副属性类型下拉
  const [companyList, setCompanyList] = useState([]); // 所属公司下拉
  const [allCarrier, setAllCarrier] = useState([]); // 运费所属公司，下拉
  const [initTableData, setInitTableData] = useState<[]>([]); //初始化获取的表格数据
  const [carCodeList, setCarCodeList] = useState(); //车牌号下拉
  const [loading, setLoading] = useState(false); //表格Loading
  const [tableData, setTableData] = useState<DataType[]>([]); //表格数据
  const [totalRow, setTotalRow] = useState<DataType[]>([]); //合计行数据
  const [uploadModalVisible, setUploadModalVisible] = useState(false); //上传文件弹窗
  const [exportLoading, setExportLoading] = useState(false); //导出loading
  const [exportLoadingDetail, setExportLoadingDetail] = useState(false); //导出货物明细loading
  const [editRowkey, setEditRowkey] = useState<React.Key>(''); //移入行标记
  const [totalData, setTotalData] = useState(0); //表格总数
  const [yData, setYData] = useState(300); //table 纵向滚动距离
  const tableRef = useRef<ActionType>();
  const formRef = useRef<ProFormInstance>(); //表格表单
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]); //选择表格Id
  const [selectedRows, setSelectedRows] = useState([]); //选中表格数据
  const [paymentFlag, setPaymentFlag] = useState('0'); // 付款申请单状态
  const [options, setOptions] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [costModalOpen, setCostModalOpen] = useState(false);
  const [curRow, setCurRow] = useState({});
  const [abnormalStatus, setAbnormalStatus] = useState(1);
  const [resetLoading, setResetLoading] = useState(false); //重算loading
  const [saved, setSaved] = useState(false);
  const [location, setLocation] = useState({ pathname: '', query: {} });
  const [displayColumns, setDisplayColumns] = useState<TransferItem[]>([]); // 展示列
  const [targetKeys, setTargetKeys] = useState([]);
  const [open, setOpen] = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [previewFileVisible, setPreviewFileVisible] = useState(false);
  const [applyData, setApplyData] = useState({});

  // 分页 当前页
  const [pageParams, setPageParams] = useCallbackState({
    pageNum: 1,
    pageSize: 20,
  });
  const [manualCalculationVisible, setManualCalculationVisible] = useState(false); //人工计算弹窗
  const [nodeModalVisible, setNodeModalVisible] = useState(false); //节点信息弹窗
  const [selectRowItem, setSelectRowItem] = useState({}); //当前点击数据Id
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState<any>([]);
  const [unloadingFarm, setUnloadingFarm] = useState<any>([]);
  const [loadingFarm, setLoadingFarm] = useState<any>([]);

  const getDisplayCol = () => {
    listByTableName({ tableName: 'settle_region_carrier_feed' }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        setDisplayColumns(regionCarrierFeedDisplayColumns);
        return;
      }
      const disCol = res.rows?.length ? res.rows : regionCarrierFeedDisplayColumns;
      setDisplayColumns(disCol);
      const hideCol: any = differenceBy(regionCarrierFeedDisplayColumns, disCol, 'key')?.map(
        (val) => val.key,
      );
      setTargetKeys(hideCol);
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
  // 获取承运商下拉
  const queryCarrierList = () => {
    getCarrierList({ pageNum: 1, pageSize: 999999 }).then((res: any) => {
      if (res.success) {
        const newObj = {};
        res.data.map((item: any) => {
          newObj[item.id] = {
            text: `${item.carrierName}`,
          };
        });
        setCarrierList(newObj);
      }
    });
  };

  const getQueryParams = (pageProps?: any) => {
    const formParams = settleQueryForm?.getFieldsValue() || {};

    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
    const {
      carrierName,
      settleTime,
      stateOperateTime,
      stateDesc,
      plateNumber,
      transportCreateTime,
      settleMonth,
      loadingTime,
      costCenter,
      loadingFarm: loadingFarmValue,
      unloadingFarm: unloadingFarmValue,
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
      stateOperateTimeStart:
        Array.isArray(stateOperateTime) && stateOperateTime.length
          ? moment(stateOperateTime[0]).format('YYYY-MM-DD')
          : '',
      stateOperateTimeEnd:
        Array.isArray(stateOperateTime) && stateOperateTime.length
          ? moment(stateOperateTime[1]).format('YYYY-MM-DD')
          : '',
      transportCreateTimeStart:
        Array.isArray(transportCreateTime) && transportCreateTime.length
          ? moment(transportCreateTime[0]).format('YYYY-MM-DD')
          : '',
      transportCreateTimeEnd:
        Array.isArray(transportCreateTime) && transportCreateTime.length
          ? moment(transportCreateTime[1]).format('YYYY-MM-DD')
          : '',
      paymentFlag,
      calcStatus: newCalcStatus == 2 ? newCalcStatus : null,
      // costCenter: costCenter && costCenter.map((val: any) => val.label)?.toString(),
      loadingFarm: loadingFarmValue ? loadingFarm?.slice(-1)?.[0]?.label : undefined,
      unloadingFarm: unloadingFarmValue ? unloadingFarm?.slice(-1)?.[0]?.label : undefined,
    };
    for (const key in combinationParams) {
      const paramsItem = formParams[combinationParams[key]];
      queryParams[key] = paramsItem && Array.isArray(paramsItem) ? paramsItem.toString() : [];
    }
    queryParams.carParentPropertyCodeList = ['1'];
    return queryParams;
  };
  // 查询列表
  const queryCarrierFeedList = (pageProps?: any) => {
    setLoading(true);
    const queryParams = getQueryParams(pageProps);
    carrierFeedList({ ...queryParams }).then((res: any) => {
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
  // 获取车牌号下拉
  const queryCarCodeList = () => {
    getCarList({ pageNum: 1, pageSize: 999999, carStateCode: 1 }).then((res: any) => {
      if (res.success) {
        setCarCodeList(res.data || []);
      }
    });
  };
  // 重置列表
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
  // 刷新列表
  const refreshData = () => {
    queryCarrierFeedList();
    setSelectedRowKeys([]);
    setSelectedRows([]);
  };
  // 获取运费所属公司
  const getAllCarrier = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCarrier(res.data);
      }
    });
  };
  useEffect(() => {
    // queryCarrierFeedList();
    getDisplayCol();
    getAllFactory();
    queryCarrierList();
    queryCarCodeList();
    getListByDict();
    getAllCarrier();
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
  }, [from, stateCodeList, settleNo, paymentFlag]);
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
  // 获取字典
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
    const new_state_enum = state_enum.filter((it) => it.dictValue != 7);
    setStateDescList(new_state_enum);
    setCarSubAttributeList(car_sub_attribute);
    setCarAttributeList([car_attribute[0]]);
    setCarTypeList(car_type);
    setOrderTypeList(order_type);
  };
  // 分页查询
  const handlePageParams = (obj: any) => {
    setPageParams(obj, (data: any) => {
      queryCarrierFeedList(data);
    });
  };
  // 确认导入文件
  const onConfirmUpload = () => {
    setUploadModalVisible(false);
    refreshData();
  };
  // 导出
  const handleDownLoadData = () => {
    const targetItem = regionCarrierFeedDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      SETTLE_EXPORT_CARRIER_FEED,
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
    const orderType = orderTypeName.length ? orderTypeName.join('、') : '饲料';

    exportData(
      '/logistics/settle/carrier/feed/batchExport',
      { ...params },
      setExportLoading,
      getDownLoadName(orderType, '大区-承运商'),
      'post',
    );
  };
  const ExportHandleDownLoadData = () => {
    const targetItem = regionCarrierFeedDisplayColumns.filter((val: any) =>
      targetKeys.includes(val.key),
    );
    const new_list = differenceWith(
      SETTLE_EXPORT_CARRIER_FEED,
      targetItem,
      (arrVal: any, othVal: any) => othVal.exportTitle.split(',').some((it: any) => it === arrVal),
    );
    const queryParams = getQueryParams();
    queryParams.pageSize = 99999999;
    queryParams.pageNum = 1;
    queryParams.columnList = new_list;
    setExportLoadingDetail(true);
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
    const orderType = orderTypeName.length ? orderTypeName.join('、') : '饲料';

    exportData(
      '/logistics/settle/carrier/feed/batchExportGoodsItem',
      { ...params },
      setExportLoadingDetail,
      getDownLoadName(orderType, '大区-承运商','货物明细'),
      'post',
    );
  };

  // 综合部、财务部、上传sap参数组织
  const getSubmitParams = (record?: DataType) => {
    const formParams = settleQueryForm?.getFieldsValue() || {};
    // 查询条件删除前后多余空格
    for (const key in formParams) {
      formParams[key] =
        typeof formParams[key] === 'string' ? formParams[key].trim() : formParams[key];
    }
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
    //   loadingTimeStart: loadingTime && moment(loadingTime[0]).format('YYYY-MM-DD'),
    //   loadingTimeEnd: loadingTime && moment(loadingTime[1]).format('YYYY-MM-DD'),
    //   settleMonthStart: settleMonth && moment(settleMonth[0]).format('YYYY-MM'),
    //   settleMonthEnd: settleMonth && moment(settleMonth[1]).format('YYYY-MM'),
    //   stateOperateTimeStart: stateOperateTime
    //     ? moment(stateOperateTime[0]).format('YYYY-MM-DD')
    //     : '',
    //   stateOperateTimeEnd: stateOperateTime ? moment(stateOperateTime[1]).format('YYYY-MM-DD') : '',
    //   transportCreateTimeStart:
    //     transportCreateTime && moment(transportCreateTime[0]).format('YYYY-MM-DD'),
    //   transportCreateTimeEnd:
    //     transportCreateTime && moment(transportCreateTime[1]).format('YYYY-MM-DD'),
    //   paymentFlag,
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
    queryParams.carParentPropertyCodeList = ['1'];
    // 如果是点击当前行操作
    // 优先考虑行操作  其次是勾选数据 再次是查询参数
    const params = record?.id
      ? { settleIdList: [record.id] }
      : selectedRowKeys.length
      ? { settleIdList: selectedRowKeys }
      : queryParams;
    return params;
  };
  // 综合部核对完成
  const handleCompositeSubmit = (record: any) => {
    setLoading(true);
    const params = getSubmitParams(record);

    carrierFeedCompositeSubmit({ ...params })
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
    carrierFeedFinanceSubmit({ ...params })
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
    carrierFeedSapSubmit({ ...params })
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
    setLoading(true);
    const params = getSubmitParams(record);
    carrierFeedRollback({ ...params })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('再次修订成功');
          refreshData();
        } else {
          message.error(res.msg || '再次修订失败');
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };
  // 保存数据接口-重算
  const handleSaveData = (data: DataType[], callback?: any) => {
    setLoading(true);
    return carrierFeedSapSave({ settleModifyInfoList: data })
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
          Modal.error({
            title: '异常提示',
            content: res.msg || '保存数据失败',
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
    return carrierFeedSapSaveNoSettle({ settleModifyInfoList: data })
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
      const currentRowInitData: any = initTableData.find((it) => it.id === record.id);
      const {
        freightAttributionName,
        totalMileage,
        navigationMileage,
        settlementMileage,
        tollInAdvance,
        fuelInAdvance,
        tollFee,
        fuelFee,
        lossPenalty,
        goodsInfoJson,
        costCenter,
        costCenterCode,
        profitCenter,
        profitCenterCode,
        manageCompanyCode,
        manageCompanyDesc,
        carrierId,
        carrierName,
      } = currentRowInitData;
      const initData = {
        freightAttributionName,
        totalMileage,
        navigationMileage,
        settlementMileage,
        tollInAdvance,
        fuelInAdvance,
        tollFee,
        fuelFee,
        lossPenalty,
        goodsInfoJson,
        costCenter,
        costCenterCode,
        profitCenter,
        profitCenterCode,
        manageCompanyCode,
        manageCompanyDesc,
        carrierId,
        carrierName,
      };
      const currentRow = {
        freightAttributionName: restRecord.freightAttributionName,
        totalMileage: restRecord.totalMileage,
        navigationMileage: restRecord.navigationMileage,
        settlementMileage: restRecord.settlementMileage,
        tollInAdvance: restRecord.tollInAdvance,
        fuelInAdvance: restRecord.fuelInAdvance,
        tollFee: restRecord.tollFee,
        fuelFee: restRecord.fuelFee,
        lossPenalty: restRecord.lossPenalty,
        goodsInfoJson: restRecord.goodsInfoJson,
        costCenter: restRecord.costCenter,
        costCenterCode: restRecord.costCenterCode,
        profitCenter: restRecord.profitCenter,
        profitCenterCode: restRecord.profitCenterCode,
        manageCompanyCode: restRecord.manageCompanyCode,
        manageCompanyDesc: restRecord.manageCompanyDesc,
        carrierId: restRecord.carrierId,
        carrierName: restRecord.carrierName,
      };
      // 当前行 是否修改过
      isEdited = JSON.stringify(initData) !== JSON.stringify(currentRow);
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
    if (buttonType === 'composite') {
      if (dataParams.length) {
        // 有改动数据---先保存 再操作
        handleSaveData(dataParams, () => {
          handleCompositeSubmit(restRecord);
        });
      } else {
        handleCompositeSubmit(restRecord);
      }
      return;
    }
    if (buttonType === 'finance') {
      if (dataParams.length) {
        handleSaveData(dataParams, () => {
          handleFinanceSubmit(restRecord);
        });
      } else {
        handleFinanceSubmit(restRecord);
      }
      return;
    }
    if (buttonType === 'sap') {
      if (dataParams.length) {
        handleSaveData(dataParams, () => {
          handleSapSubmit(restRecord);
        });
      } else {
        handleSapSubmit(restRecord);
      }
      return;
    }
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
    // 创建付款申请单
    if (buttonType === 'createOA') {
      if (dataParams.length) {
        return handleSaveData(dataParams, false);
      } else {
        return Promise.resolve(false);
      }
    }
    return;
  };

  // 点击运输单号 跳转运输单详情页
  const goToTransportOrderDetail = (orderNo: string) => {
    openNewRoute(`/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`);
  };
  // 人工计算
  const handlesetManualCalculation = (record: DataType) => {
    setSelectRowItem(record);
    setManualCalculationVisible(true);
  };
  // 手动修改保存
  const handleManuallyModify = (values: any) => {
    setBtnLoading(true);
    const params = {
      ...values,
      id: selectRowItem.id,
      settleNo: selectRowItem.settleNo,
    };
    carrierFeedSapSaveNoSettle({ settleModifyInfoList: [params] })
      .then((res: any) => {
        if (res.code === 200) {
          message.success('特殊结算成功');
          setSelectRowItem({});
          refreshData();
          setManualCalculationVisible(false);
          setBtnLoading(false);
        } else {
          Modal.error({
            title: '异常提示',
            content: res.msg || '保存数据失败',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });

    // setBtnLoading(true);
    // const params = {
    //   ...values,
    //   id: selectRowItem.id,
    // };
    // carrierFeedManuallyModify({ ...params }).then((res: any) => {
    //   if (res.code === 200) {
    //     message.success('保存成功');
    //     refreshData();
    //     setSelectRowItem({});
    //     setManualCalculationVisible(false);
    //     setBtnLoading(false);
    //   } else {
    //     message.error(res.msg || '保存失败');
    //     setBtnLoading(false);
    //   }
    // });
  };

  // 输入表格数据
  const handleInputChange = (val: any, name: string, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    const currentRowInit: DataType | undefined = initTableData.find((it) => it.id === id);
    const nameList = ['freightAttributionId', 'settleMonth', 'carrierId', 'manageCompanyCode', 'costCenterCode'];
    const new_tableData = tableData.map((item: DataType) => {
      // 修改账期、运费归属，管理公司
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
          if (name === 'manageCompanyCode') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              manageCompanyDesc: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'carrierId') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              carrierName: val.label,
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
          if (name === 'manageCompanyCode') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              manageCompanyDesc: val.label,
              isEdit: currentRowInit && currentRowInit[name] !== val.value ? true : false,
            };
          }
          if (name === 'carrierId') {
            // 修改管理公司 需要传Id和名称
            return {
              ...item,
              [name]: val.value,
              carrierName: val.label,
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
  // 修改goodsInfoJson
  const changeGoodsInfoJson = (goodsName: any, val: any, id: React.Key) => {
    // 找出修改的这一行数据的初始值
    // const currentRowInit: DataType | undefined = initTableData.find((it) => it.id === id);
    const new_tableData = tableData.map((item: DataType) => {
      if (item.id === id) {
        // json数据特殊处理
        const { goodsInfoJson } = item;
        const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];
        goodsList.forEach((goods: any) => {
          if (goods.goodsName == goodsName) {
            goods.avgWeight = val;
          }
        });
        const newGoodsList = JSON.stringify(goodsList);
        return {
          ...item,
          goodsInfoJson: newGoodsList,
          isEdit: true,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    setTableData(new_tableData);
  };

  // 保存
  const handleSaveRow = (record: DataType) => {
    setEditRowkey('');
    // 取出当前修改的数据 提交给后台接口
    const currentRow: DataType | undefined = tableData.find((it) => it.id === record.id);
    const new_currentRow = {
      ...currentRow,
    };
    const inputArr = [
      'settlementMileage',
      'tollInAdvance',
      'fuelInAdvance',
      'lossPenalty',
      'totalMileage',
      'navigationMileage',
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
      'carWashingFee',
      'settlementMileage',
      'cateringFee',
      'hotelExpense',
      'ureaFee',
      'otherExpenses',
      'tollInAdvance',
      'fuelInAdvance',
      'lossPenalty',
      'rentalFee',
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
    carrierFeedResetSettlement({ ...params })
      .then((res: any) => {
        if (res.code == 200) {
          message.success('重新结算成功');
          refreshData();
        } else {
          message.error(res.msg || '重新结算失败！');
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
  const handleChange = (option: any, row: any, index: number) => {
    const newData = cloneDeep(tableData);
    const { costCenter, costCenterCode, profitCenter, profitCenterCode } = option || {};
    const obj = {
      ...row,
      costCenter,
      costCenterCode,
      profitCenter,
      profitCenterCode,
    };
    newData.splice(index, 1, obj);
    setTableData(newData);
    // modifyCostCenter(obj).then((res) => {
    //   refreshData();
    // });
  };
  // 选择装货场
  const changeLoadingFarm = (values: any, option: any) => {
    setLoadingFarm(option);
  };
  // 选择卸货场
  const changeUnloadingFarm = (values: any, option: any) => {
    setUnloadingFarm(option);
  };
  // 预览审核依据
  const handlePreviewFile = (fileIds: any, reason: string) => {
    setPreviewFileVisible(true);
    setApplyData({
      fileIds,
      reason,
    });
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
      sorter: (a: any, b: any) =>
        new Date(a.settleMonth || null).getTime() - new Date(b.settleMonth || null).getTime(),
      hideInTable: hideColumns(displayColumns, 'settleMonth'),
      render: (text: string, record: any) => {
        const { stateCode } = record;
        const isZHB = [1, 2].includes(stateCode) && isZHBCheck;
        const isCWB = [3, 4, 5, 6].includes(stateCode) && isCWBCheck;
        if (record.id === editRowkey && (isZHB || isCWB)) {
          return (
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
      title: '车牌号',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      width: 100,
      ellipsis: true,
      align: align,
      valueType: 'select',
      fixed: 'left',
      fieldProps: {
        mode: 'multiple',
        showSearch: true,
        optionFilterProp: 'children',
        filterOption: (input, option) =>
          (option?.label ?? '').toLowerCase().includes(input.toLowerCase()),
      },
      valueEnum: carCodeList,
      hideInTable: hideColumns(displayColumns, 'plateNumber'),
      sorter: (a: any, b: any) => compareFunc(a.plateNumber, b.plateNumber),
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 100,
      ellipsis: false,
      align: align,
      hideInTable: true, //不出现在表格列中
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      initialValue: [moment().startOf('month').format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
    },
    // {
    //   title: '承运商名称',
    //   dataIndex: 'carrierName',
    //   key: 'carrierName',
    //   width: 150,
    //   ellipsis: true,
    //   hideInTable: true, //不出现在表格列中
    //   align: align,
    //   valueType: 'select',
    //   valueEnum: carrierList,
    //   fieldProps: {
    //     mode: 'multiple',
    //     showSearch: true,
    //     optionFilterProp: 'children',
    //     filterOption: (input: any, option: any) => (option?.label ?? '').includes(input),
    //   },
    // },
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
      width: 200,
      align: align,
      ellipsis: true,
      // fixed: 'left',
      hideInTable: hideColumns(displayColumns, 'costCenter'),
      sorter: (a: any, b: any) => compareFunc(a.costCenter, b.costCenter),
      renderFormItem: () => {
        return (
          <Select
            style={{ width: '100%' }}
            placeholder="支持模糊查询选择"
            showSearch
            labelInValue
            allowClear
            defaultActiveFirstOption={false}
            showArrow={false}
            mode="multiple"
            maxTagCount={1}
            filterOption={(input, option) =>
              (option?.labelInValue ?? '').toLowerCase().includes(input.toLowerCase())
            }
            onSearch={(value) => handleSearch(value, {})}
            notFoundContent={fetching ? <Spin size="small" /> : null}
            fieldNames={{ label: 'costCenter', value: 'costCenterCode' }}
            optionLabelProp="costCenter"
            options={options}
          />
        );
      },
      render: (text: string, record: any, index: number) => {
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
      title: '运费归属',
      dataIndex: 'freightAttributionIdList',
      key: 'freightAttributionIdList',
      width: 150,
      ellipsis: true,
      align: align,
      hideInTable: true,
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
      title: '装货场',
      dataIndex: 'loadingFarm',
      key: 'loadingFarm',
      hideInTable: true, //不出现在表格列中
      valueType: 'cascader',
      fieldProps: {
        options: allLevelLoadingFactory,
        placeholder: '选择或模糊搜索',
        showSearch: true,
        changeOnSelect: true,
        multiple: false,
        maxTagCount: 1,
        showCheckedStrategy: 'SHOW_CHILD',
        onChange: (value: any, option: any) => changeLoadingFarm(value, option),
      },
    },
    {
      title: '卸货场',
      dataIndex: 'unloadingFarm',
      key: 'unloadingFarm',
      hideInTable: true, //不出现在表格列中
      valueType: 'cascader',
      fieldProps: {
        options: allLevelLoadingFactory,
        placeholder: '选择或模糊搜索',
        showSearch: true,
        changeOnSelect: true,
        multiple: false,
        maxTagCount: 1,
        showCheckedStrategy: 'SHOW_CHILD',
        onChange: (value: any, option: any) => changeUnloadingFarm(value, option),
      },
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
        //包月车是蓝色字体(包车费大于0)
        return <span style={{ color: carChildPropertyCode === 2 ? '#1890ff' : '' }}>{text}</span>;
      },
    },
    // {
    //   title: '借贷项发票编码',
    //   dataIndex: 'debitCreditInvoiceCode',
    //   key: 'debitCreditInvoiceCode',
    //   align: align,
    //   width: 150,
    //   ellipsis: true,
    // },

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
              onMouseLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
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
      title: '承运商-所属公司',
      dataIndex: 'carrierName',
      key: 'carrierName',
      width: 150,
      align: align,
      ellipsis: true,
      search: false,
      hideInTable: hideColumns(displayColumns, 'carrierName'),
      sorter: (a: any, b: any) => compareFunc(a.carrierName, b.carrierName),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <Select
              showSearch
              style={{ width: '100%' }}
              options={companyList}
              value={record.carrierId}
              labelInValue={true}
              fieldNames={{ label: 'company', value: 'companyId' }}
              filterOption={(input, option) => {
                return (option?.company ?? '').includes(input);
              }}
              onChange={(value) => {
                handleInputChange(value, 'carrierId', record.id);
              }}
            />
          );
        }
        return <span>{record.carrierName}</span>;
      },
    },
    {
      title: '承运商-管理公司',
      dataIndex: 'manageCompanyDesc',
      key: 'manageCompanyDesc',
      width: 150,
      align: align,
      ellipsis: true,
      search: false,
      hideInTable: hideColumns(displayColumns, 'manageCompanyDesc'),
      sorter: (a: any, b: any) => compareFunc(a.manageCompanyDesc, b.manageCompanyDesc),
      render: (text: string, record: any) => {
        if (record.id === editRowkey) {
          return (
            <Select
              showSearch
              style={{ width: '100%' }}
              options={companyList}
              value={record.manageCompanyCode}
              labelInValue={true}
              fieldNames={{ label: 'company', value: 'companyId' }}
              filterOption={(input, option) => {
                return (option?.company ?? '').includes(input);
              }}
              onChange={(value) => {
                handleInputChange(value, 'manageCompanyCode', record.id);
              }}
            />
          );
        }
        return <span>{record.manageCompanyDesc}</span>;
      },
    },
    {
      title: '运费归属',
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
      width: 200,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'freightAttributionName'),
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
      title: '装货场',
      dataIndex: 'loadingFarm',
      key: 'loadingFarm',
      width: 180,
      ellipsis: true,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'loadingFarm'),
      sorter: (a: any, b: any) => compareFunc(a.loadingFarm, b.loadingFarm),
    },
    {
      title: '卸货场',
      dataIndex: 'unloadingFarm',
      key: 'unloadingFarm',
      width: 180,
      ellipsis: true,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'unloadingFarm'),
      sorter: (a: any, b: any) => compareFunc(a.unloadingFarm, b.unloadingFarm),
    },
    {
      title: '装货日期',
      dataIndex: 'loadingPointTime',
      key: 'loadingPointTime',
      width: 110,
      ellipsis: true,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'loadingPointTime'),
      sorter: (a: any, b: any) =>
        new Date(a.loadingPointTime || null).getTime() -
        new Date(b.loadingPointTime || null).getTime(),
      render: (text: string, record: any) => {
        const date = record.loadingPointTime
          ? moment(record.loadingPointTime).format(DEFAULT_FORMAT)?.split(' ')
          : '';
        return date ? (
          <>
            <span>{date?.[0] || ''}</span>
            <br />
            <span>{date?.[1] || ''}</span>
          </>
        ) : (
          <span>-</span>
        );
      },
    },
    {
      title: '货物数据',
      align: align,
      search: false,
      hideInTable: hideParentColumns(displayColumns, '货物数据'),
      children: [
        {
          title: '货物类型(均重KG)',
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
                      <div>
                        {item.goodsName}({item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                      </div>
                    </Tooltip>
                  );
                })}
              </>
            );
            // if (record.id === editRowkey) {
            //   return (
            //     <>
            //       {goodsList.map((item: any, index: number) => {
            //         return (
            //           <div style={{ marginBottom: '6px' }} key={index}>
            //             {item.goodsName}&nbsp;&nbsp;
            //             <InputNumber
            //               controls={false}
            //               value={item.avgWeight ? (+item.avgWeight).toFixed(2) : ''}
            //               precision={2}
            //               onChange={(value) => {
            //                 changeGoodsInfoJson(item.goodsName, value, record.id);
            //               }}
            //             />
            //           </div>
            //         );
            //       })}
            //     </>
            //   );
            // } else {
            //   return (
            //     <>
            //       {goodsList.map((item: any, index: number) => {
            //         return (
            //           <Tooltip
            //             placement="top"
            //             key={index}
            //             title={
            //               <div>
            //                 <span>死亡数：【{deathQuantity}头】</span>
            //                 <span>缺少数：【{lackQuantity}头】</span>
            //                 <div>备注说明:{deathRemark}</div>
            //               </div>
            //             }
            //           >
            //             <div>
            //               {item.goodsName}({item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
            //             </div>
            //           </Tooltip>
            //         );
            //       })}
            //     </>
            //   );
            // }
          },
        },
      ],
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
      title: '里程数据',
      align: align,
      search: false,
      hideInTable: hideParentColumns(displayColumns, '里程数据'),
      children: [
        {
          title: '全程里程(KM)',
          dataIndex: 'totalMileage',
          key: 'totalMileage',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'totalMileage'),
          sorter: (a: any, b: any) => a.totalMileage - b.totalMileage,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'totalMileage', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '全程导航里程(KM)',
          dataIndex: 'navigationMileage',
          key: 'navigationMileage',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'navigationMileage'),
          sorter: (a: any, b: any) => a.navigationMileage - b.navigationMileage,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'navigationMileage', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车里程(KM)',
          dataIndex: 'heavyVehicleMileage',
          key: 'heavyVehicleMileage',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'heavyVehicleMileage'),
          sorter: (a: any, b: any) => a.heavyVehicleMileage - b.heavyVehicleMileage,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'heavyVehicleMileage', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车导航里程(KM)',
          dataIndex: 'loadedVehicleNavigationMileage',
          key: 'loadedVehicleNavigationMileage',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'loadedVehicleNavigationMileage'),
          sorter: (a: any, b: any) =>
            a.loadedVehicleNavigationMileage - b.loadedVehicleNavigationMileage,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'loadedVehicleNavigationMileage', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '结算里程',
          dataIndex: 'settlementMileage',
          key: 'settlementMileage',
          width: 100,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'settlementMileage'),
          sorter: (a: any, b: any) => a.settlementMileage - b.settlementMileage,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'settlementMileage', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 110,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'tollInAdvance'),
          sorter: (a: any, b: any) => a.tollInAdvance - b.tollInAdvance,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'tollInAdvance', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 90,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'fuelInAdvance'),
          sorter: (a: any, b: any) => a.fuelInAdvance - b.fuelInAdvance,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'fuelInAdvance', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '重车过桥过路费',
          dataIndex: 'heavyVehicleToll',
          key: 'heavyVehicleToll',
          width: 90,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'heavyVehicleToll'),
          sorter: (a: any, b: any) => a.heavyVehicleToll - b.heavyVehicleToll,
          render: (text: any) => {
            return <span>{text || 0}</span>;
          },
        },
        {
          title: '过路费',
          dataIndex: 'tollFee',
          key: 'tollFee',
          width: 80,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'tollFee'),
          sorter: (a: any, b: any) => a.tollFee - b.tollFee,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       style={{ width: '100%' }}
            //       controls={false}
            //       value={text}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'tollFee', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '油费',
          dataIndex: 'fuelFee',
          key: 'fuelFee',
          width: 80,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'fuelFee'),
          sorter: (a: any, b: any) => a.fuelFee - b.fuelFee,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       style={{ width: '100%' }}
            //       controls={false}
            //       value={text}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'fuelFee', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '罚款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 80,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'lossPenalty'),
          sorter: (a: any, b: any) => a.lossPenalty - b.lossPenalty,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       value={text}
            //       style={{ width: '100%' }}
            //       controls={false}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'lossPenalty', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 90,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'otherExpenses'),
          sorter: (a: any, b: any) => a.otherExpenses - b.otherExpenses,
          render: (text: string, record: any) => {
            // if (record.id === editRowkey) {
            //   return (
            //     <InputNumber
            //       style={{ width: '100%' }}
            //       controls={false}
            //       value={text}
            //       precision={2}
            //       onChange={(value) => {
            //         handleInputChange(value, 'otherExpenses', record.id);
            //       }}
            //     />
            //   );
            // }
            return <span>{text}</span>;
          },
        },
        {
          title: '吨位运费',
          dataIndex: 'tonnageFreight',
          key: 'tonnageFreight',
          width: 90,
          align: align,
          search: false,
          hideInTable: hideColumns(displayColumns, 'tonnageFreight'),
          sorter: (a: any, b: any) => a.tonnageFreight - b.tonnageFreight,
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
    {
      title: '审核依据',
      dataIndex: 'applyFiles',
      key: 'applyFiles',
      width: 110,
      align: align,
      search: false,
      hideInTable: hideColumns(displayColumns, 'applyFiles'),
      render: (text: number, record: DataType) => {
        const applyFiles = record.applyFiles;
        const applyReason = record.applyReason;
        if (applyFiles) {
          return (
            <Button
              type="link"
              block
              onClick={() => {
                handlePreviewFile(applyFiles, applyReason);
              }}
            >
              查看依据
            </Button>
          );
        }
        return '匹配标准结算';
      },
    },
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
      search: false,
      align: align,
      valueType: 'dateRange',
      fieldProps: {
        ranges: { ...DATE_RANGE },
      },
      initialValue: [moment().startOf('month').format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
      hideInTable: hideColumns(displayColumns, 'settleTime'),
      sorter: (a, b) =>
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
      },
      formItemProps: { label: '选择节点' },
      valueEnum: formatDictData(stateDescList),
      hideInTable: hideColumns(displayColumns, 'stateDesc'),
      sorter: (a: any, b: any) => compareFunc(a.stateDesc, b.stateDesc),
      renderText: (text: string, record: DataType) => {
        return (
          <span
            className={styles1.operateText}
            onClick={() => {
              handlePreviewNode(record);
            }}
          >
            {[3, 4].includes(record.stateCode)
              ? '物流内勤已核对'
              : [5, 6].includes(record.stateCode)
              ? '大区财务已复核'
              : text}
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
    // {
    //   title: '车辆类型',
    //   dataIndex: 'carTypeCodeList',
    //   key: 'carTypeCodeList',
    //   width: 100,
    //   align: align,
    //   valueType: 'select',
    //   valueEnum: formatDictData(carTypeList),
    //   fieldProps: {
    //     mode: 'multiple',
    //   },
    //   hideInTable: true, //不出现在表格列中
    // },
    // {
    //   title: '车辆属性',
    //   dataIndex: 'carParentPropertyCodeList',
    //   key: 'carParentPropertyCodeList',
    //   width: 100,
    //   align: align,
    //   valueType: 'select',
    //   fieldProps: {
    //     allowClear: false,
    //   },
    //   valueEnum: formatDictData(carAttributeList),
    //   hideInTable: true, //不出现在表格列中
    //   initialValue: ['1'],
    // },
    {
      title: '车辆用途',
      dataIndex: 'carChildPropertyCodeList',
      key: 'carChildPropertyCodeList',
      width: 100,
      align: align,
      valueType: 'select',
      fieldProps: {
        mode: 'multiple',
      },
      valueEnum: formatDictData(carSubAttributeList),
      hideInTable: true, //不出现在表格列中
    },
    // {
    //   title: '业务类型',
    //   dataIndex: 'bizTypeCodeList',
    //   key: 'bizTypeCodeList',
    //   width: 100,
    //   align: align,
    //   valueType: 'select',
    //   valueEnum: formatDictData(orderTypeList),
    //   fieldProps: {
    //     mode: 'multiple',
    //   },
    //   hideInTable: true, //不出现在表格列中
    // },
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
      width: 140,
      align: align,
      fixed: 'right',
      search: false,
      hideInTable: hideColumns(displayColumns, 'action'),
      render: (text: string, record: any) => {
        const { stateCode } = record;
        if (isOperate) return null;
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
              {[1, 2].includes(stateCode) && isZHBCheck ? (
                <Popconfirm
                  title="确定保存数据并核对吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'composite' });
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
                  <span style={{ color: '#1890ff', cursor: 'pointer' }}>核对</span>
                </Popconfirm>
              ) : (
                ''
              )}
              {[3, 4].includes(stateCode) && isCWBCheck ? (
                <Popconfirm
                  title="确定保存数据并核对吗?"
                  onConfirm={() => {
                    handleSapSave({ ...record, buttonType: 'finance' });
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
                  <span style={{ color: '#1890ff', cursor: 'pointer' }}>大区财务复核</span>
                </Popconfirm>
              ) : (
                ''
              )}
            </Space>
            <br />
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
                  特殊结算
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
    totalWeight,
    totalMileage,
    navigationMileage,
    heavyVehicleMileage,
    loadedVehicleNavigationMileage,
    settlementMileage,
    tollInAdvance,
    fuelInAdvance,
    heavyVehicleToll,
    tollFee,
    fuelFee,
    otherExpenses,
    tonnageFreight,
    lossPenalty,
    total,
    specialAmount,
  }: any) => {
    const totalRenderList = [
      { value: plateNumber },
      { value: '-', hideInTable: hideColumns(displayColumns, 'settleMonth') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'plateNumber') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'costCenter') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'settleNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'transportOrderNo') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'carrierName') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'manageCompanyDesc') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'freightAttributionName') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'loadingFarm') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'unloadingFarm') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'loadingPointTime') },
      { value: `${totalWeight}千克`, hideInTable: hideColumns(displayColumns, 'goodsInfoJson') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'feePrice') },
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
      { value: tollInAdvance, hideInTable: hideColumns(displayColumns, 'tollInAdvance') },
      { value: fuelInAdvance, hideInTable: hideColumns(displayColumns, 'fuelInAdvance') },
      { value: heavyVehicleToll, hideInTable: hideColumns(displayColumns, 'heavyVehicleToll') },
      { value: tollFee, hideInTable: hideColumns(displayColumns, 'tollFee') },
      { value: fuelFee, hideInTable: hideColumns(displayColumns, 'fuelFee') },
      { value: lossPenalty, hideInTable: hideColumns(displayColumns, 'lossPenalty') },
      { value: otherExpenses, hideInTable: hideColumns(displayColumns, 'otherExpenses') },
      { value: tonnageFreight, hideInTable: hideColumns(displayColumns, 'tonnageFreight') },
      { value: specialAmount, hideInTable: hideColumns(displayColumns, 'specialAmount') },
      { value: total, hideInTable: hideColumns(displayColumns, 'total') },
      { value: '-', hideInTable: hideColumns(displayColumns, 'applyFiles') },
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
    queryCarrierFeedList({ calcStatus: abnormalStatus == 1 ? 2 : 1 });
  };
  const onTransferChange = (nextTargetKeys: string[]) => {
    setTargetKeys(nextTargetKeys);
    const new_displayColumns = regionCarrierFeedDisplayColumns.filter(
      (val) => !nextTargetKeys.includes(val.key),
    );
    setDisplayColumns(new_displayColumns);
    const params = {
      tableName: 'settle_region_carrier_feed',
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
  const uploadProps = {
    uploadModalVisible,
    setUploadModalVisible,
    onConfirmUpload,
    accept: '.xls, .xlsx',
    fromType: 'feedCarrier',
    onDownloadModelFile: handleDownLoadData,
  };
  const nodeMsgModalProps = {
    nodeModalVisible,
    setNodeModalVisible,
    setSelectRowItem,
    selectRowItem,
    fromType: 'regionFeedCarrier',
  };
  const manualCalculationProps = {
    manualCalculationVisible,
    setManualCalculationVisible,
    selectRowItem,
    setSelectRowItem,
    handleManuallyModify,
    freightList: [
      {
        label: '垫付过路费',
        value: 'tollInAdvance',
      },
      {
        label: '垫付油费',
        value: 'fuelInAdvance',
      },
      {
        label: '重车过桥过路费',
        value: 'heavyVehicleToll',
      },
      {
        label: '过路费',
        value: 'tollFee',
      },
      {
        label: '油费',
        value: 'fuelFee',
      },
      {
        label: '罚款',
        value: 'lossPenalty',
      },
      {
        label: '其他费用',
        value: 'otherExpenses',
      },
      {
        label: '吨位运费',
        value: 'tonnageFreight',
      },
    ],
  };
  const settleQueryProps = {
    type: 'regionFeedCarrier',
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
    settleNo,
  };
  const applyFileProps = {
    previewFileVisible,
    applyData,
    setPreviewFileVisible,
    btnLoading,
  };
  return (
    <GridContent>
      {/* 离开承运商结算页面提示是否保存 */}
      <Prompt
        when={!saved}
        message={(location: any) => {
          Modal.confirm({
            title: '提示',
            content: '当前未保存草稿，是否保存后离开该页面?',
            okText: '确认',
            cancelText: '取消',
            onOk: () => {
              handleSapSave({ isRefresh: false, buttonType: 'saveData' });
              setSaved(true);
              setLocation(location);
            },
            onCancel: () => {},
          });
          return false;
        }}
      />
      <LoadingG show={resetLoading} tip="重算中，请稍后" />

      {/* 审核依据 */}
      {previewFileVisible ? <ApplyFileModal {...applyFileProps} /> : ''}

      {/* 导入 */}
      {uploadModalVisible ? <UploadFile {...uploadProps} /> : ''}
      {/* 节点信息 */}
      {nodeModalVisible ? <NodeMsgModal {...nodeMsgModalProps} /> : ''}
      {/* 人工计算 */}
      {manualCalculationVisible ? <SpecialCalculationModal {...manualCalculationProps} /> : ''}
      {/* 选择成本中心 */}
      {/* 抽屉筛选 */}
      <SettleQuery {...settleQueryProps} />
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
      <ProTable
        className={styles.proTable}
        rowSelection={rowSelection}
        columns={columns}
        size="small"
        loading={loading}
        actionRef={tableRef}
        formRef={formRef}
        pagination={false}
        options={{ fullScreen: true, setting: false, density: false, search: false, reload: false }}
        bordered
        dataSource={tableData}
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        headerTitle={
          isOperate ? (
            ''
          ) : (
            <LeftStatusAction
              onSapSave={handleSapSave}
              isCWBCheck={isCWBCheck}
              isZHBCheck={isZHBCheck}
              selectedRows={selectedRows}
              isRegion={true}
              isOperate={isOperate}
              paymentFlag={paymentFlag}
              setPaymentFlag={setPaymentFlag}
              from="regionCarrier"
              fromType="regionFeedCarrier"
              refreshData={refreshData}
              bizType="饲料"
              filterAbnormal={filterAbnormal}
              abnormalStatus={abnormalStatus}
              orderTypeList={orderTypeList}
              getSubmitParams={getSubmitParams}
            />
          )
        }
        toolBarRender={() => [
          <RightNormalAction
            getSubmitParams={getSubmitParams}
            getQueryParams={getQueryParams}
            onDownLoadData={handleDownLoadData}
            ExportHandleDownLoadData={ExportHandleDownLoadData}
            setUploadModalVisible={setUploadModalVisible}
            exportLoading={exportLoading}
            exportLoadingDetail={exportLoadingDetail}
            fromType="regionFeedCarrier"
            isCWBCheck={isCWBCheck}
            isExportDetail={true}
            isZHBCheck={isZHBCheck}
            refreshData={refreshData}
            settleType={2}
            isOperate={isOperate}
            displayCol={regionCarrierFeedDisplayColumns}
            targetKeys={targetKeys}
            onTransferChange={onTransferChange}
            selectedRowKeys={selectedRowKeys}
          />,
        ]}
        rowKey="id"
        search={false}
        onSubmit={handleSubmit}
        onReset={handleReset}
        onRow={(record) => {
          return {
            // 鼠标移入行
            onMouseEnter: (event) => {
              if (isOperate) {
                setEditRowkey('');
                return;
              }
              if (isCWBCheck || isZHBCheck) {
                setEditRowkey(record.id);
              }
            },
            // 鼠标移出行
            onMouseLeave: (event) => {
              setEditRowkey('');
              handleMouseLeave(record);
            },
          };
        }}
        summary={() => {
          return totalRow?.length ? totalRows(totalRow[0]) : null;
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
export default forwardRef(FeedTable);
