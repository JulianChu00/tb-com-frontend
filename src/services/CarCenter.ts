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
