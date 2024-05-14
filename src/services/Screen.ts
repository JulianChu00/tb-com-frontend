/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-27 08:09:29
 * @LastEditTime: 2024-05-14 09:46:29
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
export const getTruckRoutePlanning = async (params: any) => {
  // /logistics/bigPlatform/getTencentRoutePlanning
  // return await apiGet(`/logistics/bigPlatform/getDrivingRoutePlanning`, params);
  return await apiGet(`/logistics/bigPlatform/getWayBillMileageWeigh`, params);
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
  return await apiGet(`/logistics/feedFactory/allList`, params);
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