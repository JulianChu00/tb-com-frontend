/**
 * 计费规则
 */
 import { apiPost, apiGet } from '@/utils/axiosFn';

 // ------------------计费规则管理------------------
 // 主规则条件查询
 export const getAllSettleRule = async (data: any) => {
   return await apiGet(`/logistics/settleRule/getAllSettleRule`, data);
 };