/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 调度/运输单详情
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2024-12-26 10:33:57
 */
import { useState, useEffect, useRef } from 'react';
import { ApartmentOutlined, LeftOutlined, WarningOutlined } from '@ant-design/icons';
import { Space, Button, Modal, message, notification, Form, Tooltip } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import BasicMagFeed from './components/BasicMagFeed';
import BasicMsgCollapseFeed from './components/BasicMsgCollapseFeed';
import GoodsTableFeed from './components/GoodsTableFeed';
import DispatchIndex from './components/dispatch/Index';
import styles from './dispatchStyle.less';
import {
  createOrderSchedule,
  flexibleSchedule,
  flexibleScheduleEdit,
  getOrderDetailInfo,
  getTransportStatus,
  orderBack,
  queryGroupTransportGoods,
  temporaryTransfer,
  editBaseInfo,
  createSpecialOrderSchedule,
  checkAnotherOrderApi,
} from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import { history } from 'umi';
import moment from 'moment';
import {
  editOrder,
  cancelOrder,
  orderSchedule,
  editExceptionData,
  smsSend,
  checkCarCarrierDriverBatch,
} from '@/services/Logistics';
import { logisticsOrderStatusList, defaultOrderData } from '@/utils/common';
import ScheduleSuccess from '@/components/OrderDialog/ScheduleSuccess';
import EditOrder from '@/components/OrderDialog/EditOrder';
import { cloneDeep, divide, uniqBy } from 'lodash';
import { getAllLevelLoadingFactory } from '@/services/Common';
import DraggableModal from './components/DraggableModal';
import FlexibleSchedue from './components/FlexibleSchedue';
import { getAllDicts } from '@/services/System';
import MergeCarTable from './components/MergeCarTable';
import { getFullPath } from '@/utils/utils';
interface OrderStatusObjProps {
  orderStatus: any;
  dataStatus: string | number;
}

