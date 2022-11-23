/*
 * @fileTile:费用清单
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-16 13:13:03
 * @LastEditTime: 2022-11-23 18:20:53
 */
import { apiPost, apiGet } from '@/utils/axiosFn';
import { message } from 'antd';
/**
 * @description: 承运商结算-生猪
 * @return {*}
 * @author: zsf
 */
// 查询列表
export const carrierPigList = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/carrier/pig/list`, params);
  if (data.code === 200) {
    return {
      success: true,
      data: data.rows,
      total: data.total,
    };
  }
  message.error(data.msg || '查询失败');
  return {
    success: true,
    data: [],
    total: 0,
  };
};
//综合部核对完成
export const carrierPigCompositeSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/compositeSubmit`, data);
};
//回退当前费用
export const carrierPigFallback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/fallback`, data);
};
//财务核对完成
export const carrierPigFinanceSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/financeSubmit`, data);
};
//上传SAP
export const carrierPigSapSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/sapSubmit`, data);
};
//临时保存
export const carrierPigSapSave = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/save`, data);
};
//包月费用分摊
export const carrierPigSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/share`, data);
};
// 批量导入
export const batchPigImport = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/batchImport`, data);
};
// 再次修订
export const pigRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/rollback`, data);
};
// 手动修改
export const pigManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/manuallyModify`, data);
};
// 查询单个结算单的审批历史
export const getPigHistoryById = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/customer/pig/getHistoryById`, params);
  if (data.code === 200) {
    return {
      success: true,
      data: data.rows,
      total: data.total,
    };
  }
  message.error(data.msg || '查询失败');
  return {
    success: true,
    data: [],
    total: 0,
  };
};

/**
 * @description: // 承运商---饲料结算
 * @param {any} params
 * @return {*}
 * @author: zsf
 */
// 查询列表
export const carrierFeedList = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/carrier/feed/list`, params);
  if (data.code === 200) {
    return {
      success: true,
      data: data.rows,
      total: data.total,
    };
  }
  message.error(data.msg || '查询失败');
  return {
    success: true,
    data: [],
    total: 0,
  };
};
//综合部核对完成
export const carrierFeedCompositeSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/compositeSubmit`, data);
};
//回退当前费用
export const carrierFeedFallback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/fallback`, data);
};
//财务核对完成
export const carrierFeedFinanceSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/financeSubmit`, data);
};
//上传SAP
export const carrierFeedSapSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/sapSubmit`, data);
};
//临时保存
export const carrierFeedSapSave = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/save`, data);
};
//包月费用分摊
export const carrierFeedSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/share`, data);
};
// 再次修订
export const feedRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/rollback`, data);
};
// 批量导入
export const batchFeedImport = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/batchImport`, data);
};
// 手动修改
export const feedManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/manuallyModify`, data);
};
