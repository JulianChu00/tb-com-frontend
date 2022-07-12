/*
 * @Author: yxr
 * @Date: 2022-03-25 17:03:14
 * @LastEditTime: 2022-05-12 09:00:51
 * @LastEditors: Please set LastEditors
 */
import React from 'react';
import { MenuDataItem } from '@ant-design/pro-layout';
import * as allIcons from '@ant-design/icons';

// FIX从接口获取菜单时icon为string类型
export const fixMenuItemIcon = (menus: MenuDataItem[]): MenuDataItem[] => {
  menus.forEach((item) => {
    const {icon, children} = item
    if (typeof icon === 'string') {
      const fixIconName = icon.slice(0, 1).toLocaleUpperCase() + icon.slice(1)

      item.icon = React.createElement(allIcons[fixIconName] || allIcons[icon])
    }
    children && children.length > 0 ? item.children = fixMenuItemIcon(children) : null
  });
  return menus
};


// 展平路由菜单结构
let newArr: any[] = []
export const filterArrForKey = (arr: any, value:any ) => {
  arr.map((item: any) => {
    if (item.routes && item.routes.length) {
      item = {
        ...item,
        routes: filterArrForKey( item.routes,  value )
      }
    }
    newArr.push(item)
  })
  return newArr
}
