/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-03-09 07:59:49
 * @LastEditTime: 2022-07-28 13:45:14
 */
import menu from '@/locales/bn-BD/menu';
import { apiPost, apiGet } from '@/utils/axiosFn';
import routesList from '../../config/routes';

import {fixMenuItem} from '@/utils/fixMenuItem'
// 获取冷链订单类型
export const getDictDataList = async (data: any) => {
  return await apiGet(`/system/dict/data/list`, data);
};
/**
 * @description: 动态菜单
 * @param {*} data
 * @return {*}
 */
// 菜单信息
export const queryCurrentUserMenus = async (params: any) => {
  const data: any = await apiGet(`/system/menu/getRouters`, params)
  if (data === 'error') {
    return []
  }
  let menus = data.data;

  return fixMenuItem(menus)
};