export default function DispatchPage(props: object) {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const { userName } = userInfo;
  // 获取当前用户角色
  const userRoles = sessionStorage.getItem('userRoles');
  // 是否特殊角色-运输业务部调度专员 ysywbddzy-sz，ysywbddzy-sl
  const specialRoles =
    userRoles &&
    userRoles
      ?.split(',')
      ?.some((val) =>
        ['ysywbddzy-sz', 'ysywbddzy-sl', 'zbgl', 'jnddqddjs', 'sddqddjs'].includes(val),
      );
  const { orderNo, from, focus, dispatcher, preOrderFlag, specialOrderFlag, anotherOrderFlag } = props.location.query; // url传递的参数
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [orderStatusObj, setOrderStatusObj] = useState<OrderStatusObjProps>({});
  const [dispatchSuccessVisible, setDispatchSuccessVisible] = useState(false); // 调度成功弹窗
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [messageLoading, setMessageLoading] = useState(false); // 发送短信loading
  const [messageParams, setMessageParams] = useState([]); // 发送短信入参
  const [allPigType, setAllPigType] = useState([]); // 所有生猪类型下拉
  const [allFeedType, setAllFeedType] = useState([]); // 所有饲料类型下拉
  const [scheduleConfirm, setScheduleConfirm] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [differentUser, setDifferentUser] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [draggableOpen, setDraggableOpen] = useState(false);
  const [orderBackConfirm, setOrderBackConfirm] = useState(false);
  const [hasGoodsInfo, setHasGoodsInfo] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [defaultBatchInfo, setDefaultBatchInfo] = useState(null);
  const [view, setView] = useState(false);
  const [loadingFarmDesc, setLoadingFarmDesc] = useState(null);
  const [unloadingFarmDesc, setUnloadingFarmDesc] = useState(null);
  const [changeCarOpen, setChangeCarOpen] = useState(false);
  const [fillLoading, setFillLoading] = useState<any>(false);
  const [carInfo, setCarInfo] = useState([]);
  const [isExists, setIsExists] = useState('0'); // 0 不存在运输单已完成并且信息已上传

  const [DialogObj, setDialogObj] = useState({
    msg: '',
    transportOrderNo: '',
    drivers: '',
    smsFlag: '',
    lastOrderNo: '',
    smsDataList: [],
  }); // 弹窗内容
  const plainOptions = ['装货送货点信息', '客户或联系方式', '货物信息', '路线节点信息'];
  const getOrderDetail = async (nextOrderNo?: undefined) => {
    setLoading(true);
    const result: any = await getOrderDetailInfo({ orderNo: nextOrderNo || orderNo });
    setLoading(false);
    // 饲料同步的预订单，补充信息时，指定位置获取焦点
    if (focus) {
      setTimeout(() => {
        // const baseMode = document.getElementById('baseMode');
        // baseMode?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document?.getElementById(focus);
        input?.focus();
      }, 0);
    }
    if (result.code !== 200) {
      message.error(result.msg);
      return;
    }

    // 是否可编辑
    const editable = (from != 'auditManage') && 
      (['1', '2', '4'].includes(result.data.orderInfo?.orderStatus) ||
      (result.data.orderInfo?.dataStatus == '2' && result.data?.orderInfo?.mergeStatus != 1) || specialOrderFlag == 1);

    result.data.orderInfo.belongRegionId = result.data.orderInfo?.deptNo;
    result.data.orderInfo.belongRegion = result.data.orderInfo?.deptName;
    if (result.data.orderInfo.loadingFarmId && !result.data.orderInfo.loadingFarmDesc) {
      const fullOption = getFullPath(allLevelLoadingFactory, result.data.orderInfo.loadingFarmId);
      fullOption?.shift();
      const path = fullOption?.reduce((a, b) => {
        return a + (a ? '/' : '') + b.label;
      }, '');
      result.data.orderInfo.loadingFarmDesc = path;
    }
    if (result.data.orderInfo.unloadingFarmId && !result.data.orderInfo.unloadingFarmDesc) {
      const fullOption = getFullPath(allLevelLoadingFactory, result.data.orderInfo.unloadingFarmId);
      fullOption?.shift();
      const path = fullOption?.reduce((a, b) => {
        return a + (a ? '/' : '') + b.label;
      }, '');

      result.data.orderInfo.unloadingFarmDesc = path;
    }

    // 特殊订单处理
    result.data.orderInfo.unloadingFarm =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingFarm;
    result.data.orderInfo.unloadingFarmDesc =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingFarmDesc;
    result.data.orderInfo.unloadingFarmId =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingFarmId;
    result.data.orderInfo.unloadingPlace =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingPlace;
    result.data.orderInfo.unloadingPointContact =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingPointContact;
    result.data.orderInfo.unloadingPointTelephone =
      preOrderFlag == 2 && specialOrderFlag == 1 ? '' : result.data.orderInfo.unloadingPointTelephone;
    result.data.orderGoods = result.data.orderGoods.map((item: any) => {
      return {
        ...item,
        goodsAvgWeight: preOrderFlag == 2 && specialOrderFlag == 1 ? 0 : item.goodsAvgWeight,
      };
    });

    if(specialOrderFlag == 1 && result.data.orderInfo.orderType != 1){
      result.data.orderVehicle = []
    }

    // 可编辑  且装货时间为空时 给默认值：当天早上6点
    if (editable) {
      const unloadingTime = result.data.orderInfo?.unloadingTime || ''; //卸货日期
      const defaultTime = unloadingTime
        ? moment(new Date(unloadingTime)).format('YYYY-MM-DD 06:00:00')
        : '';
      result.data.orderInfo.loadingTime = result.data.orderInfo.loadingTime || defaultTime;
      result.data.orderInfo.unloadingTime = result.data.orderInfo.loadingTime || defaultTime;
      // const loadingTime = result.data.orderInfo.loadingTime || defaultTime; //装货日期
      // // 装货时间在当前日期之前  就置空
      // if (moment(loadingTime) <= moment()) {
      //   result.data.orderInfo.loadingTime = '';
      // } else {
      //   result.data.orderInfo.loadingTime = loadingTime;
      // }
    }
    // 如果是未合并的预订单，则初始化一份车辆，节点默认数据
    if (
      [1, 2].includes(result.data.orderInfo?.preOrderFlag) &&
      result.data.orderInfo?.mergeStatus != 1
    ) {
      if (!result.data.orderNode?.length) result.data.orderNode = defaultOrderData.orderNode;
      if (!result.data.orderVehicle?.length)
        result.data.orderVehicle = defaultOrderData.orderVehicle;
    }
    if (result.data?.proOrderChange?.length) {
      notification.warning({
        message: (
          <a
            style={{ textDecoration: 'underline', fontSize: 14 }}
            onClick={() => setDraggableOpen(true)}
          >
            预订单发生变更，请查看变化情况
          </a>
        ),
        style: { fontSize: 14 },
        duration: null,
        placement: 'top',
        key: 'changeNotification',
        // top: 80,
      });
    }
    result.data.isOneToMultiUnload = result.data.orderInfo?.dispatchType == 3 ? true : false; //一车多卸 默认是不开启
    if (result.data.orderInfo.orderType == '2') {
      result.data.orderNode.forEach((val: any) => {
        if (val.orderNodeName === '洗消点') {
          val.nodeRequired = 1;
        }
      });
    }
    setOrderDetail(result.data);
    const dispatcher = result.data.orderInfo?.dispatcher;
    setDifferentUser(dispatcher !== userName);
    setOrderStatusObj({
      orderStatus: result.data.orderInfo?.orderStatus,
      dataStatus: result.data.orderInfo?.dataStatus,
    });
  };

  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    const orderNode = obj.orderNode;
    const orderInfo = obj.orderInfo;
    const orderType = obj.orderInfo.orderType; //1:饲料 其他猪只
    const orderVehicle = obj.orderVehicle; //车辆信息
    const kaiwuIndex = orderVehicle.findIndex((item) => item.manageCompanyCode == 100);
    let new_orderNode = defaultOrderData.orderNode;
    // 编辑的是节点数据
    if (key === 'orderNode') {
      new_orderNode = orderNode.map((item) => {
        if (item.orderNodeName === '洗消点') {
          return {
            ...item,
            nodeRequired: obj.orderInfo.orderType == '2' ? 1 : 0,
          };
        } else {
          return {
            ...item,
          };
        }
      });
    } else {
      // 饲料订单  开物物流 carrierId=100 不要采样点、洗消点
      // 饲料订单 非开物物流 只需要打钩装卸货点 且不需要码表
      // 猪只订单不变

      // 勾选指派承运商 并且选了开物物流的
      let carrierFlag = orderInfo.carrierFlag;
      let carrierId = orderInfo.carrierId;
      if (key === 'orderInfo') {
        carrierFlag = value.carrierFlag;
        carrierId = value.carrierId;
      }
      if (orderType == '1') {
        // 勾选指派承运商并且选了开物物流的  或者直接调度 从车辆信息里判断是否选择开物
        if (kaiwuIndex > -1 || (carrierFlag && carrierId == 100)) {
          new_orderNode = orderNode
            .filter((item) => !['采样点', '洗消点'].includes(item.orderNodeName))
            .map((item) => {
              // 起点、终点的货物不需要
              if (['1', '6'].includes(item.orderNodeCode)) {
                return {
                  ...item,
                  nodeRequired: 1,
                  timeRequired: 1,
                  addressRequired: 1,
                  orderGoodsRequired: 0,
                  attachmentRequired: 1,
                  mileageRequired: 1,
                };
              } else {
                return {
                  ...item,
                  nodeRequired: 1,
                  timeRequired: 1,
                  addressRequired: 1,
                  orderGoodsRequired: 1,
                  attachmentRequired: 1,
                  mileageRequired: 1,
                };
              }
            });
        } else {
          new_orderNode = defaultOrderData.orderNode.map((item) => {
            if (['4', '5'].includes(item.orderNodeCode)) {
              return {
                ...item,
                nodeRequired: 1,
                timeRequired: 1,
                addressRequired: 1,
                orderGoodsRequired: 1,
                attachmentRequired: 1,
                mileageRequired: 0,
              };
            } else {
              return {
                ...item,
                nodeRequired: 0,
                timeRequired: 0,
                addressRequired: 0,
                orderGoodsRequired: 0,
                attachmentRequired: 0,
                mileageRequired: 0,
              };
            }
          });
        }
      } else {
        new_orderNode = orderNode.map((item) => {
          if (item.orderNodeName === '洗消点') {
            return {
              ...item,
              nodeRequired: 1,
            };
          } else {
            return {
              ...item,
            };
          }
        });

        // new_orderNode = defaultOrderData.orderNode.map((item) => {
        //   if (item.orderNodeName === '洗消点') {
        //     return {
        //       ...item,
        //       nodeRequired: 1,
        //     };
        //   } else {
        //     return {
        //       ...item,
        //     };
        //   }
        // });
      }
    }

    setOrderDetail({
      ...obj,
      orderNode: new_orderNode,
    });
  };
  // const updateData = (value: any, key: any) => {
  //   const obj = { ...orderDetail, [key]: value };
  //   if (obj.orderInfo.orderType == '2') {
  //     obj.orderNode.forEach((val: any) => {
  //       if (val.orderNodeName === '洗消点') {
  //         val.nodeRequired = 1;
  //       }
  //     });
  //   }
  //   setOrderDetail(obj);
  // };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { goods_type_pig = [], goods_type_feed = [] } = allDicts;
    setAllPigType(goods_type_pig);
    setAllFeedType(goods_type_feed);
  };
  useEffect(() => {
    getListByDict();
    getOrderDetail();
    getAllFactory();
    window.scrollTo({ top: 0 }); // 勿删
    getAllDicts().then((res: any) => {
      if (res.code == 200) {
        const { data = {} } = res;
        localStorage.setItem('allDicts', JSON.stringify(data));
      }
    });
    // 监听页面卸载，关闭通知
    return () => {
      notification?.close('changeNotification');
    };
  }, []);
  useEffect(() => {
    if (dispatcher) {
      getOrderDetail(orderNo);
    }
    return () => {};
  }, [dispatcher, orderNo]);
  const updateOrderDetail = (val: any) => {
    setOrderDetail({
      ...orderDetail,
      ...val,
    });
  };
  const orderDetailProps = {
    orderStatusObj,
    updateOrderDetail,
    detailInfo: orderDetail || {},
    updateData,
    editable:
      (from != 'auditManage') && (['1', '2', '4'].includes(orderStatusObj.orderStatus) ||
      (orderStatusObj.dataStatus == '2' && orderDetail?.orderInfo?.mergeStatus != 1) || specialOrderFlag == 1),
    from,
    allLevelLoadingFactory,
    specialRoles,
    focus,
    specialOrderFlag,
  };
  const getLoadingFarmOptions = (options) => {
    options?.shift();
    const str = options?.reduce((a: any, b: any) => {
      return a + (a ? '/' : '') + b.label;
    }, '');
    setLoadingFarmDesc(str);
  };
  const getUnloadingFarmOptions = (options) => {
    options?.shift();
    const str = options?.reduce((a: any, b: any) => {
      return a + (a ? '/' : '') + b.label;
    }, '');
    setUnloadingFarmDesc(str);
  };
  const basicProps = {
    ...orderDetailProps,
    getLoadingFarmOptions,
    getUnloadingFarmOptions,
    allPigType,
    allFeedType,
    orderStatusObj,
  };
  const goodsProps = {
    ...orderDetailProps,
    allPigType,
    allFeedType,
  };
  const handleParams = (obj: any) => {
    const params = cloneDeep(obj);
    if (params?.orderInfo?.loadingFarmId?.includes('_add')) {
      params.orderInfo.loadingFarmId = '-1';
    }
    if (params?.orderInfo?.unloadingFarmId?.includes('_add')) {
      params.orderInfo.unloadingFarmId = '-1';
    }
    if (
      loadingFarmDesc &&
      loadingFarmDesc !== params.orderInfo.loadingFarmDesc &&
      loadingFarmDesc.includes(params.orderInfo.loadingFarm)
    ) {
      params.orderInfo.loadingFarmDesc = loadingFarmDesc;
    }
    if (
      unloadingFarmDesc &&
      unloadingFarmDesc !== params.orderInfo.unloadingFarmDesc &&
      unloadingFarmDesc.includes(params.orderInfo.unloadingFarm)
    ) {
      params.orderInfo.unloadingFarmDesc = unloadingFarmDesc;
    }
    params.orderNode = params?.orderNode?.map((val: any) => {
      if (val.id?.toString().includes('_add_')) val.id = null;
      let nodeType;
      if (['起点', '采样点', '洗消点', '终点'].includes(val.orderNodeName)) {
        nodeType = '0';
      } else if (val.orderNodeName === '装货点') {
        nodeType = '1';
      } else if (val.orderNodeName === '卸货点') {
        nodeType = '2';
      }
      return {
        ...val,
        id: val.id?.toString().includes('_add_') ? null : val.id,
        orderNodeCode: val.orderNodeCode?.includes('_add') ? '-1' : val.orderNodeCode,
        nodeType: val.nodeType ?? nodeType,
      };
    });
    return params;
  };
  // 修改订单
  const handleEditOrder = async () => {
    try {
      setLoading(true);
      const params = handleParams(orderDetail);
      const result: any = await editOrder(params);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList: any = uniqBy(result.data?.smsParams, 'driverName');
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单修改成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
          smsDataList,
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单修改成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
        lastOrderNo,
        smsDataList,
      });
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err?.msg || err);
    }
  };
  // 修改异常
  const handleEditAbnomalOrder = async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      setLoading(true);
      const params = handleParams(orderDetail);
      const result: any = await editExceptionData(params);
      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList: any = uniqBy(result.data?.smsParams, 'driverName');
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单修改成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
          smsDataList,
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单修改成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
        lastOrderNo,
        smsDataList,
      });
      setEditSuccessVisible(true);
    } catch (err) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 取消订单
  const cancelEditOrder = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const result: any = await cancelOrder({ orderNo });
      setLoading(false);
      if (result.code !== 200) {
        const idx = result.msg.indexOf('<br>');
        message.error(idx > -1 ? result.msg.substr(0, idx) : result.msg);
        return;
      }
      const smsDataList: any = uniqBy(result.data?.smsParams, 'driverName');
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '订单取消成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
          smsDataList,
        });
        setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '订单取消成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
        lastOrderNo,
        smsDataList,
      });
      setEditSuccessVisible(true);
    } catch (err: any) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  // 调度安排
  const handleOrderSchedule = async () => {
    try {
      setLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const params = handleParams(orderDetail);
      params.anotherOrderFlag = anotherOrderFlag ? true : undefined
      let result: any = null;

      // 特殊订单的调度---相当于创建订单
      if (preOrderFlag == 2) {
        result = await createSpecialOrderSchedule({
          ...params,
          orderInfo: {
            ...params.orderInfo,
            preOrderFlag,
            specialOrderFlag,
          },
        });
      } else {
        // 一车多卸，一车多派的订单取消再调度时，需要去重车辆信息
        params.orderVehicle = uniqBy(params.orderVehicle, 'carNo');
        result = await orderSchedule(params);
      }

      setLoading(false);
      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const smsDataList: any = uniqBy(result.data?.smsParams, 'driverName');
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: '调度成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
          smsDataList,
        });
        setDispatchSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: '调度成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
        lastOrderNo,
        smsDataList,
      });

      setDispatchSuccessVisible(true);
    } catch (err: any) {
      setLoading(false);
      message.error(err?.msg || err);
    }
  };
  // 订单拆分调度安排确认
  const splitOk = async (query: any) => {
    try {
      setConfirmLoading(true);
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      // carrierForm && (await carrierForm.validateFields());
      const params = handleParams(query);
      const isDispatch = ['1', '4'].includes(orderStatusObj.orderStatus);
      const result: any = isDispatch
        ? await flexibleSchedule(params)
        : await flexibleScheduleEdit(params);
      setConfirmLoading(false);
      if (result.code !== 200) {
        const idx = result.msg.indexOf('<br>');
        message.error(idx > -1 ? result.msg.substr(0, idx) : result.msg);
        return;
      }
      setIsModalOpen(false);
      const smsDataList: any = uniqBy(result.data?.smsParams, 'driverName');
      const lastOrderNo = result.data?.lastOrderNo;
      if (!smsDataList || smsDataList.length == 0) {
        setDialogObj({
          msg: isDispatch ? '调度成功' : '订单修改成功',
          transportOrderNo: '',
          drivers: '',
          smsFlag: 'N',
          lastOrderNo,
          smsDataList,
        });
        isDispatch ? setDispatchSuccessVisible(true) : setEditSuccessVisible(true);
        return;
      }
      setMessageParams(smsDataList);
      const transportOrderNoStr = smsDataList
        .map((item: { transportOrderNo: any }) => item.transportOrderNo)
        .toString();
      const driversStr = smsDataList
        .map((item: any) => {
          return item.driverName + `（${item.telephone}）`;
        })
        .toString();
      setDialogObj({
        msg: isDispatch ? '调度成功' : '订单修改成功',
        transportOrderNo: transportOrderNoStr,
        drivers: driversStr,
        smsFlag: result.data.smsFlag,
        lastOrderNo,
        smsDataList,
      });

      isDispatch ? setDispatchSuccessVisible(true) : setEditSuccessVisible(true);
    } catch (err: any) {
      setConfirmLoading(false);
      message.error(err?.msg || err);
    }
  };
  // 订单拆分调度安排
  const handleOrderSplitSchedule = async (query: any) => {
    try {
      setConfirmLoading(true);
      const { data }: any = await getTransportStatus({ orderNo });
      setConfirmLoading(false);
      if (data?.isExists == '1') {
        Modal.confirm({
          content: `当前单据司机已上传运输数据，将取消原运输单，生成新运输单，请确认是否修改！！！`,
          okText: '确认',
          cancelText: '取消',
          centered: true,
          onOk: () => {
            splitOk(query);
          },
        });
        return;
      }
      splitOk(query);
    } catch (err: any) {
      setConfirmLoading(false);
      message.error(err?.msg || err);
    }
  };
  // 发送短信
  const sendMsg = (params?: any) => {
    setMessageLoading(true);
    // smsSend(messageParams)
    const new_messageParams = params?.map((it: any) => {
      return {
        ...it,
        changeInfo: '暂时不用',
      };
    });
    smsSend(new_messageParams)
      .then((res: any) => {
        setMessageLoading(false);
        setEditSuccessVisible(false);
        setDispatchSuccessVisible(false);
        getOrderDetail();
        if (res.code == 200) {
          message.success('短信发送成功');
        } else {
          message.error(res.msg);
        }
      })
      .catch((err) => {
        console.log(err);
        message.error(err.msg);
        setMessageLoading(false);
        setEditSuccessVisible(false);
      });
  };
  const validateData = () => {
    const { isOneToMultiUnload, oneToMultiUnloadList } = orderDetail;

    const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
    return new Promise<void>((resolve, reject) => {
      const { orderVehicle, orderInfo, orderGoods, orderNode } = orderDetail;
      if (!orderVehicle.length) {
        return reject('请添加车辆信息');
      }
      orderVehicle.forEach((ele: any) => {
        if (!(ele.carNo && ele.carrierName && ele.driverName && ele.telephone)) {
          return reject('车辆重新选择或者更新数据');
        }
        if (!phoneReg.test(ele.telephone)) {
          return reject('车辆信息中联系方式格式不对');
        }
        if (ele.isEditing) {
          return reject('请保存车辆信息');
        }
      });

      // 生猪类运输订单以及天邦自营车辆需要判断起点和终点的时间、地点和里程是否勾选
      // 生猪转运运输订单洗消点必选
      const requireNode = orderNode.some((val: any) => {
        if (
          orderVehicle.some((it: any) => it.carAttributeCode == '2') &&
          ['起点', '终点'].includes(val.orderNodeName) &&
          (val.timeRequired != '1' || val.mileageRequired != '1' || val.addressRequired != '1')
        ) {
          return true;
        } else if (
          val.orderNodeName == '洗消点' &&
          orderInfo.orderType == '2' &&
          (val.timeRequired != '1' ||
            val.mileageRequired != '1' ||
            val.addressRequired != '1' ||
            val.orderGoodsRequired != '1' ||
            val.attachmentRequired != '1')
        ) {
          return true;
        } else {
          return false;
        }
      });
      if (requireNode) {
        return reject('请勾选起点，终点或洗消点中的必选项');
      }
      const noNodeName = orderNode.some((val: any) => !val.orderNodeName);
      if (noNodeName) reject('请填写运输节点或删除未填写节点');
      // 开启一车多卸 校验多个运输单信息
      if (isOneToMultiUnload) {
        const new_oneToMultiUnloadList = oneToMultiUnloadList.filter(
          (it: any) =>
            !(
              it.transportOrder.loadingFarmId &&
              it.transportOrder.unloadingFarmId &&
              it.transportOrder.loadingTime &&
              it.transportOrder.loadingPlace &&
              it.transportOrder.loadingPointContact &&
              it.transportOrder.loadingPointTelephone &&
              it.transportOrder.unloadingPlace &&
              it.transportOrder.unloadingPointContact &&
              it.transportOrder.unloadingPointTelephone &&
              it.transportOrder.freightAttribution &&
              it.transportOrder.urgentStatus &&
              it.transportOrder.orderType
            ),
        );
        if (new_oneToMultiUnloadList.length) {
          return reject('基础信息不全');
        }
        const special_oneToMultiUnloadList = oneToMultiUnloadList.filter(
          (it: any) => specialRoles && !it.transportOrder.belongRegionId,
        );
        if (special_oneToMultiUnloadList.length) {
          return reject('基础信息不全');
        }
        // 验证号码
        const phone_oneToMultiUnloadList = oneToMultiUnloadList.filter(
          (it: any) =>
            !phoneReg.test(it.transportOrder.loadingPointTelephone) ||
            !phoneReg.test(it.transportOrder.unloadingPointTelephone),
        );
        if (phone_oneToMultiUnloadList.length) {
          return reject('装货点或卸货点联系方式格式不对');
        }
        const orderGoodsArr = oneToMultiUnloadList
          .map((it) => it.transportGoods)
          .reduce(function (a, b) {
            return a.concat(b);
          });
        // 验证货物
        const new_orderGoods = orderGoodsArr.filter(
          (it: any) => !(it.goodsType && it.goodsNumber && it.goodsAvgWeight),
        );
        if (new_orderGoods.length) {
          return reject('货物信息不完善');
        }
        resolve(true);
      } else {
        if (
          !(
            orderInfo.loadingFarmId &&
            orderInfo.unloadingFarmId &&
            orderInfo.loadingTime &&
            orderInfo.loadingPlace &&
            orderInfo.loadingPointContact &&
            orderInfo.loadingPointTelephone &&
            orderInfo.unloadingPlace &&
            orderInfo.unloadingPointContact &&
            orderInfo.unloadingPointTelephone &&
            orderInfo.freightAttribution &&
            orderInfo.urgentStatus &&
            orderInfo.orderType
          )
        ) {
          return reject('基础信息不全');
        }
        if (specialRoles && !orderInfo.belongRegionId) {
          return reject('基础信息不全');
        }
        if (
          !phoneReg.test(orderInfo.loadingPointTelephone) ||
          !phoneReg.test(orderInfo.unloadingPointTelephone)
        ) {
          return reject('装货点或卸货点联系方式格式不对');
        }

        orderGoods.forEach((ele: any) => {
          if (!(ele.goodsType && ele.goodsNumber && ele.goodsAvgWeight)) {
            return reject('货物信息不全');
          }
        });
        resolve(true);
      }
    });
  };
  // 获取运输单状态
  const getTransStatus = () => {
    getTransportStatus({ orderNo }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        return;
      }
      setIsExists(res.data.isExists);
    });
  };
  const confirm = async (type: string) => {
    if (type === 'cancel') {
      getTransStatus();
      setCancelConfirm(true);
      return;
    }
    const params = orderDetail.orderVehicle;
    // uniqBy(orderDetail.orderVehicle, 'carNo')
    const checkResult: any = await checkCarCarrierDriverBatch(params);
    let isOk = false;
    if (checkResult.code == 500) {
      if (checkResult.msg === '001') {
        Modal.warning({
          title: '操作提示',
          content: (
            <>
              <span>当前订单中车辆及其关联信息发生变更，或未通过审核，</span>
              <span style={{ color: 'red' }}>请再次核对信息，这些会影响结算结果。</span>
              <br />
              <span style={{ color: 'red' }}>当前不可提交，请知悉！</span>
            </>
          ),
        });
        return;
      }
      if (checkResult.msg === '002') {
        Modal.confirm({
          title: '操作提示',
          icon: <ExclamationCircleOutlined />,
          content: (
            <>
              <span>
                当前调度选择<b style={{ color: 'red' }}>车辆合作有效期已过</b>
                ，请确认是否继续使用。如已续约，请及时更新承运商或车辆合作有效期！！！
              </span>
            </>
          ),
          okText: '知道了',
          cancelText: '继续操作',
          onOk: () => {
            isOk = false;
            return;
          },
          onCancel: () => {
            handleGoOn(type);
          },
        });
      }
    } else {
      isOk = true;
    }
    if (isOk) {
      handleGoOn(type);
    }
  };
  // 接上一步继续操作
  const handleGoOn = (type: string) => {
    if (type === 'schedule') {
      // if (moment(orderDetail?.orderInfo?.loadingTime) <= moment()) {
      //   message.error('装货时间需晚于调度时间，请重新选择装货时间');
      //   updateData({ ...orderDetail.orderInfo, loadingTime: '' }, 'orderInfo');
      //   return;
      // }
      setScheduleConfirm(true);
      return;
    }
    if (type === 'orderSplit') {
      // if (moment(orderDetail?.orderInfo?.loadingTime) <= moment()) {
      //   message.error('装货时间需晚于调度时间，请重新选择装货时间');
      //   updateData({ ...orderDetail.orderInfo, loadingTime: '' }, 'orderInfo');
      //   return;
      // }
      setView(false);
      setDefaultBatchInfo(null);
      setIsModalOpen(true);
      return;
    }
    if (['1', '2'].includes(String(orderDetail?.orderInfo?.dispatchType))) {
      setView(false);
      setDefaultBatchInfo(null);
      viewMoreToMore(false);
      return;
    }
    Modal.confirm({
      content: `确认修改订单吗？`,
      okText: '确认',
      cancelText: '取消',
      centered: true,
      onOk: () => {
        orderStatusObj.dataStatus == 1 ? handleEditOrder() : handleEditAbnomalOrder();
      },
    });
  };
  // 确认回退订单
  const orderBackOk = () => {
    setOrderBackConfirm(false);
    setLoading(true);
    orderBack([orderNo])
      .then((res: any) => {
        if (res.code == 200) {
          message.success('回退订单成功');
          history.go(-1);
        } else {
          message.error(res.msg || '回退订单失败');
        }
      })
      .finally(() => setLoading(false));
  };
  // 确认订单调度
  const scheduleOk = () => {
    if (orderStatusObj.orderStatus == '1') {
      const newOrderNode = orderDetail.orderNode;
      newOrderNode.forEach((item) => {
        if (item.nodeRequired == '1') {
          item.timeRequired === null && (item.timeRequired = 1);
          item.addressRequired === null && (item.addressRequired = 1);
          item.attachmentRequired === null && (item.attachmentRequired = 1);
          item.mileageRequired === null && (item.mileageRequired = 1);
        }
        if ((item.orderNodeCode == '4' || item.orderNodeCode == '5') && item.nodeRequired == '1') {
          item.orderGoodsRequired === null && (item.orderGoodsRequired = 1);
        }
      });
      updateData(newOrderNode, 'orderNode');
    }
    handleOrderSchedule();
    setScheduleConfirm(false);
  };
  // 取消订单调度
  const scheduleCancel = () => {
    setScheduleConfirm(false);
  };
  // 确认取消订单
  const cancelOk = () => {
    cancelEditOrder();
    setCancelConfirm(false);
  };
  // 取消取消
  const cancelCancel = () => {
    setCancelConfirm(false);
  };
  const viewMoreToMore = (isView) => {
    isView ? setViewLoading(true) : setEditLoading(true);
    queryGroupTransportGoods({ orderNo })
      .then((res: any) => {
        if (res.code == 200) {
          const result = res.rows || [];
          result.forEach((ele: any, idx: any) => {
            ele.orderGoods = ele.orderGoods.map((val: any) => {
              return {
                ...val,
                loopNo: idx + 1,
              };
            });
          });
          setDefaultBatchInfo(result);
          setIsModalOpen(true);
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => {
        isView ? setViewLoading(false) : setEditLoading(false);
      });
  };
  const validateDataBeforeSchedule = () => {
    const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
    return new Promise<void>((resolve, reject) => {
      const { orderInfo, orderGoods, orderNode } = orderDetail;
      const { carrierFlag, carrierId } = orderInfo;
      if (carrierFlag && !carrierId) {
        return reject('请选择承运商');
      }
      // 生猪类运输订单以及天邦自营车辆需要判断起点和终点的时间、地点和里程是否勾选
      // 生猪转运运输订单洗消点必选
      const requireNode = orderNode.some((val: any) => {
        if (
          val.orderNodeName == '洗消点' &&
          orderInfo.orderType == '2' &&
          (val.timeRequired != '1' ||
            val.mileageRequired != '1' ||
            val.addressRequired != '1' ||
            val.orderGoodsRequired != '1' ||
            val.attachmentRequired != '1')
        ) {
          return true;
        } else {
          return false;
        }
      });
      if (requireNode) {
        return reject('请勾选起点，终点或洗消点中的必选项');
      }
      const noNodeName = orderNode.some((val: any) => !val.orderNodeName);
      if (noNodeName) reject('请填写运输节点或删除未填写节点');
      if (
        !(
          orderInfo.loadingFarmId &&
          orderInfo.unloadingFarmId &&
          orderInfo.loadingTime &&
          orderInfo.loadingPlace &&
          orderInfo.loadingPointContact &&
          orderInfo.loadingPointTelephone &&
          orderInfo.unloadingPlace &&
          orderInfo.unloadingPointContact &&
          orderInfo.unloadingPointTelephone &&
          orderInfo.freightAttribution &&
          orderInfo.urgentStatus &&
          orderInfo.orderType
        )
      ) {
        return reject('基础信息不全');
      }
      if (specialRoles && !orderInfo.belongRegionId) {
        return reject('基础信息不全');
      }
      if (
        !phoneReg.test(orderInfo.loadingPointTelephone) ||
        !phoneReg.test(orderInfo.unloadingPointTelephone)
      ) {
        return reject('装货点或卸货点联系方式格式不对');
      }

      orderGoods.forEach((ele: any) => {
        if (!(ele.goodsType && ele.goodsNumber && ele.goodsAvgWeight)) {
          return reject('货物信息不全');
        }
      });
      resolve(true);
    });
  };
  // 指派承运商-确认订单
  const handleEditBaseInfo = async () => {
    try {
      await validateDataBeforeSchedule();
      const { orderInfo, orderGoods, orderNode } = orderDetail;

      const params = {
        orderInfo,
        orderGoods,
        orderNode,
      };
      Modal.confirm({
        title: `确认指派该承运商吗？`,
        content: '支持订单修改并指派承运商',
        okText: '确认',
        cancelText: '取消',
        centered: true,
        onOk: () => {
          editBaseInfo({ ...params }).then((res: any) => {
            if (res.code !== 200) {
              message.error(res.msg || '确认订单失败');
              return;
            }
            message.success('确认订单成功');
            history.push({
              pathname: '/logistics/order/list',
              query: {},
            });
          });
        },
      });
    } catch (error) {
      message.error(error);
    }
  };
  const preSubmit = async (type: string) => {
    try {
      type !== 'cancel' && (await validateData());
      confirm(type);
    } catch (error) {
      message.error(error);
    }
  };
  const toTransportOrder = () => {
    history.push({
      pathname: '/logistics/transportOrder',
      query: {},
    });
  };
  const toTransportOrderDetail = (transportOrderNo: any) => {
    history.push({
      pathname: '/logistics/transportOrder/transportOrderDetail',
      query: { transportOrderNo, from: 'transportOrder' },
    });
  };
  const checkChange = (checkedValues: any) => {
    const messageParamsCopy = [...messageParams];
    messageParamsCopy.forEach((val) => {
      val.changeInfo = checkedValues.join('-');
    });
    setMessageParams(messageParamsCopy);
  };
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  const onFillFinish = (values: any) => {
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
        // setFillLoading(true);
        let params: any = [];
        orderVehicle.forEach((el) => {
          // const exist = orderDetail.orderVehicle.some(
          //   (val) => val.carNo + val.transportOrderNo == el.carNo + el.transportOrderNo,
          // );
          
          // if (exist) return;
          if (['1', '3'].includes(String(orderDetail.orderInfo.dispatchType))) {
            params = orderDetail.orderVehicle.map((val) => {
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
        setFillLoading(true);
        console.log('onFillFinish......params');
        console.log(JSON.stringify(params));
        console.log('onFillFinish......params');
        temporaryTransfer(params)
          .then((res: any) => {
            if (res.code == 200) {
              message.success('临时换车成功');
              setChangeCarOpen(false);
              getOrderDetail();
            } else {
              const idx = res.msg.indexOf('<br>');
              message.error(idx > -1 ? res.msg.substr(0, idx) : res.msg);
            }
          })
          .finally(() => {
            setFillLoading(false);
          });
      },
    });
  };
  const scheduleSuccessParams = {
    dispatchType: orderDetail?.orderInfo?.dispatchType,
    dispatchSuccessVisible,
    DialogObj,
    setDispatchSuccessVisible,
    toTransportOrderDetail,
    getOrderDetail,
    toTransportOrder,
  };
  const editOrderParams = {
    dispatchType: orderDetail?.orderInfo?.dispatchType,
    editSuccessVisible,
    messageLoading,
    DialogObj,
    plainOptions,
    setEditSuccessVisible,
    toTransportOrderDetail,
    getOrderDetail,
    toTransportOrder,
    sendMsg,
    checkChange,
  };
  const flexibleSchedueProps = {
    isModalOpen,
    setIsModalOpen,
    orderDetail,
    goodsProps,
    confirmLoading,
    handleOrderSplitSchedule,
    defaultBatchInfo,
    setDefaultBatchInfo,
    disabled: view,
    allLevelLoadingFactory,
  };
  const info = () => {
    Modal.info({
      title: '货物信息提醒',
      content: (
        <div>
          <p>请每一类货物单独一行进行维护，避免后续结算单显示异常</p>
        </div>
      ),
      onOk() {},
    });
  };
  return (
    <>
      <div className={styles.dispatchWarp}>
        <Loading show={loading} tip="加载中" />
        <DraggableModal
          detailInfo={orderDetail}
          draggableOpen={draggableOpen}
          setDraggableOpen={setDraggableOpen}
        />
        <Space align="baseline" className={styles.pageHeader}>
          <div
            onClick={() => {
              history.go(-1);
            }}
          >
            <LeftOutlined />
            订单&调度详情：{orderNo}&nbsp;
            {orderDetail?.orderInfo?.preOrderRelList?.length ? (
              <Tooltip
                title={() => (
                  <>
                    <div>关联预订单：</div>
                    {orderDetail?.orderInfo?.preOrderRelList?.map((val: any) => {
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
            ) : null}
            （
            <span style={{ color: '#1890ff' }}>
              {logisticsOrderStatusList[orderStatusObj.orderStatus]}
            </span>
            ）
          </div>
        </Space>

        {/* 基础信息 */}
        <BasicMagFeed {...basicProps} />
        
        {/* 调度信息 */}
        {Object.keys(orderStatusObj || {}).length > 0 ? (
          <DispatchIndex {...orderDetailProps} />
        ) : (
          <></>
        )}


        {/* 货物信息 */}
        <GoodsTableFeed {...goodsProps} />

        {/* 一车多卸基础信息 */}
        {orderDetail?.isOneToMultiUnload && ['1', '4'].includes(orderStatusObj.orderStatus) ? (
          <BasicMsgCollapseFeed {...basicProps} />
        ) : (
          ''
        )}

        {/* 按钮组 */}
        <Space size={20} className={styles.btnGroup}>
          {/* 不能是特殊订单 */}
          {/* {orderDetail?.backOrder == 1 && preOrderFlag != 2 ? ( */}
          { from == 'auditManage' ? null : 
            <>{orderDetail?.backOrder == 1 ? (
            <Button
              type="primary"
              onClick={() => {
                setOrderBackConfirm(true);
              }}
            >
              撤销合单
            </Button>
          ) : null}
          {(orderStatusObj.orderStatus == 4 && 
            orderDetail?.orderInfo?.orderType && 
            orderDetail?.orderInfo?.orderType != 1 &&
            !anotherOrderFlag
          ) ? (
            <Button
              type="primary"
              onClick={() => {
                // preSubmit('schedule');
                checkAnotherOrderApi({orderNo}).then(res => {
                  if(res.code == 200){
                    history.push({
                      pathname: '/logistics/order/anotherorder',
                      query: { orderNo, from: 'orderList', preOrderFlag: 2, anotherOrderFlag: true },
                    });
                  }else{
                    message.error(res.msg);
                  }
                })
              }}
            >
              再来一单
            </Button>
          ) : null}
          {['1', '4'].includes(orderStatusObj.orderStatus) &&
          !orderDetail?.orderInfo?.carrierFlag &&
          preOrderFlag != 2 ? (
            <Button
              type="primary"
              onClick={() => {
                preSubmit('orderSplit');
              }}
              disabled={orderDetail?.isOneToMultiUnload} //开启一车多卸 禁用订单拆分
            >
              订单拆分
            </Button>
          ) : null}
          {orderStatusObj.orderStatus &&
          !['1', '4'].includes(orderStatusObj.orderStatus) &&
          ['1', '2', '3'].includes(String(orderDetail?.orderInfo?.dispatchType)) &&
          preOrderFlag != 2 ? (
            <Button
              type="primary"
              loading={viewLoading}
              onClick={() => {
                setView(true);
                viewMoreToMore(true);
              }}
            >
              查看多车多派
            </Button>
          ) : null}
          {orderStatusObj.orderStatus == '2' && preOrderFlag != 2 ? (
            <Button
              type="primary"
              onClick={() => {
                console.log('临时换车......');
                console.log(JSON.stringify(orderDetail))
                console.log('临时换车......');
                setChangeCarOpen(true);
              }}
            >
              临时换车
            </Button>
          ) : null}
          {/* 判断状态且未指派承运商 或者特殊订单 */}
          {(['1', '4'].includes(orderStatusObj.orderStatus) &&
            !orderDetail?.orderInfo?.carrierFlag) ||
          preOrderFlag == 2 ? (
            <Button
              type="primary"
              onClick={() => {
                preSubmit('schedule');
              }}
            >
              订单调度
            </Button>
          ) : null}
          {((!orderStatusObj.orderStatus && orderDetail?.orderInfo?.mergeStatus != 1) ||
            orderStatusObj.orderStatus == 2) &&
          orderDetail?.orderInfo?.dispatchType != 3 &&
          preOrderFlag != 2 ? (
            <Button
              type="primary"
              loading={editLoading}
              onClick={() => {
                preSubmit('edit');
              }}
            >
              修改订单
            </Button>
          ) : null}
          {['1', '4'].includes(orderStatusObj.orderStatus) &&
          orderDetail?.orderInfo?.carrierFlag &&
          preOrderFlag != 2 ? (
            <Button type="primary" onClick={handleEditBaseInfo}>
              确认订单
            </Button>
          ) : null}
          {['1', '2'].includes(orderStatusObj.orderStatus) && preOrderFlag != 2 ? (
            <Button
              type="primary"
              onClick={() => {
                preSubmit('cancel');
              }}
            >
              取消订单
            </Button>
          ) : null}
          </>}
          <Button
            type="primary"
            onClick={() => {
              history.go(-1);
            }}
          >
            返回
          </Button>
        </Space>
        {/* 灵活调度弹窗 */}
        <FlexibleSchedue {...flexibleSchedueProps} />
        {/* 调度成功弹窗 */}
        <ScheduleSuccess {...scheduleSuccessParams} />
        {/* 修改订单/取消订单弹窗 */}
        {editSuccessVisible ? <EditOrder {...editOrderParams} /> : ''}
        {/* 回退订单确认弹窗 */}
        <Modal
          title="确认撤销合单"
          centered
          visible={orderBackConfirm}
          onOk={orderBackOk}
          onCancel={() => setOrderBackConfirm(false)}
        >
          <p>预订单将回退至合单前的状态，当前订单将失效。</p>
          <p>原合并的预订单回退到合单前状态，可重新合单。</p>
          <p>确认请点击【确认】，若误操作请【取消】！</p>
        </Modal>
        <Modal
          title="确认订单调度"
          centered
          visible={scheduleConfirm}
          onOk={scheduleOk}
          onCancel={scheduleCancel}
        >
          <p>
            请确认订单信息、货物信息和车辆信息、运费归属、装卸货场等关键信息，确认后将生成对应运输单。
          </p>
          <p>确认请点击【确认】，若误操作请【取消】！</p>
        </Modal>
        <Modal
          title="确认取消订单"
          centered
          visible={cancelConfirm}
          onOk={cancelOk}
          onCancel={cancelCancel}
        >
          <p>
            取消订单后，关联的运输单将同时取消，不可编辑且不生成结算单。请确保操作订单【
            <span style={{ color: '#00a1ff' }}>{orderNo}</span>】。
          </p>
          {differentUser ? (
            <p>
              当前订单创建人为【
              <span style={{ color: 'red' }}>
                {orderDetail?.orderInfo?.dispatcherName}-{orderDetail?.orderInfo?.dispatcher}
              </span>
              】。
            </p>
          ) : (
            ''
          )}
          {isExists == '1' ? (
            <p style={{ color: 'rgba(183,0,59,1)' }}>
              <WarningOutlined />
              &nbsp;当前单据司机已上传运输数据，请确认是否取消！！！
            </p>
          ) : null}
          <p>请再次核对是否取消，确认请点击【确认】，若误操作请【取消】！</p>
        </Modal>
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
          <Form name="basic" onFinish={onFillFinish} autoComplete="off">
            <Form.Item label="" name="orderVehicle">
              {/* 车辆编辑 */}
              <MergeCarTable dateSource={orderDetail?.orderVehicle} onChange={onCarChange} />
            </Form.Item>
            <div style={{ color: 'rgb(226, 23, 23)', marginBottom: 24 }}>
              *注意：换车以后，原车辆的运输单会自动变为【已取消】，即不再进行费用结算，请知悉！
            </div>
            <Form.Item style={{ textAlign: 'center' }}>
              <Space>
                <Button onClick={() => setChangeCarOpen(false)}>取消</Button>
                <Button type="primary" htmlType="submit" loading={fillLoading}>
                  确认
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </>
  );
}
