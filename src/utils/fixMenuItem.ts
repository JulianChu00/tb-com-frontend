/*
 * @Author: yxr
 * @Date: 2022-03-25 17:03:14
 * @LastEditTime: 2022-07-29 09:38:43
 * @LastEditors: Please set LastEditors
 */
import React from 'react';
import { MenuDataItem } from '@ant-design/pro-layout';
import * as allIcons from '@ant-design/icons';

// FIX从接口获取菜单时icon为string类型
export const fixMenuItemIcon = (menus: MenuDataItem[]): MenuDataItem[] => {
  if(!menus) return []
  menus.forEach((item) => {
    const { icon, children } = item
    if (typeof icon === 'string') {
      const fixIconName = icon.slice(0, 1).toLocaleUpperCase() + icon.slice(1)

      item.icon = React.createElement(allIcons[fixIconName] || allIcons[icon])
    }
    children && children.length > 0 ? item.children = fixMenuItemIcon(children) : null
  });
  return menus
};
// fix从接口获取的路由字段名及添加固定路由
export const fixMenuItem = (data: MenuDataItem[]) => {
  let tempMenus = JSON.parse(JSON.stringify(data).replace(/path/g, "path").replace(/title/g, "name").replace(/children/g, "routes").replace(/component/g, 'component').replace(/icon/g, 'icon'));
  tempMenus.push(
  
    {
      path: '/index',
      name: '首页',
      component: './PageIndex',
      hideInMenu: true,
    },
    {
      path: '/logistics/dispatch',
      hideInMenu: true,
      name: '订单调度',
      component: './logistics/orderListManage/DispatchPage',
    },
    {
      path: '/logistics/coldDispatch',
      hideInMenu: true,
      name: '冷链订单调度',
      component: './logistics/coldOrderListManage/DispatchPage',
    },
    {
      path: '/logistics/transportOrderDetail',
      name: '运输单详情',
      hideInMenu: true,
      component: './logistics/transportOrderManage/transportOrderDetail',
    },
    {
      path: '/logistics/coldChainOrder',
      name: '冷链运输单管理',
      hideInMenu: true,
      component: './logistics/coldChainTransManage/Index',
    },
    {
      path: '/logistics/coldtransport',
      hideInMenu: true,
      name: '冷链运输单详情',
      component: './logistics/coldChainTransManage/ColdTransportPage',
    },
    {
      path: '/',
      redirect: '/login',
    },
    { component: './404', })
  return tempMenus
};

// 展平路由菜单结构
let newArr: any[] = []
export const filterArrForKey = (arr: any, value: any) => {
  arr.map((item: any) => {
    if (item.routes && item.routes.length) {
      item = {
        ...item,
        routes: filterArrForKey(item.routes, value)
      }
    }
    newArr.push(item)
  })
  return newArr
}
