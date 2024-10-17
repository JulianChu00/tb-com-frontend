/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-30 13:43:07
 * @LastEditTime: 2024-09-26 16:07:30
 */
/**
 * 计费规则
 */
import { apiPost, apiGet } from '@/utils/axiosFn';

// ------------------计费规则管理------------------
// 主规则条件查询
export const getAllSettleRule = async (data: any) => {
  return await apiGet(`/logistics/settleRule/queryAllSettleRule`, data);
};
// 通过主规则和费用code查询计费规则明细
export const queryItemListByFeeCode = async (data: any) => {
  return await apiGet(`/logistics/settleRuleItem/queryItemListByFeeCode`, data);
};
// 通过主规则编号查询计算类计费项配置
export const queryCalcListByRuleCode = async (data: any) => {
  return await apiGet(`/logistics/settleRuleFixedFee/queryCalcListByRuleCode`, data);
};
// 通过主规则编号查询固定费用计费项配置
export const queryListByRuleCode = async (data: any) => {
  return await apiGet(`/logistics/settleRuleFixedFee/queryListByRuleCode`, data);
};
// 修改主规则计费开关
export const updateFeeSwitch = async (data: any) => {
  return await apiPost(`/logistics/settleRule/billingSwitchOperate`, data);
};
// 修改结算主规则
export const updateMainRules = async (data: any) => {
  return await apiPost(`/logistics/settleRule/updateSettleRule`, data);
};
// 修改主规则每行固定规则计费项开关
export const updateMainRowSwitchRules = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFixedFee/enableOperate`, data);
};
// 修改主规则每行固定规则计费项开关-OA审核
export const updateMainRowSwitchRulesApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFixedFee/enableOperateApply`, data);
};
// 修改主规则每行费用说明
export const updateMainRowDescRules = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFixedFee/updateFixedFee`, data);
};
// 修改主规则每行费用说明
export const updateMainRowDescRulesApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFixedFee/updateFixedFeeApply`, data);
};
// 明细项修改
export const updateItemRule = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/updateRuleItem`, data);
};
// 明细项修改(OA审核)
export const updateRuleItemApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/updateRuleItemApply`, data);
};
// 明细项修改-触发短信
export const updateRuleItemAndSms = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/updateRuleItemAndSms`, data);
};
// 通过主规则和费用code查询计费规则明细--饲料运输规则明细
export const queryItemListForFarmByFeeCode = async (data: any) => {
  return await apiGet(`/logistics/settleRuleItem/queryItemListForFarmByFeeCode`, data);
};
// 删除单行规则明细--饲料运输规则明细
export const deleteRowById = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/deleteById?id=${data.id}`, {});
};

// 删除单行规则明细--饲料运输规则明细
export const deleteRowByIdApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/batchDeleteApply`, data);
};
// 结算规则明细项删除，发送短信（最后一条，需要重置主规则值为空）
export const deleteAndSmsById = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/deleteAndSmsById?id=${data.id}`, {});
};
// 结算规则明细项删除，发送短信（最后一条，需要重置主规则值为空）
export const deleteAndSmsByIdApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/batchDeleteApply`, data);
};
// 固定场车牌、车牌号规则-查询结算主规则列表
export const queryFixedFactoryPlateList = async (data: any) => {
  return await apiGet(`/logistics/settleRule/queryFixedFactoryPlateList`, data);
};
// 固定场车牌规则----新增保存
export const addFixedFactoryPlate = async (data: any) => {
  return await apiPost(`/logistics/settleRule/add4FixedFactoryPlate`, data);
};
// 固定场车牌规则----新增保存-OA审核
export const add4FixedFactoryPlateApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/add4FixedFactoryPlateApply`, data);
};
// 固定场车牌规则、车牌号规则-----删除
export const deleteSettleRuleByRuleCode = async (data: any) => {
  return await apiPost(
    `/logistics/settleRule/deleteSettleRuleByRuleCode?ruleCode=${data.ruleCode}`,
    {},
  );
};

// 固定场车牌规则、车牌号规则-----删除
export const deleteSettleRuleByRuleCodeApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/deleteSettleRuleByRuleCodeApply`, data);
};
// 固定场车牌规则----修改
export const updateFixedFactoryPlate = async (data: any) => {
  return await apiPost(`/logistics/settleRule/update4FixedFactoryPlate`, data);
};
// 固定场车牌规则----修改-OA审核
export const update4FixedFactoryPlateApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/update4FixedFactoryPlateApply`, data);
};
// 车牌号规则----新增
export const add4CarrierPlateNumber = async (data: any) => {
  return await apiPost(`/logistics/settleRule/add4CarrierPlateNumber`, data);
};
// 车牌号规则----新增OA审核
export const add4CarrierPlateNumberApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/add4CarrierPlateNumberApply`, data);
};

// 车牌号规则----新增
export const update4CarrierPlateNumber = async (data: any) => {
  return await apiPost(`/logistics/settleRule/update4CarrierPlateNumber`, data);
};
// 车牌号规则----新增
export const update4CarrierPlateNumberApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/update4CarrierPlateNumberApply`, data);
};
// 车牌号规则----新增、编辑
export const update3007GLBTF = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/update3007GLBTF`, data);
};
// 公里费补贴结算-OA审核
export const update3007GLBTFApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/update3007GLBTFApply`, data);
};
// 公里补贴结算规则----价格改为0
export const updateFeeValueZeroByIds = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/updateFeeValueZeroByIds`, data);
};
// 公里补贴结算规则----价格改为0-OA审核
export const updateFeeValueZeroByIdsApply = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/updateFeeValueZeroByIdsApply`, data);
};
// 手动同步大区饲料车规则
export const feedCarRuleSyncBatch = async (data: any) => {
  return await apiPost(`/logistics/settleRuleItem/feedCarRuleSyncBatch`, data);
};
// 规则模板管理列表查询
export const getSettleRuleFileList = async (params: any) => {
  const data: any = await apiGet(`/logistics/settleRuleFile/getSettleRuleFileList`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 新增规则模板
export const saveSettleRuleFile = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFile/saveSettleRuleFile`, data);
};
// 更新规则模板
export const updateSettleRuleFile = async (data: any) => {
  return await apiPost(`/logistics/settleRuleFile/updateSettleRuleFile`, data);
};
// 更新注规则（走OA申请）
export const updateSettleRuleApply = async (data: any) => {
  return await apiPost(`/logistics/settleRule/updateSettleRuleApply`, data);
};

// 运输单预结算规则查询
export const querySettleRuleDetailByTransportOrderNo = async (data: any) => {
  return await apiGet(`/logistics/settleRule/querySettleRuleDetailByTransportOrderNo`, data);
};
