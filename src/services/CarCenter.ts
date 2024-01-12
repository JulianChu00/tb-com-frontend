/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-10 09:19:41
 * @LastEditTime: 2024-01-10 14:22:12
 */
import { apiPost, apiGet } from '@/utils/axiosFn';

// 加油记录明细查询
export const getFuelRecordAmount = async (params: any) => {
  return await apiGet(`/logistics/fuelRecord/list`, params);
};
// 加油记录明细
export const getFuelRecordInfo = async (params: any) => {
  return await apiGet(`/logistics/fuelRecord/getInfo`, params);
};
// 加油记录明细-修改保存
export const editFuelRecord = async (params: any) => {
  return await apiPost(`/logistics/fuelRecord/edit`, params);
};
// 查询加油卡列表
export const getFuelCardList = async (params: any) => {
  const data: any = await apiGet(`/logistics/fuelCard/list`, params);
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
// 加油卡解除绑定
export const unbindFuelCard = async (params: any) => {
  return await apiPost(`/logistics/fuelCard/unbind`, params);
};
// 修改加油卡
export const editFuelCard = async (params: any) => {
  return await apiPost(`/logistics/fuelCard/edit`, params);
};
// 新增加油卡
export const addFuelCard = async (params: any) => {
  return await apiPost(`/logistics/fuelCard/add`, params);
};
// 查询ETC卡列表
export const getEtcCardList = async (params: any) => {
  const data: any = await apiGet(`/logistics/etcCard/list`, params);
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
// ETC卡解除绑定
export const unbindEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/unbind`, params);
};
// 修改加油卡
export const editEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/edit`, params);
};
// 新增加油卡
export const addEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/add`, params);
};

