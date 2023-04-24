/**
 * 运费模块接口
 */
import { apiPost, apiGet } from '@/utils/axiosFn';

// ------------------运费归属管理------------------
// 获取公司树
export const getTree = async (data: any) => {
  return await apiGet(`/logistics/freightAttribution/getTree`, data);
};
// 模糊查询公司
export const fuzzyQueryCompany = async (data: any) => {
  return await apiGet(`/logistics/freightAttribution/queryCompany`, data);
};
// 新增公司
export const addCompany = async (params: any) => {
  return await apiPost(`/logistics/freightAttribution/addCompany`, params);
};
// 删除公司
export const deleteCompany = async (params: any) => {
  return await apiPost(`/logistics/freightAttribution/deleteCompany`, params);
};
// 修改公司
export const updateCompany = async (params: any) => {
  return await apiPost(`/logistics/freightAttribution/updateCompany`, params);
};
// 根据组织节点查询公司
export const getChildList = async (data: any) => {
  return await apiGet(`/logistics/freightAttribution/getChildList`, data);
};
// 查询全量公司
export const queryAllCompany = async () => {
  return await apiGet(`/logistics/freightAttribution/queryAllCompany`, '');
};
// 批量更新
export const saveFreightFarmRelationList = async () => {
  return await apiPost(`/logistics/freightAttribution/saveFreightFarmRelationList`, {});
};
// 单行更新
export const saveFreightFarmRelation = async (params: any) => {
  return await apiPost(`/logistics/freightAttribution/saveFreightFarmRelation`, params);
};

// 查询关联猪场
export const selectByFarmCode = async (params: any) => {
  return await apiGet(`/logistics/freightAttribution/selectByFarmCode`, params);
};

// 查询关联猪场
export const getFeedUnitByCompanyCodes = async (params: any) => {
  return await apiPost(`/logistics/freightAttribution/getFeedUnitByCompanyCodes`, params);
};
// 查询所属大区
export const queryAllRegion = async () => {
  return await apiGet(`/logistics/freightAttribution/region/queryAll`, {});
};
