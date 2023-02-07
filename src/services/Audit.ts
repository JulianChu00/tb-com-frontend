import { apiPost, apiGet } from '@/utils/axiosFn';

// 查询审核列表
export const queryAuditList = async (params: any) => {
  const data: any = await apiGet(`/logistics/audit/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 审核通过
export const auditPass = async (data: any) => {
  return await apiPost(`/logistics/audit/pass`, data);
};
// 审核驳回
export const auditReject = async (data: any) => {
  return await apiPost(`/logistics/audit/reject`, data);
};
// 审核删除
export const auditDel = async (data: any) => {
  return await apiPost(`/logistics/audit/del`, data);
};
// 获取审核目标详细信息
export const getTargetInfo = async (data: any) => {
  return await apiGet(`/logistics/audit/getTargetInfo`, data);
};
// 获取审核目标详细信息
export const getOldTargetInfo = async (data: any) => {
  return await apiGet(`/logistics/audit/getOldTargetInfo`, data);
};
// 审核类型列表
export const getAuditTargetTypeList = async (data: any) => {
  return await apiGet(`/logistics/audit/getAuditTargetTypeList`, data);
};
// 操作类型列表
export const getOptTypeList = async (data: any) => {
  return await apiGet(`/logistics/audit/getOptTypeList`, data);
};
// 审核状态列表
export const getAuditStatusList = async (data: any) => {
  return await apiGet(`/logistics/audit/getAuditStatusList`, data);
};

const API = {
  queryAuditList,
  auditPass,
  auditReject,
  auditDel,
  getTargetInfo,
  getOldTargetInfo,
  getAuditTargetTypeList,
  getOptTypeList,
  getAuditStatusList
}

export default API