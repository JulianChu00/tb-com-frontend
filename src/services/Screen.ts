/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-27 08:09:29
 * @LastEditTime: 2024-10-21 08:39:07
 */
import { apiPost, apiGet } from '@/utils/axiosFn';
// 数据监控平台接口-全国
export const getRegionData = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getRegionData`, params);
};
// 数据监控平台接口-中间顶部总数
export const getCenterTop = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getCenterTop`, params);
};
// 数据监控平台接口-实时数据
export const getRealTimeWayBill = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getRealTimeWayBill`, params);
};
// 数据监控平台接口--车辆实时位置
export const getVehicleLocation = async (params: any) => {
  return await apiGet(`/logistics/gpsHye6/getVehicleLocation`, params);
};
// 数据监控平台接口--车辆轨迹
export const getWayBillMileageWeigh = async (params: any) => {
  // /logistics/bigPlatform/getTencentRoutePlanning
  // return await apiGet(`/logistics/bigPlatform/getDrivingRoutePlanning`, params);
  return await apiGet(`/logistics/bigPlatform/getWayBillMileageWeigh`, params);
};
// 数据监控平台接口--查询距离终点多少、剩余时间多少
export const getDrivingRoutePlanning = async (params: any) => {
  return await apiGet(`/logistics/tencentLocation/getDrivingRoutePlanning`, params);
};
// 数据监控平台接口--车辆导航轨迹
export const getTencentRoutePlanning = async (params: any) => {
  // /logistics/bigPlatform/getTencentRoutePlanning
  return await apiGet(`/logistics/bigPlatform/getTencentRoutePlanning`, params);
};
// 数据监控平台接口--班次/路线
export const getRouteClassesStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getRouteClassesStatistics`, params);
};
// 数据监控平台接口--承运商数量
export const getCarrierTransportCapacity = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getCarrierTransportCapacity`, params);
};
// 数据监控平台接口--车辆运行情况
export const getVehicleTransportStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getVehicleTransportStatistics`, params);
};
// 数据监控平台接口--车辆节点数据
export const getTransportNodeStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getTransportNodeStatistics`, params);
};
// 数据监控平台接口--设备在线情况
export const getEquipmentOnlineStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getEquipmentOnlineStatistics`, params);
};
// 数据监控平台接口--异常告警
export const getGpsAbnormalAlarm = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getGpsAbnormalAlarm`, params);
};
// 数据监控平台接口--异常告警-详情
export const getGpsAbnormalAlarmDetail = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getGpsAbnormalAlarmDetail`, params);
};
// 数据监控平台接口--饲料厂点位
export const getFeedFactoryList = async (params: any) => {
  // return await apiGet(`/logistics/feedFactory/allList`, params);
  return await apiGet(`/logistics/bigPlatform/allListAndCount`, params);
};
// 数据监控平台接口--饲料厂经过时车辆信息
export const getWayBillByFeedFactory = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getWayBillByFeedFactory`, params);
};
// 数据监控平台接口--养殖场点位数据
export const getBreedingUnitLocation = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getBreedingUnitLocation`, params);
};
// 数据监控平台接口--养殖场详情数据
export const getWayBillByBreedingUnit = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getWayBillByBreedingUnit`, params);
};
// 数据监控平台接口--车辆数据
export const getCarLocationList = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getCarLocationList`, params);
};
//***********************************饲料模块******************************//
// 总车次
export const getTotalTrainNum = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTotalTrainNum`, params);
};
// 总运单
export const getWayBill = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getWayBill`, params);
};
// 总货量
export const getTotalWeight = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTotalWeight`, params);
};
// 及时率
export const getTimeLinesRate = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTimeLinesRate`, params);
};
// 装载率
export const getLoadingRate = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getLoadingRate`, params);
};
// 总头数
export const getTotalNum = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTotalNum`, params);
};
// 运费总金额
export const getTotalFreightAmount = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTotalFreightAmount`, params);
};
// 车次分布
export const getRegionTrainNum = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getRegionTrainNum`, params);
};
// 重车平均运距
export const getAvgMileage = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getAvgMileage`, params);
};
// 吨均运输成本
export const getAvgCostPerTon = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getAvgCostPerTon`, params);
};
// 头均运输成本
export const getAvgCostPerNum = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getAvgCostPerNum`, params);
};
// 饲料、猪只-途损率
export const getTransLossRate = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTransLossRate`, params);
};
// 猪只-途亡率
export const getTransDeathRate = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getTransDeathRate`, params);
};
// 每单平均耗时（分钟）
export const getAvgTimePerOrder = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getAvgTimePerOrder`, params);
};
// 食品-常跑路线
export const getFoodRouteRanking = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFoodRouteRanking`, params);
};
// 食品-客户签收排名
export const getFoodCustomerReceiptRanking = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFoodCustomerReceiptRanking`, params);
};
// 食品-单据处理情况
export const getFoodOrderProcess = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFoodOrderProcess`, params);
};
// 食品-月度发运数据-发车情况
export const getFoodMonthTransportTotal = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFoodMonthTransportTotal`, params);
};
// 食品-月度发运数据-运费情况
export const getFoodMonthFreightTotal = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFoodMonthFreightTotal`, params);
};
// 食品-月度各大区发运数据明细
export const getFoodMonthDeptTransportDetail = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFoodMonthDeptTransportDetail`, params);
};
// 食品-月度各大区吨位运费和装载率
export const getFoodMonthDeptFreightAndRadio = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFoodMonthDeptFreightAndRadio`, params);
};
// 食品-月度各大区运费数据
export const getFoodMonthDeptFreight = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFoodMonthDeptFreight`, params);
};
// 食品-工厂点位
export const getFoodFactoryLocation = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getFoodFactoryLocation`, params);
};
// 食品-客户点位
export const getFoodCustomerLocation = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getFoodCustomerLocation`, params);
};
// 食品-时效跟踪
export const getFoodTimeTrackingAnalysis = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFoodTimeTrackingAnalysis`, params);
};
// 食品-单据处理详情
export const getFoodOrderProcessDetail = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFoodOrderProcessDetail`, params);
};
// 食品-温度&设备告警
export const getGpsAlarmFood = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getGpsAlarmFood`, params);
};
// 食品-工厂进出单据
export const getWayBillFoodByFactory = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getWayBillFoodByFactory`, params);
};
// 食品-客户进出单据
export const getWayBillFoodByCustomer = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getWayBillFoodByCustomer`, params);
};

/**************猪只业务*****************/
export const getGpsAlarm = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getGpsAlarm`, params);
};
// 承运商-车辆树
export const getCarrierCarStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getCarrierCarStatistics`, params);
};
// 猪只卡片
export const getTopStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getTopStatistics`, params);
};
// 猪只运输汇总
export const getPigTransportMonthStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getPigTransportMonthStatistics`, params);
};
// 猪只运输汇总-分类
export const getPigTransportMonthByGoodsType = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getPigTransportMonthByGoodsType`, params);
};
// 猪只运输汇总-运输单
export const getPigTransportList = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getPigTransportList`, params);
};
// 猪只运输汇总-gps上报
export const getPigCarUploadList = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getPigCarUploadList`, params);
};
// 猪只运输汇总-指定部门操作日志
export const getDeptOperLog = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getDeptOperLog`, params);
};
// 猪只运输汇总-运单列表
export const getBigPlatformPigWayBill = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getWayBill`, params);
};
/*****************************饲料**********************************/
// 饲料运输汇总-运输单
export const getFeedTransportList = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFeedTransportList`, params);
};
// 饲料运输汇总-运输情况汇总
export const getFeedTransportMonthStatistics = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFeedTransportMonthStatistics`, params);
};
// 饲料运输汇总-运输情况汇总-详细
export const getFeedTransportMonthList = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformPig/getFeedTransportMonthList`, params);
};
// 饲料签收时效（装货时间-签收时间）
export const getFeedAvgSignTimes = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFeedAvgSignTimes`, params);
};
// 饲料初审时效（信息已上传-承运商已确认）
export const getFeedAvgAuditTimes = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFeedAvgAuditTimes`, params);
};
// 1饲料已签收数量
export const getFeedSignCount = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFeedSignCount`, params);
};
// 饲料初审数量
export const getFeedAuditCount = async (params: any) => {
  return await apiGet(`/logistics/bigPlatformDetail/getFeedAuditCount`, params);
};
