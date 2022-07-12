/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-03-09 07:59:49
 * @LastEditTime: 2022-07-07 13:09:37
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
  const data: any = await apiGet(`/api/auth/role-auth`, params)
  if (data === 'error') {
    return []
  }
  let menus = data.Menus;
  let btnAuthList = data.Buttons;
  let tempList = <any>[]

  Object.keys(btnAuthList).forEach(index=>{
    Object.keys(btnAuthList[index].Values).forEach(itemI=>{
      tempList.push(`${btnAuthList[index].Path}/${btnAuthList[index].Values[itemI].Name}`)
    })
  })
  sessionStorage.setItem('btnAuthList', JSON.stringify(tempList))

  return fixMenuItem(menus)
};
