/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-10 09:19:41
 * @LastEditTime: 2024-01-26 16:00:51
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
// 加油记录明细-处理审核
export const auditFuelRecord = async (params: any) => {
  return await apiPost(`/logistics/fuelRecord/audit`, params);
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
// 删除加油卡
export const delFuelCard = async (params: any) => {
  return await apiPost(`/logistics/fuelCard/del`, params);
};
// 查询加油卡明细
export const getFuelCardDetail = async (params: any) => {
  return await apiGet(`/logistics/fuelCard/getInfo`, params);
};
// 查询加油卡消费金额
export const getMerSumBalance = async (params: any) => {
  return await apiGet(`/logistics/fuelCard/getMerSumBalance`, params);
};
// 查询ETC卡列表
export const getEtcCardList = async (params: any) => {
  const data: any = await apiGet(`/logistics/etcCard/list`, params);
  return {
    success: true,
    data: data?.rows || [],
    exData: data?.extData || {},
    total: data?.total || 0,
  };
};
// 查询ETC卡列表
export const queryEtcOtherCard = async (params: any) => {
  return await apiGet(`/logistics/etcCard/queryOtherCard`, params);
};
// ETC卡解除绑定
export const unbindEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/unbind`, params);
};
// 修改ETC卡
export const editEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/edit`, params);
};
// 新增ETC卡
export const addEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/add`, params);
};
// 删除ETC卡
export const delEtcCard = async (params: any) => {
  return await apiPost(`/logistics/etcCard/remove`, params);
};
// 查询ETC卡明细
export const getEtcCardDetail = async (params: any) => {
  return await apiGet(`/logistics/etcCard/${params.id}`, {});
};
// 绑定ETC卡车辆
export const bindEtcCar = async (params: any) => {
  return await apiGet(`/logistics/etcCard/bindCar`, params);
};
// 解除绑定ETC卡车辆
export const unbindEtcCar = async (params: any) => {
  return await apiPost(`/logistics/etcCard/unbindCar`, params);
};
// 批量充值ETC金额
export const rechargeEtcAmount = async (params: any) => {
  return await apiGet(`/logistics/etcCard/recharge`, params);
};
// 查询etc金额
export const getEtcBalance = async (params: any) => {
  return await apiGet(`/logistics/etcCard/balance`, params);
};
// 过路费记录明细查询
export const getEtcTollRecordList = async (params: any) => {
  return await apiGet(`/logistics/etcTollRecord/list`, params);
};
// 过路费记录处理审核
export const auditTollRecord = async (params: any) => {
  return await apiPost(`/logistics/etcTollRecord/audit`, params);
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
// 油卡月结交易删除
export const deleteFuelCardSettleTrans = async (params: any) => {
  return await apiPost(`/logistics/fuelCardSettleTrans/remove`, params);
};
// 油卡月结交易批量保存数据
export const editFuelCardSettleTrans = async (params: any) => {
  return await apiPost(`/logistics/fuelCardSettleTrans/batchEdit`, params);
};
// 油卡月结交易-导入中石油
export const importPetro = async (params: any) => {
  return await apiPost(`/logistics/fuelCardSettleTrans/importPetro`, params);
};
// 油卡月结交易-导入中石化
export const importSinopec = async (params: any) => {
  return await apiPost(`/logistics/fuelCardSettleTrans/importSinopec`, params);
};
// 过路费分析列表
export const getEtcTollAnalysis = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/listGroup`, params);
};
// 过路费分析保存数据
export const batchEditEtcTollAnalysis = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/batchEdit`, params);
};
// 过路费分析导入
export const batchImportEtcToll = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/batchImport`, params);
};
// 过路费手动更新
export const batchAutoUpdateToll = async (params: any) => {
  return await apiPost(`/logistics/etcTollAnalysis/batchAutoUpdate`, params);
};
// 查询油耗分析列表-小计
export const getFuelAnalysisGroup = async (params: any) => {
  return await apiPost(`/logistics/fuelAnalysis/listGroup`, params);
};
// 批量修改油耗分析
export const batchEditFuelAnalysis = async (params: any) => {
  return await apiPost(`/logistics/fuelAnalysis/batchEdit`, params);
};
// 过路费月结交易明细列表
export const getEtcTollSettleTransList = async (params: any) => {
  return await apiGet(`/logistics/etcTollSettleTrans/list`, params);
};
// 修改etc过路费月结交易
export const editEtcTollSettleTransList = async (params: any) => {
  return await apiPost(`/logistics/etcTollSettleTrans/edit`, params);
};
// 删除etc过路费月结交易
export const delEtcTollSettleTransList = async (params: any) => {
  return await apiPost(`/logistics/etcTollSettleTrans/remove`, params);
};
// 过路费月结交易明细导入
export const etcSettleTransUpload = async (params: any) => {
  return await apiPost(`/logistics/etcTollSettleTrans/upload`, params);
};
export const etcSettleTransUploadV2 = async (params: any) => {
  return await apiPost(`/logistics/etcTollSettleTrans/uploadV2`, params);
};
// 过路费月结交易明细导入-继续导入
export const etcSettleTransUploadDataSave = async (params: any) => {
  return await apiPost(`/logistics/etcTollSettleTrans/uploadDataSave`, params);
};
// 加油卡导入
export const fuelCardImport = async (params: any) => {
  return await apiPost(`/logistics/fuelCard/import`, params);
};
// 油耗分析导入
export const fuelAnalysisImport = async (params: any) => {
  return await apiPost(`/logistics/fuelAnalysis/batchImport`, params);
};
// 油耗分析手动更新数据
export const batchAutoUpdate = async (params: any) => {
  return await apiPost(`/logistics/fuelAnalysis/batchAutoUpdate`, params);
};
//加油卡其他卡查询
export const queryOtherCard = async (params: any) => {
  return await apiGet(`/logistics/fuelCard/queryOtherCard`, params);
};
