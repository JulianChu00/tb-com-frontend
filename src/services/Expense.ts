/*
 * @fileTile:费用清单
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-16 13:13:03
 * @LastEditTime: 2024-03-01 14:09:40
 */
// import axios from 'axios';
import { apiPost, apiGet } from '@/utils/axiosFn';
import { message } from 'antd';
// import { getToken } from '@/utils/session';
/**
 * @description: 承运商结算-生猪
 * @return {*}
 * @author: zsf
 */
// 查询列表
export const carrierPigList = async (params: any) => {
  const data: any = await apiPost(`/logistics/settle/carrier/pig/list`, params);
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
//承运商-生猪-处理异常单据
export const carrierPigAbnormalEdit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/abnormalEdit`, data);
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
//保存数据-不重算
export const carrierPigSapSaveNoSettle = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/saveNoSettle`, data);
};
//包月费用分摊
export const carrierPigSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/share`, data);
};
// 合作包月分摊批量修改
export const carrierPigModifyMonthlyAllocation = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/modifyMonthlyAllocation`, data);
};
// 批量导入
export const carrierBatchPigImport = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/batchImport`, data);
};
// 再次修订
export const carrierPigRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/rollback`, data);
};
// 重新结算
export const carrierPigResetSettlement = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/resetSettle`, data);
};
// 手动修改
export const carrierPigManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/manuallyModify`, data);
};
// 查询单个结算单的审批历史
export const getCarrierPigHistoryById = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/carrier/pig/getHistoryById`, params);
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
  const data: any = await apiPost(`/logistics/settle/carrier/feed/list`, params);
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
//承运商-饲料-处理异常单据
export const carrierFeedAbnormalEdit = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/abnormalEdit`, data);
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
//保存数据-不重算
export const carrierFeedSapSaveNoSettle = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/saveNoSettle`, data);
};
//包月费用分摊
export const carrierFeedSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/share`, data);
};
// 合作包月分摊批量修改
export const carrierFeedModifyMonthlyAllocation = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/modifyMonthlyAllocation`, data);
};
// 再次修订
export const carrierFeedRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/rollback`, data);
};
// 重新结算
export const carrierFeedResetSettlement = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/resetSettle`, data);
};
// 批量导入
export const carrierBatchFeedImport = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/batchImport`, data);
};
// 手动修改
export const carrierFeedManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/feed/manuallyModify`, data);
};
// 查询单个结算单的审批历史
export const getCarrierFeedHistoryById = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/carrier/feed/getHistoryById`, params);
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
 * @description: // 客户结算单-生猪
 * @param {any} params
 * @return {*}
 * @author: zsf
 */
