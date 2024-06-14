/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-11 09:51:45
 * @LastEditTime: 2024-06-14 09:10:23
 */
import { apiPost, apiGet } from '@/utils/axiosFn';

/**
 * @description: 运输单
 * @return {*}
 * @author: zsf
 */
//列表
export const mesTransportDeliveryList = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/list`, data);
};
//列表--客户维度
export const mesTransportDeliveryCustomerList = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/customer/list`, data);
};
//运输单详情
export const getDetailInfo = async (data: any) => {
  return await apiGet(`/logistics/mesTransportDelivery/getDetailInfo`, data);
};
//运输单保存信息
export const updateMileageAndFee = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/updateMileageAndFee`, data);
};
//运输单确认信息
export const confirmOrder = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/confirmOrder`, data);
};
//运输单列表备注保存
export const batchEditRemark = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/batchEditRemark`, data);
};
//
//运输单列表备注保存-装车维度
export const batchDeliverRemark = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/batchDeliverRemark`, data);
};
//运输单查看异常
export const getAbnormalFiles = async (data: any) => {
  return await apiGet(`/logistics/mesTransportDelivery/getAbnormalFiles`, data);
};
//运输单-同步数据
export const syncMesDataMultiThread = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/syncMesDataMultiThread`, data);
};
// 判断是否查询车辆差异化
export const queryMesCarDiff = async () => {
  return await apiGet(` /logistics/mesTransportDelivery/queryMesCarDiff`, {});
};

//运输单-取消运输单
export const mesTransportDeliveryCancel = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/cancelOrder`, data);
};
//运输单-退回运输单
export const mesTransportDeliveryStateFallback = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/stateFallback`, data);
};
//运输单-gps里程
export const getTrackMileage = async (data: any) => {
  return await apiGet(`/logistics/gpsHye6/getTrackMileage`, data);
};
//MES-食品新增物流结算汇总信息
export const queryMesDeliveryOrder = async (params: any) => {
  const data: any = await apiPost(`/logistics/mesDeliveryOrder/queryMesDeliveryOrder`, params);
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
//MES-食品新增物流结算汇总信息详情
export const queryMesDeliveryOrderDetail = async (params: any) => {
  const data: any = await apiPost(
    `/logistics/mesDeliveryOrder/queryMesDeliveryOrderDetail`,
    params,
  );
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
