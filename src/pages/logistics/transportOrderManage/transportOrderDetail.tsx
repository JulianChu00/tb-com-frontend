/* eslint-disable @typescript-eslint/no-unused-expressions */
/*
 * @fileTile: 调度/运输单详情
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 09:46:51
 * @LastEditTime: 2024-12-24 16:22:57
 */
import { useState, useEffect } from 'react';
import {
  CheckCircleFilled,
  LeftOutlined,
  UploadOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Space, Button, Modal, message, Input, Upload, Select, Image, Checkbox } from 'antd';
import { history } from 'umi';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import BasicMag from '../orderListManage/components/BasicMag';
import MileageCost from '../orderListManage/components/MileageCost';
import GoodsTable from '../orderListManage/components/GoodsTable';
import GoodsTableChecked from '../orderListManage/components/GoodsTableChecked';
import ReceiveGoodsTable from '../orderListManage/components/ReceiveGoodsTable';
import OtherMsg from '../orderListManage/components/OtherMsg';
import DispatchIndex from '../orderListManage/components/dispatch/Index';
import CancelModel from './CancelModel';
import MapModal from './MapModal';
import styles from '../orderListManage/dispatchStyle.less';
import {
  cancelTransportOrder,
  confirmTransportOrder,
  getTransportOrderDetailInfo,
  saveTransportOrder,
  checkCarCarrierDriverBatch,
  stateFallback,
  getTransportOrderList,
  confirmOrderQueryRule,
  querySettleByTransportOrderNo,
  updateUnlockStatusToDo,
  getSapResponsiblePerson,
} from '@/services/Logistics';
import { Loading } from '@/components/Loading';
import AbnormalModal from '@/components/OrderDialog/AbnormalModal';
import type { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';
import { uploadPictures, getCompanyOrigin } from '@/services/Basic';
import _ from 'lodash';
import { getAllLevelLoadingFactory } from '@/services/Common';
import TimeLine from '../orderListManage/components/TimeLine';
import { hasRole } from '@/utils/utils';
import { MAX_LENGTH } from '@/utils/common';
import MileageCostFeed from '../orderListManage/components/MileageCostFeed';
import { importPetro } from '@/services/CarCenter';
import { querySettleRuleDetailByTransportOrderNo } from '@/services/Rules';
const { TextArea } = Input;
const { confirm } = Modal;
const getArraySum = (arr: any, filed: string) => {
  let sum = 0;
  arr.map((item: any) => {
    sum += item[filed];
  });
  return sum;
};
const mapList = {
  '大区-承运商结算单': {
    1: 'regionexpense/carrier/pig',
    2: 'regionexpense/carrier/feed',
  },
  '大区-中心结算单': {
    3: 'regionexpense/center/pig',
    4: 'regionexpense/center/feed',
  },
  承运商结算单: {
    1: 'expense/carrier/pig',
    2: 'expense/carrier/feed',
  },
  客户结算单: {
    3: 'expense/customer/pig',
    4: 'expense/customer/feed',
  },
};
let fileArr = [];
let saveReason: string;
export default function TransportOrderDetail(props: object) {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const { userName, nickName } = userInfo;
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
  const { transportOrderNo, from } = props.location.query; // url传递的参数
  const [orderDetail, setOrderDetail] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [orderStatusObj, setOrderStatusObj] = useState<any>({});
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [editSuccessVisible, setEditSuccessVisible] = useState(false); // 订单修改/取消订单弹窗
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [emptyMileage, setEmptyMileage] = useState(0); // 最终提交的放空里程，需绑定到orderDetail.transportOrderInfo里
  const [allPigType, setAllPigType] = useState([]); // 所有生猪类型下拉
  const [allFeedType, setAllFeedType] = useState([]); // 所有饲料类型下拉
  const [cancelModalVisible, setCancelModalVisible] = useState(false); //取消运输单确认弹窗
  const [differentUser, setDifferentUser] = useState(false);
  const [mapVisible, setMapVisible] = useState(false); //地图弹窗
  const [abnormalVisible, setAbnormalVisible] = useState(false); // 连续性里程校对弹窗
  const [abnormalList, setAbnormalList] = useState([]); // 连续性里程校对列表
  const [settleList, setSettleList] = useState([]); // 确认信息后生成的结算单列表
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [companyList, setCompanyList] = useState([]); // 所属公司下拉
  const [returnModal, setReturnModal] = useState(false);
  const [nextLoading, setNextLoading] = useState(false);
  const [allLevelLoadingFactory, setAllLevelLoadingFactory] = useState([]); // 所有装卸货场数据
  const [settleModal, setSettleModal] = useState(false); // 查看结算单弹窗
  const [settleLoading, setSettleLoading] = useState(false);
  const [noRule, setNoRule] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [backSignFlag, setBackSignFlag] = useState(0);
  const [ruleItem, setRuleItem] = useState(null);
  const [userOptions, setUserOptions] = useState([]);
  const [confirmVehicleInfo, setConfirmVehicleObjInfo] = useState({})

  const toSettlePage = ({ remark, settleNo, settleTypeCode }: any) => {
    return `${location.origin}/#/${mapList[remark][settleTypeCode]}?from=transportDetail&settleNo=${settleNo}`;
  };
  // 获取所有装卸货厂
  const getAllFactory = () => {
    getAllLevelLoadingFactory().then((res: any) => {
      setAllLevelLoadingFactory(res.data || []);
    });
  };
  // 获取所属公司
  const getCompanyList = async () => {
    const res: any = (await getCompanyOrigin()) || {};
    const data = res.data;
    setCompanyList(data);
  };
  // 获取结算数据
  const getSettleData = (ruleData: any) => {
    if (!ruleData)
      return {
        referMileage: 0,
        referPrice: 0,
        unitPrice: 0,
      };
    const settleRuleFixedFeeDTOList = ruleData.settleRuleFixedFeeDTOList;
    // 找出吨位运费
    const dwtFee = settleRuleFixedFeeDTOList?.find((item: any) => item.feeName === '吨位运费');
    const settleRuleItemDTOList = dwtFee ? dwtFee.settleRuleItemDTOList : [];
    return {
      referMileage:
        Array.isArray(settleRuleItemDTOList) && settleRuleItemDTOList.length
          ? settleRuleItemDTOList[0].referMileage
          : 0,
      referPrice:
        Array.isArray(settleRuleItemDTOList) && settleRuleItemDTOList.length
          ? settleRuleItemDTOList[0].referPrice
          : 0,
      unitPrice:
        Array.isArray(settleRuleItemDTOList) && settleRuleItemDTOList.length
          ? settleRuleItemDTOList[0].unitPrice
          : 0,
    };
  };
  const getOrderDetail = async (nextTransportOrderNo?: any) => {
    setLoading(true);
    try {
      const result: any = await getTransportOrderDetailInfo({
        transportOrderNo: nextTransportOrderNo || transportOrderNo,
      });
      // 查询规则
      const ruleRes: any = await querySettleRuleDetailByTransportOrderNo({
        transportOrderNo: nextTransportOrderNo || transportOrderNo,
      });
      let customerRule: any = {};
      let carrierRule: any = {};
      let carrierRegionRule: any = {};
      if (ruleRes.code === 200) {
        customerRule = ruleRes?.data?.customerRule || {};
        carrierRule = ruleRes?.data?.carrierRule || {};
        carrierRegionRule = ruleRes?.data?.carrierRegionRule || {};
      }

      if (result.code !== 200) {
        message.error(result.msg);
        return;
      }
      const {
        transportGoodsList,
        transportOrderInfo,
        mileageAndFeeInfo,
        orderInfo,
        feedReweight,
        transportOrderVehicle,
      } = result.data;
      const isKAIWU =
        Array.isArray(transportOrderVehicle) && transportOrderVehicle.length > 0
          ? transportOrderVehicle[0].manageCompanyCode == 100
          : false;
      const defaultRule = isKAIWU
        ? customerRule
        : !carrierRule || JSON.stringify(carrierRule) == '{}'
        ? carrierRegionRule
        : carrierRule; //.      结算规则
      setConfirmVehicleObjInfo({
        carrierId: parseInt(transportOrderVehicle[0].carrierId),
        carrierName: transportOrderVehicle[0].carrierName,
        manageCompanyCode: parseInt(transportOrderVehicle[0].manageCompanyCode),
        manageCompanyDesc: transportOrderVehicle[0].manageCompanyDesc,
      })

      const settleRuleFixedFeeDTOList = defaultRule.settleRuleFixedFeeDTOList;
      // 找出吨位运费
      const dwtFee = settleRuleFixedFeeDTOList?.find((item: any) => item.feeName === '吨位运费');
      const settleRuleItemDTOList = dwtFee ? dwtFee.settleRuleItemDTOList : [];
      setRuleItem(defaultRule);

      const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
      const orderType = orderInfo.orderType;
      const deathQuantitySum = getArraySum(transportGoodsList, 'deathQuantity');
      const lackQuantitySum = getArraySum(transportGoodsList, 'lackQuantity');
      // const lossQuantitySum = getArraySum(transportGoodsList, 'lossQuantity');

      // 复磅有数据 取feedReweight.deviationWeight赋值给transportOrderInfo.lossQuantity
      const lossQuantitySum = feedReweight ? feedReweight.deviationWeight : 0;
      const gpsFullMileage = localStorage.getItem('journeyInfo.gpsFullMileage');
      const gpsLoadedVehicleMileage = localStorage.getItem('journeyInfo.gpsLoadedVehicleMileage');

      const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
      const { belong_region_responsible_person = [] } = allDicts;
      // 默认根据归属大区选择责任人
      const sapPersonObj =
        belong_region_responsible_person.find(
          (item: any) => item.dictLabel == orderInfo.deptName,
        ) || '';
      setOrderDetail({
        ...result.data,
        orderInfo: {
          ...orderInfo,
          belongRegionId: orderInfo.deptNo,
          belongRegion: orderInfo.deptName,
        },
        transportGoodsList: transportGoodsList.map((it: any) => {
          return {
            ...it,
            deathQuantity: it.deathQuantity || 0,
            lackQuantity: it.lackQuantity || 0,
            lossQuantity: it.lossQuantity || 0,
          };
        }),
        transportOrderInfo: {
          ...transportOrderInfo,
          lossQuantity:
            transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
              ? transportOrderInfo.lossQuantity
              : lossQuantitySum,
          lackQuantity: lackQuantitySum,
          deathQuantity: deathQuantitySum,
          sapPerson:
            transportOrderVehicle[0]?.manageCompanyDesc == '马鞍山开物物流有限公司' ? 
            (transportOrderInfo.orderType == '1' ? '许志伟' : '方琦')
            : (transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
              ? transportOrderInfo.sapPerson
                ? transportOrderInfo.sapPerson
                : ''
              : sapPersonObj.dictValue), //默认责任人是当前登录人
          sapPersonCode:
            transportOrderVehicle[0]?.manageCompanyDesc == '马鞍山开物物流有限公司' ? 
            (transportOrderInfo.orderType == '1' ? '02023858' : '02024662')
            : (transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
              ? transportOrderInfo.sapPersonCode
                ? transportOrderInfo.sapPersonCode
                : ''
              : sapPersonObj.remark)
        },
        mileageAndFeeInfo: {
          ...mileageAndFeeInfo,
          journeyInfo: {
            ...journeyInfo,
            // 饲料单子 结算里程 未完成默认是结算运距
            // settlementMileage:
            //   orderType === '1'
            //     ? transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
            //       ? journeyInfo.settlementMileage
            //       : journeyInfo.referMileage
            //     : journeyInfo.settlementMileage,
            settlementMileage:
              orderType === '1'
                ? transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                  ? journeyInfo.settlementMileage
                  : getSettleData(defaultRule).referMileage
                : journeyInfo.settlementMileage,
            ...getSettleData(defaultRule),
            gpsFullMileage: gpsFullMileage || journeyInfo.gpsFullMileage || 0,
            gpsLoadedVehicleMileage:
              gpsLoadedVehicleMileage || journeyInfo.gpsLoadedVehicleMileage || 0,
            loadedVehicleMileage: journeyInfo.loadedVehicleMileage
              ? journeyInfo.loadedVehicleMileage
              : result.data?.loadingAndUnloadingMileage || 0,
          },
        },
      });
      fileArr =
        transportOrderInfo.upLoadFileInfoList?.map((val: any) => {
          return {
            res: val,
            fileSize: val.fileSize,
            uid: val.fileId,
            name: val.fileName,
            url: val.filePath,
            status: 'done',
          };
        }) || [];

      setFileList(fileArr);

      setOrderStatusObj({
        orderStatus: result.data.transportOrderInfo?.status,
        statusDesc: result.data.transportOrderInfo?.statusDesc,
        operationStatus: result.data.transportOrderInfo?.operationStatus,
      });

      // 计算起点终点-放空距离
      calEmptyMileage(result.data);
      setLoading(false);
    } catch (error) {
      console.log(error);
      setLoading(false);
    }
  };

  const calEmptyMileage = (data: any) => {
    const { nodeRequiredList } = data;
    let beginNode: any, endNode: any, endNodeArr: any;
    endNodeArr = nodeRequiredList.filter((it: any) => it.nodeType == 1);
    endNode = endNodeArr[0];
    nodeRequiredList.forEach((node: any) => {
      // 第一个装货点-起点
      if (node.nodeCode == '1') beginNode = node;
    });
    let totalMileage = endNode ? endNode?.mileageValue - beginNode?.mileageValue : 0;
    totalMileage = totalMileage > 0 ? +totalMileage.toFixed(2) : 0;
    setEmptyMileage(totalMileage);
  };

  const updateData = (value: any, key: any) => {
    const obj = { ...orderDetail, [key]: value };
    // 处理子组件下拉框的值，需要带value+desc
    let {
      freightAttribution,
      freightAttributionId,
      freightAttributionObj = {},
    } = obj.transportOrderInfo;
    const { belongRegionId, belongRegion } = obj.orderInfo;
    if (belongRegionId) {
      obj.transportOrderInfo.deptNo = belongRegionId;
      obj.transportOrderInfo.deptName = belongRegion;
    }
    obj.transportOrderInfo.freightAttribution =
      freightAttributionObj.freightAttribution || freightAttribution;
    obj.transportOrderInfo.freightAttributionId =
      freightAttributionObj.freightAttributionId || freightAttributionId;
    setOrderDetail(obj);
  };

  const updateOrderDetail = (obj: any) => {
    const newData = { ...orderDetail, ...obj };
    setOrderDetail(newData);
  };
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const {
      goods_type_pig = [],
      goods_type_feed = [],
      belong_region_responsible_person = [],
    } = allDicts;
    setAllPigType(goods_type_pig);
    setAllFeedType(goods_type_feed);
    setUserOptions(belong_region_responsible_person);
  };
  useEffect(() => {
    getListByDict();
    getOrderDetail();
    getAllFactory();
    getCompanyList();
    window.scrollTo({ top: 0 }); // 勿删
    return () => {
      saveReason = '';
    };
  }, []);

  // 再次校验创建人
  const validateConfirm = () => {
    const { transportOrderInfo } = orderDetail;
    if (userName !== transportOrderInfo.dispatcher) {
      setDifferentUser(true);
    }
    setCancelModalVisible(true);
  };
  // 取消运输单
  const cancelOrder = async (reason: string) => {
    try {
      setLoading(true);
      const result: any = await cancelTransportOrder({ transportOrderNo, reason });
      setLoading(false);
      if (result.code !== 200) {
        const idx = result.msg.indexOf('<br>');
        message.error(idx > -1 ? result.msg.substr(0, idx) : result.msg);
        return;
      }
      setEditSuccessVisible(true);
      setCancelModalVisible(false);
      setDifferentUser(false);
    } catch (err: any) {
      setLoading(false);
      message.error(err.msg);
    }
  };
  const validateData = () => {
    return new Promise<void>((resolve, reject) => {
      const { nodeRequiredList, mileageAndFeeInfo, transportGoodsList, transportOrderInfo } =
        orderDetail;
      const { orderType } = transportOrderInfo;

      const isFeedOrder = orderType == '1'; // 饲料订单

      const { freightInfo, journeyInfo } = mileageAndFeeInfo;
      const validateKey = [
        // 'fillInMileage',
        // 'loadedVehicleMileage',
        'starPointMileage',
        'loadingMileage',
        'unloadingMileage',
        'roadToll',
        'washingConsumption',
        'boardAndLodging',
        'nucleicAcidTestingFee',
        'gpsFullMileage',
        'gpsLoadedVehicleMileage',
        // 'loadedVehicleNavigationMileage',
        // 'navigationMileage',
        // 'settlementMileage',
      ];
      const requiredKey = [
        'fillInMileage',
        'navigationMileage',
        'loadedVehicleMileage',
        'loadedVehicleNavigationMileage',
        'settlementMileage',
      ];
      const requiredKeyFeed = ['settlementMileage', 'loadedVehicleMileage'];
      if (!isFeedOrder) {
        // 生猪单子才要校验节点
        nodeRequiredList.forEach((ele: any) => {
          if (
            (ele.timeRequired == 1 && !ele.timeValue) ||
            (ele.addressRequired == 1 && !ele.addressValue) ||
            (ele.mileageRequired == 1 && !ele.mileageValue) ||
            (ele.orderGoodsRequired == 1 && !ele.orderGoodsValue) ||
            (ele.attachmentRequired == 1 &&
              !ele.attachmentValue &&
              !ele.mileageAttachmentValue &&
              !ele.outboundAttachmentValue &&
              !ele.transportAttachmentValue)
          ) {
            return reject([false, '请通知司机完善节点信息后再操作']);
          }
        });
      }
      // 订单页面---校验
      // if (from == 'orderList') {
      transportGoodsList.forEach((ele: any) => {
        const existDataP = allPigType.filter((it: any) => it.dictValue === ele.goodsType) || [];
        const existDataF = allFeedType.filter((it: any) => it.dictValue === ele.goodsType) || [];

        if (!existDataP.length && !existDataF.length) {
          return reject([false, '请完善货物信息']);
        }
      });
      // }

      for (const key in journeyInfo) {
        if (isFeedOrder) {
          if (
            Object.prototype.hasOwnProperty.call(journeyInfo, key) &&
            requiredKeyFeed.includes(key)
          ) {
            if (!Number(journeyInfo[key]) || journeyInfo[key] < 0) {
              return reject([false, null]);
            }
          }
        } else {
          if (Object.prototype.hasOwnProperty.call(journeyInfo, key) && validateKey.includes(key)) {
            if (journeyInfo[key] === null) {
              return reject([false, null]);
            }
          }
          if (Object.prototype.hasOwnProperty.call(journeyInfo, key) && requiredKey.includes(key)) {
            if (!Number(journeyInfo[key]) || journeyInfo[key] < 0) {
              return reject([false, null]);
            }
          }
        }
      }

      for (const key in freightInfo) {
        if (Object.prototype.hasOwnProperty.call(freightInfo, key) && validateKey.includes(key)) {
          if (freightInfo[key] === null) {
            return reject([false, null]);
          }
        }
      }

      if (!transportOrderInfo.costCenterCode) {
        return reject([false, '请选择成本中心']);
      }

      // if (!transportOrderInfo.sapPersonCode) {
      //   return reject([false, '请选择责任人']);
      // }
      resolve(true);
    });
  };
  // 保存
  const save = () => {
    saveReason = '';
    confirm({
      title: '确认保存',
      icon: null,
      centered: true,
      maskClosable: true,
      content: (
        <TextArea
          placeholder="输入保存原因"
          defaultValue={saveReason}
          autoSize
          maxLength={MAX_LENGTH}
          showCount
          onChange={(e) => (saveReason = e.target.value)}
        />
      ),
      onOk: (close) => {
        if (!saveReason?.trim()) {
          message.error('请输入保存原因');
          return;
        }
        close();
        setLoading(true);
        const { mileageAndFeeInfo, transportOrderInfo, orderGoods, transportGoodsList } =
          orderDetail;
        transportOrderInfo.emptyMileage = null;
        transportOrderInfo.reason = saveReason;
        saveTransportOrder({
          orderGoods,
          transportGoodsList,
          mileageAndFeeInfo: {
            ...mileageAndFeeInfo,
            journeyInfo: {
              ...mileageAndFeeInfo.journeyInfo,
              fillInMileage: getFillInMileage(),
            },
          },
          transportOrderInfo,
        })
          .then((res: any) => {
            if (res.code != 200) {
              message.error(res.msg);
              return;
            }
            setEditSuccessVisible(true);
          })
          .catch((err: any) => {
            message.error(err);
          })
          .finally(() => {
            setLoading(false);
          });
      },
    });
  };
  // 获取全程里程
  const getFillInMileage = () => {
    const { mileageAndFeeInfo, orderInfo } = orderDetail;
    const orderType = orderInfo.orderType;
    // 结算里程
    const settlementMileage = _.get(mileageAndFeeInfo, 'journeyInfo.settlementMileage', 0);
    // 饲料订单  全程里程=结算里程*2
    const fillInMileageFeed = settlementMileage
      ? Number((Number(settlementMileage) * 2).toFixed(2))
      : 0;
    const fillInMileage = _.get(mileageAndFeeInfo, 'journeyInfo.fillInMileage', 0);
    return orderType == '1' ? fillInMileageFeed : fillInMileage;
  };
  // 确认信息
  const confirmInfo = async () => {
    setConfirmVisible(false);
    try {
      const {
        mileageAndFeeInfo,
        transportOrderInfo,
        orderGoods,
        transportGoodsList,
        transportOrderVehicle,
      } = orderDetail;
      transportOrderInfo.emptyMileage = null;
      // transportOrderVehicle[0].dispatcherAudit
      setLoading(true);

      let reqParams = null;
      if (transportOrderInfo?.orderType == '1') { 
        reqParams = {
          mileageAndFeeInfo: {
            ...mileageAndFeeInfo,
            journeyInfo: {
              ...mileageAndFeeInfo.journeyInfo,
              fillInMileage: getFillInMileage(),
            },
          },
          dispatcherAudit:
            Array.isArray(transportOrderVehicle) && transportOrderVehicle.length
              ? transportOrderVehicle[0].dispatcherAudit && transportOrderVehicle[0].dispatcherAudit
              : 0,
          transportOrderInfo,
          orderGoods,
          transportGoodsList,
        };
      } else {
        reqParams = {
          mileageAndFeeInfo: {
            ...mileageAndFeeInfo,
            journeyInfo: {
              ...mileageAndFeeInfo.journeyInfo,
              fillInMileage: getFillInMileage(),
            },
          },
          dispatcherAudit:
            Array.isArray(transportOrderVehicle) && transportOrderVehicle.length
              ? transportOrderVehicle[0].dispatcherAudit && transportOrderVehicle[0].dispatcherAudit
              : 0,
          transportOrderInfo,
          orderGoods,
          transportGoodsList,
          ...confirmVehicleInfo
        };
      }
      const result: any = await confirmTransportOrder(reqParams);
      setLoading(false);
      if (result.code != 200) {
        message.error(result.msg);
        return;
      }
      const isLock = _.get(result, 'data.isLock', '');
      const orderApllyList = _.get(result, 'data.orderApllyList', []);
      // 校验是否加过锁
      if (isLock == 1) {
        // 加锁了 弹窗提示 后点击确认调用解锁接口
        confirm({
          title: '操作提示',
          icon: <ExclamationCircleOutlined />,
          content: (
            <>
              <div>当前业务操作已加锁，是否申请解锁？确认会自动申请解锁申请，请知悉。</div>
              <div style={{ color: 'red' }}>*申请后，需要上级审批通过才可继续操作。</div>
            </>
          ),
          onOk() {
            validateIsLock(orderApllyList);
          },
          onCancel() {
            console.log('Cancel');
          },
        });
        return;
      }

      // 没加锁 直接进行以下操作
      setEditSuccessVisible(true);
      const { mileageCheck, settleList: settleLists } = result?.data || {};
      setAbnormalList(mileageCheck ?? []);
      setSettleList(settleLists ?? []);
    } catch (error: any) {
      setLoading(false);
      setAbnormalList([]);
      message.error(error);
    }
  };
  //提交解锁申请
  const validateIsLock = (data: any) => {
    updateUnlockStatusToDo({ orderNums: data.join(',') }).then((res: any) => {
      if (res.code === 200) {
        message.success('提交解锁申请成功');
        return;
      }
      message.error(res.msg || '提交解锁申请失败');
    });
  };
  const changeEmptyMileage = (e) => {
    const { value } = e.target;
    if (isNaN(value) || +value < 0) {
      message.warning('请输入正数');
      return;
    }
    const {
      transportOrderInfo,
      transportOrderInfo: { emptyMileage: _emptyMileage },
    } = orderDetail;
    const _transportOrderInfo = { ...transportOrderInfo, emptyMileage: value };
    const _orderDetail = { ...orderDetail, transportOrderInfo: _transportOrderInfo };
    setOrderDetail(_orderDetail);
    setEmptyMileage(value);
  };
  // 放空处理
  const emptyFn = async () => {
    const { mileageAndFeeInfo, transportOrderInfo } = orderDetail;
    transportOrderInfo.emptyMileage = emptyMileage;
    const result: any = await confirmTransportOrder({ mileageAndFeeInfo, transportOrderInfo });
    if (result.code != 200) {
      message.error(result.msg);
    }
    getOrderDetail();
    setIsModalOpen(false);
  };
  // 取消放空处理
  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const checkRule = () => {
    const { mileageAndFeeInfo, transportOrderInfo, orderGoods, transportGoodsList } = orderDetail;
    transportOrderInfo.emptyMileage = null;
    confirmOrderQueryRule({
      mileageAndFeeInfo,
      transportOrderInfo,
      orderGoods,
      transportGoodsList,
    }).then((res: any) => {
      if (res.code == 200) {
        const { errorRuleCount } = res?.data || {};
        setNoRule(errorRuleCount > 0);
        return;
      }
      setNoRule(true);
    });
  };
  // 确认信息
  const confirmMsg = () => {
    const { transportOrderVehicle, transportOrderInfo } = orderDetail;
    // 是否包含第三方车辆
    const carAttributeCode = transportOrderVehicle
      .map((it) => it.carAttributeCode)
      .filter((it) => it !== 2);
    const { orderType } = transportOrderInfo;
    const isFeedOrder = orderType == '1'; // 饲料订单
    const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单

    const deptId = _.get(userInfo, 'dept.deptId', '');
    // 如果是非物流中心且车辆为自营的  禁止操作
    // if (deptId !== 356 && !carAttributeCode.length) {
    //   message.warn('您没有权限，禁止操作');
    //   return;
    // }
    validateFn();
  };

  const validateFn = async () => {
    try {
      const { transportOrderInfo } = orderDetail;
      const { orderType } = transportOrderInfo;
      const isFeedOrder = orderType == '1'; // 饲料订单
      const result = await validateData();

      // 校验责任人是不是存在sap
      const sapPerson = transportOrderInfo.sapPerson;
      const isSapPerson = transportOrderInfo.isSapPerson; //是否选择过责任人

      // 未手动选择责任人 需要校验（校验暂时去掉）
      // if (!isSapPerson) {
      //   let sapUserRes: any = await getSapResponsiblePerson({ keywords: sapPerson });
      //   if (sapUserRes.code === 200) {
      //     const sapUserData = sapUserRes.data;
      //     if (sapUserData.length > 1) {
      //       message.warn(`存在多个姓名为${sapPerson}的用户，请手动查询选择`);
      //       return;
      //     }
      //   } else {
      //     message.error('查询sap责任人失败，请手动查找');
      //     return;
      //   }
      // }
      const params = orderDetail.transportOrderVehicle;
      const checkResult: any = await checkCarCarrierDriverBatch(params);
      if (checkResult.code == 500) {
        if (checkResult.msg === '001') {
          Modal.warning({
            title: '操作提示',
            content: (
              <>
                <span>当前运输单中车辆及其关联信息发生变更，或未通过审核，</span>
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
              return;
            },
            onCancel: () => {
              checkRule();
              setConfirmVisible(true);
            },
          });
        }
      } else {
        checkRule();
        setConfirmVisible(true);
      }
    } catch (error: any) {
      if (error && !error[0] && error[1]) message.error(error[1]);
    }
  };
  const confirmCancel = () => {
    validateConfirm();
  };
  const returnStatus = (reason: string) => {
    setReturnModal(false);
    setLoading(true);
    stateFallback({ transportOrderNo, reason, backSignFlag })
      .then((res: any) => {
        if (res.code == 200) {
          message.success('退回成功');
          getOrderDetail();
        } else {
          message.error(res.msg);
        }
      })
      .finally(() => setLoading(false));
  };
  // 附件上传
  const uploadFile = (file: any, fileLists) => {
    const form = new FormData();
    form.append('file', file.file);
    uploadPictures(form)
      .then((res: any) => {
        const { uid, name, size } = file.file;
        if (res.code === 200) {
          fileArr = [
            ...fileArr,
            {
              uid,
              name,
              status: 'done',
              url: res?.data?.filePath,
              fileSize: size,
              res: { ...res?.data, fileSize: size },
            },
          ];
          setFileList(fileArr);
          const transportOrderInfo = orderDetail.transportOrderInfo || {};
          const obj = {
            ...transportOrderInfo,
            upLoadFileInfoList: fileArr.map((val: any) => val.res),
          };
          updateData(obj, 'transportOrderInfo');
        } else {
          message.error(res.msg);
          fileArr = [
            ...fileArr,
            {
              res,
              uid,
              name,
              status: 'error',
              url: res?.data?.filePath,
              fileSize: size,
              response: res.msg,
            },
          ];
          setFileList(fileArr);
        }
      })
      .catch((err: any) => {
        message.error(err);
      });
  };
  // 限制上传文件大小
  const beforeUpload = (file: RcFile, fileLists: any) => {
    const sumSize =
      fileList.reduce((a: any, b: any) => a + Number(b.fileSize ?? 0), 0) +
      fileLists.reduce((a: any, b: { size: any }) => a + b.size, 0);
    const isLt10M = sumSize / 1024 < 10240;
    if (!isLt10M) {
      message.error('文件总大小不超过10M!');
    }
    return isLt10M;
  };
  const uploadProps: UploadProps = {
    disabled:
      orderDetail?.transportOrderInfo?.status == '5' ||
      orderDetail?.transportOrderInfo?.operationStatus == '2' ||
      hasRole('zcnq'),
    multiple: true,
    onRemove: (file) => {
      const index = fileList.indexOf(file);
      const newFileList = fileList.slice();
      newFileList.splice(index, 1);
      setFileList(newFileList);
      fileArr = newFileList;
      const transportOrderInfo = orderDetail.transportOrderInfo || {};
      const obj = {
        ...transportOrderInfo,
        upLoadFileInfoList: fileArr
          .filter((item) => item.status == 'done')
          .map((val: any) => val.res),
      };
      updateData(obj, 'transportOrderInfo');
    },
    beforeUpload,
    fileList,
    // defaultFileList: fileList,
    accept: '.doc,.docx,.pdf,.ppt,.pptx,.jpeg,.png,.jpg,.gif,.bmp',
    customRequest: uploadFile,
  };
  const handleNext = async () => {
    setNextLoading(true);
    try {
      const params = JSON.parse(localStorage.getItem('transportOrderQuery'));
      const result = await getTransportOrderList({
        ...params,
        carNo: orderDetail?.transportOrderVehicle?.[0]?.carNo,
      });
      setNextLoading(false);
      setEditSuccessVisible(false);
      if (!result?.data?.length) {
        message.info('当前没有可继续操作的运输单');
        getOrderDetail?.();
        return;
      }
      // history.replace 不刷新页面，需手动调用接口
      history.replace({
        pathname: '/logistics/transportOrder/transportOrderDetail',
        query: {
          transportOrderNo: result?.data?.[0]?.transportOrderNo || '',
          from: 'transportOrder',
        },
      });
      getOrderDetail?.(result?.data?.[0]?.transportOrderNo || '');
      window.scrollTo({ top: 0, behavior: 'smooth' }); // 勿删
    } catch (error) {
      setNextLoading(false);
      console.log(error);
    }
  };
  // 展示确认信息按钮
  const showConfirmBtn = () => {
    const { transportOrderVehicle } = orderDetail;
    const dispatcherAudit =
      Array.isArray(transportOrderVehicle) &&
      transportOrderVehicle.length &&
      transportOrderVehicle[0].dispatcherAudit
        ? transportOrderVehicle[0].dispatcherAudit
        : 0;

    if (orderDetail?.transportOrderInfo?.orderType == '1') {
      //开启时候  随便  关闭时候 必须是3的时候才能操作
      return (
        (['3', '4'].includes(orderStatusObj.orderStatus) &&
          orderStatusObj.operationStatus == '3' &&
          dispatcherAudit == 0) ||
        (['3', '4'].includes(orderStatusObj.orderStatus) &&
          ['1', '3'].includes(orderStatusObj.operationStatus) &&
          dispatcherAudit == 1)
      );
    } else {
      return (
        ['3', '4'].includes(orderStatusObj.orderStatus) && orderStatusObj.operationStatus != '2'
      );
    }
  };
  // 退回按钮
  const showReturnBtn = () => {
    const { transportOrderVehicle } = orderDetail;
    const dispatcherAudit =
      Array.isArray(transportOrderVehicle) &&
      transportOrderVehicle.length &&
      transportOrderVehicle[0].dispatcherAudit
        ? transportOrderVehicle[0].dispatcherAudit
        : 0;
    if (orderDetail?.transportOrderInfo?.orderType == '1') {
      return (
        (orderStatusObj.orderStatus == '4' &&
          dispatcherAudit == 1 &&
          ['1', '3'].includes(orderStatusObj.operationStatus)) ||
        (orderStatusObj.orderStatus == '4' &&
          dispatcherAudit == 0 &&
          ['3'].includes(orderStatusObj.operationStatus))
      );
    } else {
      return orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '1';
    }
  };
  const viewSettle = () => {
    setSettleLoading(true);
    querySettleByTransportOrderNo({ transportOrderNo })
      .then((res: any) => {
        if (res.code !== 200) {
          message.error(res.msg);
          return;
        }
        setSettleModal(true);
        setSettleList(res.data || []);
      })
      .finally(() => setSettleLoading(false));
  };
  // 是否退回标记
  const handleChangBackFlag = (e: any) => {
    setBackSignFlag(e.target.checked ? 1 : 0);
  };
  const orderDetailProps = {
    detailInfo: orderDetail || {},
    updateData,
    editable: false,
    from,
    setMapVisible,
    specialRoles,
    allLevelLoadingFactory,
    getOrderDetail,
    ruleItem,
    userOptions,
  };
  const basicProps = {
    ...orderDetailProps,
    updateOrderDetail,
    component: 'transport',
  };
  const goodsProps = {
    ...orderDetailProps,
    allPigType,
    allFeedType,
    updateOrderDetail,
  };
  const goodsTableCheckedProps = {
    ...orderDetailProps,
    allPigType,
    allFeedType,
    updateOrderDetail,
  };
  const cancelModalProps = {
    cancelModalVisible,
    differentUser,
    transportOrderNo,
    orderDetail,
    setCancelModalVisible,
    cancelOk: cancelOrder,
  };
  // 地图参数
  const mapPorps = {
    mapVisible,
    setMapVisible,
    updateData,
    detailInfo: orderDetail || {},
  };
  const cancelProps = {
    title: (
      <>
        <ExclamationCircleOutlined style={{ color: 'red', marginRight: 10 }} />
        回退运输状态提醒
      </>
    ),
    centered: true,
    width: 500,
    closable: false,
    wrapClassName: styles.wrapBox,
    visible: returnModal,
    okText: '确认',
    onOk: () => returnStatus(cancelReason),
    onCancel: () => setReturnModal(false),
  };
  return (
    <div className={styles.dispatchWarp}>
      {/* {orderDetail?.orderInfo?.loadingFarm ? <MapModal {...mapPorps} /> : ''} */}
      <AbnormalModal
        multiple={true}
        visible={abnormalVisible}
        data={abnormalList}
        setVisible={setAbnormalVisible}
      />
      <MapModal {...mapPorps} />
      {cancelModalVisible ? <CancelModel {...cancelModalProps} /> : ''}
      <Loading show={loading} tip="加载中" />
      <Space align="baseline" className={styles.pageHeader}>
        <div
          onClick={() => {
            history.go(-1);
          }}
        >
          <LeftOutlined />
          运输单详情：{transportOrderNo}（
          <span style={{ color: '#1890ff' }}>{orderStatusObj.statusDesc}</span>）
        </div>
      </Space>
      {/* 调度信息 */}
      <DispatchIndex {...orderDetailProps} />
      {/* 运输数据 */}
      {/* <TimeLine dataList={orderDetail.nodeWeighInfo} /> */}
      {/* {['1' ,'2'].includes('' + orderDetail?.transportOrderInfo?.orderType) ? '' : <TimeLine dataList={orderDetail.nodeWeighInfo} />} */}
      {/* 基础信息 */}
      <BasicMag {...basicProps} />
      {/* 货物信息 */}
      <GoodsTable {...goodsProps} />
      {/* 饲料订单显示收货表格 */}
      {orderDetail?.transportOrderInfo?.orderType == '1' ? (
        <ReceiveGoodsTable {...goodsTableCheckedProps} />
      ) : (
        <GoodsTableChecked {...goodsTableCheckedProps} />
      )}

      {/* 里程&费用信息 */}
      {orderDetail?.transportOrderInfo?.orderType == '1' ? (
        <MileageCostFeed {...orderDetailProps} />
      ) : (
        <MileageCost {...orderDetailProps} />
      )}
      {/* <MileageCost {...orderDetailProps} /> */}

      {/* 其他信息 */}
      <OtherMsg {...orderDetailProps} />
      {/* 附件上传 */}
      <Upload {...uploadProps}>
        <Button icon={<UploadOutlined />} size="small" style={{ marginBottom: 10 }}>
          点击上传
        </Button>
        <span style={{ marginLeft: 12, color: '#e21717' }}>
          支持上传图片/word/pdf/ppt/excel文件，文件总大小不超过10M
        </span>
      </Upload>

      {/* 按钮组 */}
      {/* 放空对话框 */}
      <Modal
        title="请确认放空的补贴里程，用于计算放空费"
        width="300px"
        visible={isModalOpen}
        onOk={emptyFn}
        onCancel={handleCancel}
      >
        <Input suffix="KM" value={emptyMileage} onChange={changeEmptyMileage} />
      </Modal>
      <Space size={20} align="center" className={styles.btnGroup}>
        {/* 只有司机已接单并点发车的才可已进行放空处理 */}
        {['3'].includes(orderStatusObj.orderStatus) && orderStatusObj.operationStatus != '2' ? (
          <Button
            type="primary"
            disabled={hasRole('zcnq')}
            onClick={() => {
              setIsModalOpen(true);
            }}
          >
            放空处理
          </Button>
        ) : (
          <></>
        )}
        {/*饲料单子orderDetail.transportOrderInfo.orderType==1&& operationStatus==3  */}
        {showConfirmBtn() ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={confirmMsg}>
            确认信息
          </Button>
        ) : (
          <></>
        )}
        {showConfirmBtn() ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={save}>
            保存信息
          </Button>
        ) : (
          <></>
        )}
        {['1', '2', '3'].includes(orderStatusObj.orderStatus) ? (
          <Button type="primary" onClick={confirmCancel}>
            取消运输单
          </Button>
        ) : (
          <></>
        )}
        {showReturnBtn() ? (
          <Button type="primary" disabled={hasRole('zcnq')} onClick={() => setReturnModal(true)}>
            退回运输中
          </Button>
        ) : (
          <></>
        )}
        {orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '2' ? (
          <Button
            type="primary"
            disabled={hasRole('zcnq')}
            loading={settleLoading}
            onClick={() => viewSettle()}
          >
            查看结算单
          </Button>
        ) : (
          <></>
        )}
        <Button
          type="primary"
          onClick={() => {
            history.go(-1);
          }}
        >
          返回
        </Button>
      </Space>
      {/* 确认信息弹窗 */}
      <Modal
        title="确认运输单数据"
        className={styles.btn}
        destroyOnClose={true}
        centered={true}
        visible={confirmVisible}
        footer={[
          <Button
            key="link"
            type="primary"
            size="large"
            loading={loading}
            style={{
              minWidth: 100,
            }}
            onClick={confirmInfo}
          >
            确认
          </Button>,
          <Button
            key="close"
            size="large"
            style={{
              backgroundColor: 'rgb(153,153,153)',
              color: '#fff',
              minWidth: 100,
              marginLeft: 42,
            }}
            onClick={() => {
              setConfirmVisible(false);
            }}
          >
            退回修订
          </Button>,
        ]}
        onCancel={() => {
          setConfirmVisible(false);
        }}
      >
        <p>
          运输单：【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            {transportOrderNo}
          </span>
          】
        </p>
        <p>
          驾驶员：【
          {orderDetail?.transportOrderVehicle?.map((val: any) => val.driverName).toString()}
          】运输任务已完成，数据上报完成，详情可查看【
          <span style={{ color: 'rgb(44, 101, 247)', textDecoration: 'underline' }}>
            运输单详情
          </span>
          】，确认后不可修改，请知悉！！
        </p>
        <p>
          当前将对运输单进行结算处理，
          <span style={{ color: 'red' }}>请再次核对运输单和司机上报数据，这些会影响结算，</span>
          确认请点击【确认】，若误操作请【取消】
        </p>
        {noRule ? (
          <p style={{ color: 'rgba(183,0,59,1)' }}>
            <WarningOutlined />
            &nbsp;系统未查询到符合条件的计费规则，请检查和补充！！
          </p>
        ) : null}
        {orderDetail?.transportOrderInfo?.orderType == '1'? null : <>
        <div>
          结算-承运商所属公司：
          <Select
            showSearch
            style={{ width: '300px' }}
            options={companyList}
            value={confirmVehicleInfo.carrierId}
            labelInValue={true}
            fieldNames={{ label: 'company', value: 'companyId' }}
            filterOption={(input, option) => {
              return (option?.company ?? '').includes(input);
            }}
            onChange={(option) => {
              const companyObj = companyList.find((item) => item.companyId == option.value)
              const obj = {
                ...confirmVehicleInfo,
                carrierId: option.value,
                carrierName: companyObj?.company,
              }
              setConfirmVehicleObjInfo(obj)
            }}
          />
        </div>
        <div style={{ marginTop: '12px' }}>
          结算-承运商管理公司：
          <Select
            showSearch
            style={{ width: '300px' }}
            options={companyList}
            value={confirmVehicleInfo.manageCompanyCode}
            labelInValue={true}
            fieldNames={{ label: 'company', value: 'companyId' }}
            filterOption={(input, option) => {
              return (option?.company ?? '').includes(input);
            }}
            onChange={(option) => {
              const companyObj = companyList.find((item) => item.companyId == option.value)
              const obj = {
                ...confirmVehicleInfo,
                manageCompanyCode: option.value,
                manageCompanyDesc: companyObj?.company,
              }
              setConfirmVehicleObjInfo(obj)
            }}
          />
        </div>
        </>}
      </Modal>
      {/* 确认信息/取消订单后弹窗 */}
      <Modal
        className={styles.modalStyle}
        visible={editSuccessVisible}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        centered={true}
        onCancel={() => {
          setEditSuccessVisible(false);
        }}
        footer={[
          <Button
            key="close"
            size="large"
            style={{
              backgroundColor: 'rgb(153,153,153)',
              color: '#fff',
              minWidth: 100,
            }}
            onClick={() => {
              setEditSuccessVisible(false);
              getOrderDetail();
            }}
          >
            关闭
          </Button>,
          orderStatusObj.orderStatus == '4' && orderStatusObj.operationStatus == '3' ? (
            <Button
              key="close"
              size="large"
              type="primary"
              style={{
                minWidth: 100,
              }}
              loading={nextLoading}
              onClick={handleNext}
            >
              继续下一单
            </Button>
          ) : null,
          abnormalList?.length ? (
            <Button
              type="primary"
              key="abnormal"
              size="large"
              onClick={() => {
                setAbnormalVisible(true);
              }}
            >
              查看里程校对异常
            </Button>
          ) : null,
        ]}
      >
        <div className={styles.tipImg}>
          <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
          <div className={styles.text}>操作成功</div>
        </div>
        {settleList?.length ? (
          <div>
            <div>结算单已经生成，查看请点击：</div>
            {settleList.map(({ id, settleNo, calcStatus, remark, settleTypeCode }) => {
              return (
                <div key={id}>
                  {remark}：
                  <Button
                    type="link"
                    style={{ textDecoration: 'underline' }}
                    danger={calcStatus !== '正常'}
                    size="small"
                    href={toSettlePage({ remark, settleNo, settleTypeCode })}
                    target="_blank"
                  >
                    {settleNo}
                    {calcStatus == '正常' ? '' : '结算异常'}
                  </Button>
                </div>
              );
            })}
          </div>
        ) : null}
      </Modal>
      {/* 回退确认弹窗 */}
      <Modal {...cancelProps} style={{ textAlign: 'center' }}>
        <p>退回后，运输单的运输状态会变成运输进行中！</p>
        <p>需司机通过手机端再次操作才可完成运输。</p>
        <p style={{ color: 'red' }}>请仔细核对谨慎操作，一旦确认不可取消！</p>
        <p>确认回退请点击【确认】，若误操作请【取消】！</p>
        <div>
          <Checkbox checked={backSignFlag == 1 ? true : false} onChange={handleChangBackFlag}>
            是否直接回退到签收人节点
          </Checkbox>
          <span style={{ color: 'red', textDecoration: 'underline' }}>
            注意：勾选则还需要签收人重新签收
          </span>
        </div>
        <TextArea
          placeholder="输入退回原因"
          value={cancelReason}
          autoSize
          maxLength={MAX_LENGTH}
          showCount
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>
      {/* 查看结算单弹窗 */}
      <Modal
        title="查看结算单"
        className={styles.btn}
        destroyOnClose={true}
        centered={true}
        visible={settleModal}
        footer={[
          <Button
            key="close"
            size="large"
            style={{
              backgroundColor: 'rgb(153,153,153)',
              color: '#fff',
              minWidth: 200,
            }}
            onClick={() => {
              setSettleModal(false);
            }}
          >
            关闭
          </Button>,
        ]}
        onCancel={() => {
          setSettleModal(false);
        }}
      >
        {settleList.map((val: any) => {
          return (
            <p key={val.id}>
              {val.remark}金额：
              <span style={{ color: 'rgb(48, 148, 252)', fontWeight: 700 }}>{val.total}</span>
              &nbsp;元
            </p>
          );
        })}
        <p style={{ fontWeight: 600 }}>点击下面结算单号可查看详情：</p>
        {settleList.map(({ id, calcStatus, remark, settleNo, settleTypeCode }: any) => {
          return (
            <p key={id}>
              {remark}：
              <Button
                type="link"
                style={{ textDecoration: 'underline' }}
                danger={calcStatus !== '正常'}
                size="small"
                href={toSettlePage({ remark, settleNo, settleTypeCode })}
                target="_blank"
              >
                {settleNo}
                {calcStatus == '正常' ? '' : '（结算异常）'}
              </Button>
            </p>
          );
        })}
      </Modal>
    </div>
  );
}