// 查询列表
export const customerPigList = async (params: any) => {
  const data: any = await apiPost(`/logistics/settle/customer/pig/list`, params);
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
export const customerPigCompositeSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/compositeSubmit`, data);
};
//回退当前费用
export const customerPigFallback = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/fallback`, data);
};
//财务核对完成
export const customerPigFinanceSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/financeSubmit`, data);
};
//上传SAP
export const customerPigSapSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/sapSubmit`, data);
};
//临时保存
export const customerPigSapSave = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/save`, data);
};
// 保存数据-不重算
export const customerPigSapSaveNoSettle = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/saveNoSettle`, data);
};
//包月费用分摊
export const customerPigSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/share`, data);
};
// 合作包月分摊批量修改
export const customerPigModifyMonthlyAllocation = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/modifyMonthlyAllocation`, data);
};
// 再次修订
export const customerPigRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/rollback`, data);
};
// 重新结算
export const customerPigResetSettlement = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/resetSettle`, data);
};
// 批量导入
export const customerBatchPigImport = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/batchImport`, data);
};
// export const customerBatchPigImport = async (data: any) => {
//   return axios({
//     headers:{
//       Authorization: getToken(),
//     },
//     method: 'post',
//     url: '/logistics/settle/customer/pig/batchImport',
//     data,
//     timeout: 180 * 1000
//   });
// }

// 手动修改
export const customerPigManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/manuallyModify`, data);
};
// 查询单个结算单的审批历史
export const getCustomerPigHistoryById = async (params: any) => {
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
 * @description: // 客户结算单-饲料
 * @param {any} params
 * @return {*}
 * @author: zsf
 */
// 查询列表
export const customerFeedList = async (params: any) => {
  const data: any = await apiPost(`/logistics/settle/customer/feed/list`, params);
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
export const customerFeedCompositeSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/compositeSubmit`, data);
};
//客户-饲料-处理异常单据
export const customerFeedAbnormalEdit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/abnormalEdit`, data);
};
//回退当前费用
export const customerFeedFallback = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/fallback`, data);
};
//财务核对完成
export const customerFeedFinanceSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/financeSubmit`, data);
};
//上传SAP
export const customerFeedSapSubmit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/sapSubmit`, data);
};
//临时保存
export const customerFeedSapSave = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/save`, data);
};
//保存数据-不重算
export const customerFeedSapSaveNoSettle = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/saveNoSettle`, data);
};
//包月费用分摊
export const customerFeedSapShare = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/share`, data);
};
// 合作包月分摊批量修改
export const customerFeedModifyMonthlyAllocation = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/modifyMonthlyAllocation`, data);
};
// 再次修订
export const customerFeedRollback = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/rollback`, data);
};
// 重新结算
export const customerFeedResetSettlement = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/resetSettle`, data);
};
// 批量导入
export const customerBatchFeedImport = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/batchImport`, data);
};
// 手动修改
export const customerFeedManuallyModify = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/feed/manuallyModify`, data);
};
// 查询单个结算单的审批历史
export const getCustomerFeedHistoryById = async (params: any) => {
  const data: any = await apiGet(`/logistics/settle/customer/feed/getHistoryById`, params);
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
// 导出最新月对账数据
export const monDataLastExport = async (data: any) => {
  return await apiGet(`/logistics/settle/mon/export/monDataLastExport`, data);
};
// 导出全部月对账数据
export const monDataAllExport = async (data: any) => {
  return await apiGet(`/logistics/settle/mon/export/monDataAllExport`, data);
};
// 导出月变动对账数据
export const monDataDiffExport = async (data: any) => {
  return await apiGet(`/logistics/settle/mon/export/monDataDiffExport`, data);
};
// 重新结算
export const resetSettlement = async (data: any) => {
  return await apiPost(`/logistics/transportOrder/resetSettlement`, data);
};
// 保底费用计算车辆查询
export const calcGuaranteeList = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/calcGuaranteeList`, data);
};
// 保底费用补贴
export const confirmGuarantee = async (data: any) => {
  return await apiPost(`/logistics/settle/carrier/pig/confirmGuarantee`, data);
};
// 创建付款申请单
export const mergeSettleToPayment = async (data: any) => {
  return await apiPost(`/logistics/payment/mergeSettleToPayment`, data);
};
export const mergeSettleToPaymentKaiwuApi = async (data: any) => {
  return await apiPost(`/logistics/payment/mergeSettleToPaymentKaiwu`, data);
};
// 创建付款申请单
export const modifyCostCenter = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/modifyCostCenter`, data);
};
//客户-生猪-处理异常单据
export const customerPigAbnormalEdit = async (data: any) => {
  return await apiPost(`/logistics/settle/customer/pig/abnormalEdit`, data);
};
{
  /***********************************付款申请管理******************************************/
}
// 查询付款费用列表
export const getPaymentList = async (params: any) => {
  const data: any = await apiPost(`/logistics/payment/list`, params);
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
// 删除付款单
export const removePayment = async (data: any) => {
  return await apiPost(`/logistics/payment/removeAndResetById?ids=${data.join(',')}`, {});
};
// 提交OA申请
export const createOAApply = async (data: any) => {
  return await apiPost(`/logistics/payment/createOAApply`, data);
};
export const createOAApplyKaiwuApi = async (data: any) => {
  return await apiPost(`/logistics/payment/createOAApplyKaiwu`, data);
};
// .获取付款申请单对应结算单明细
export const getSettleListById = async (params: any) => {
  return await apiGet(`/logistics/payment/getSettleListById`, params);
};
// 创建OA申请单检查
export const createOAApplyCheck = async (data: any) => {
  return await apiPost(`/logistics/payment/createOAApplyCheck`, data);
};
// OA删除申请
export const removeOAApply = async (id: any) => {
  return await apiPost(`/logistics/payment/removeOAApply?requestId=${id}`, {});
};
// OA撤回申请
export const revokeOAApply = async (id: any) => {
  return await apiPost(`/logistics/payment/revokeOAApply?requestId=${id}`, {});
};