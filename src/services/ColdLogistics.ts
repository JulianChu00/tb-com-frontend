/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-11 09:51:45
 * @LastEditTime: 2024-04-17 15:36:03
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
//运输单查看异常
export const getAbnormalFiles = async (data: any) => {
  return await apiGet(`/logistics/mesTransportDelivery/getAbnormalFiles`, data);
};

