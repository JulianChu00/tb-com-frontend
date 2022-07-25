/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-03-09 07:59:49
 * @LastEditTime: 2022-07-25 16:31:29
 */
import menu from '@/locales/bn-BD/menu';
import { apiPost, apiGet } from '@/utils/axiosFn';
import {fixMenuItem} from '@/utils/fixMenuItem'
/**
 * @description: 系统结构
 * @param {*} data
 * @return {*}
 * @author: zsf
 */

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
