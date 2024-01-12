/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-10 09:19:41
 * @LastEditTime: 2024-01-12 16:53:02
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
// 过路费记录明细查询
export const getEtcTollRecordList = async (params: any) => {
  return await apiGet(`/logistics/etcTollRecord/list`, params);
};
// 过路费记录明细
export const getEtcTollRecordInfo = async (params: any) => {
  return await apiGet(`/logistics/etcTollRecord/getInfo`, params);
};
// 过路费记录明细-修改保存
export const editEtcTollRecord = async (params: any) => {
  return await apiPost(`/logistics/etcTollRecord/edit`, params);
};

// 油卡月结交易列表查询
export const getFuelCardSettleTrans = async (params: any) => {
  return await apiGet(`/logistics/fuelCardSettleTrans/list`, params);
};

// 过路费分析列表
export const getEtcTollAnalysis = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/list`, params);
};
// 过路费分析保存数据
export const batchEditEtcTollAnalysis = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/batchEdit`, params);
};