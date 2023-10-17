/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-10-17 15:53:58
 * @LastEditTime: 2023-10-17 16:00:48
 */
// 数据管理
import { apiPost, apiGet } from '@/utils/axiosFn';
// 业务操作解锁列表
export const getOrderApplyUnlockList = async (params: any) => {
  const data: any = await apiGet(`/logistics/orderApplyUnlock/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
