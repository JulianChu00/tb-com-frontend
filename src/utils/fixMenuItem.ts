/*
 * @Author: yxr
 * @Date: 2022-03-25 17:03:14
 * @LastEditTime: 2024-10-28 13:21:57
 * @LastEditors: Please set LastEditors
 */
import React from 'react';
import { MenuDataItem } from '@ant-design/pro-layout';
import * as allIcons from '@ant-design/icons';

// FIX从接口获取菜单时icon为string类型
export const fixMenuItemIcon = (menus: MenuDataItem[]): MenuDataItem[] => {
  if (!menus) return [];
  menus.forEach((item) => {
    const { icon, children } = item;
    if (typeof icon === 'string') {
      const fixIconName = icon.slice(0, 1).toLocaleUpperCase() + icon.slice(1);

      item.icon = React.createElement(allIcons[fixIconName] || allIcons[icon]);
    }
    children && children.length > 0 ? (item.children = fixMenuItemIcon(children)) : null;
  });
  return menus;
};
// fix从接口获取的路由字段名及添加固定路由
export const fixMenuItem = (data: MenuDataItem[]) => {
  let tempMenus = JSON.parse(
    JSON.stringify(data)
      .replace(/path/g, 'path')
      .replace(/title/g, 'name')
      .replace(/children/g, 'routes')
      .replace(/component/g, 'component')
      .replace(/icon/g, 'icon'),
  );
  tempMenus.push(
    {
      path: '/index',
      name: '首页',
      component: './pageIndex/PageIndex',
      hideInMenu: true,
    },
    {
      path: '/settleDetail',
      name: '单据汇总详情',
      component: './pageIndex/settleDetail',
      hideInMenu: true,
    },
    {
      path: '/settleSum',
      name: '单据汇总',
      component: './pageIndex/SettleSum',
      hideInMenu: true,
      layout: false,
    },
    // {
    //   path: '/dispatchScreen',
    //   hideInMenu: true,
    //   name: '大屏',
    //   component: './dispatchScreen/Index',
    // layout: false,

    // },
    {
      path: '/logistics/order',
      redirect: '/logistics/order/list',
    },
    {
      path: '/logistics/order/list',
      name: '订单管理',
      component: './logistics/orderListManage/Index',
      hideInMenu: true,
    },
    {
      path: '/logistics/order/dispatch',
      hideInMenu: true,
      name: '订单调度',
      component: './logistics/orderListManage/DispatchPage',
    },
    {
      path: '/logistics/order/dispatchFeed',
      hideInMenu: true,
      name: '饲料订单调度',
      component: './logistics/orderListManage/DispatchFeedPage',
    },
    {
      path: '/logistics/order/anotherorder',
      hideInMenu: true,
      name: '订单调度',
      component: './logistics/orderListManage/DispatchPage',
    },
    {
      path: '/logistics/coldOrder',
      redirect: '/logistics/coldOrder/list',
    },
    {
      path: '/logistics/coldOrder/list',
      name: '冷链订单管理',
      component: './logistics/coldOrderListManage/Index',
      hideInMenu: true,
    },
    {
      path: '/logistics/coldOrder/coldDispatch',
      hideInMenu: true,
      name: '冷链订单调度',
      component: './logistics/coldOrderListManage/DispatchPage',
    },
    {
      path: '/logistics/transportOrder',
      redirect: '/logistics/transportOrder/list',
    },
    {
      path: '/logistics/transportOrder/list',
      name: '运输单管理列表',
      component: './logistics/transportOrderManage/Index',
      hideInMenu: true,
    },
    {
      path: '/logistics/transportOrder/transportOrderDetail',
      hideInMenu: true,
      name: '运输单详情',
      component: './logistics/transportOrderManage/transportOrderDetail',
    },
    {
      path: '/logistics/coldChainOrder',
      redirect: '/logistics/coldChainOrder/list',
    },
    {
      path: '/logistics/coldChainOrder/list',
      name: '运输单管理（冷链）',
      component: './logistics/coldChainTransManage/Index',
      hideInMenu: true,
    },
    {
      path: '/logistics/coldChainOrder/transportOrderDetail',
      hideInMenu: true,
      name: '运输单详情（冷链）',
      component: './logistics/coldChainTransManage/ColdTransportPage',
    },
    {
      path: '/basic',
      redirect: '/basic/carrier',
    },
    {
      path: '/basic/car/add',
      name: '新增车辆管理',
      component: './basicManage/carManage/add/Index',
      hideInMenu: true,
    },
    {
      path: '/logistics/transportOrder/GPSDetail',
      hideInMenu: true,
      name: 'GPS查询',
      component: './logistics/transportOrderManage/GPSDetail',
    },
    {
      path: '/logistics/order/createOrder',
      hideInMenu: true,
      name: '新增猪只订单',
      component: './logistics/orderListManage/CreateOrder',
    },
    {
      path: '/logistics/order/createFeedOrder',
      hideInMenu: true,
      name: '新增饲料订单',
      component: './logistics/orderListManage/CreateFeedOrder',
    },
    {
      path: '/logistics/coldTransportOrder/detail',
      hideInMenu: true,
      name: '运输单详情',
      component: './logistics/coldTransportOrder/Detail',
    },
    {
      path: '/statistics/dataSummary',
      name: '业务数据汇总',
      hideInMenu: true,
      component: './dispatchScreen/dataSummary/DataSummaryIndex',
    },
    // {
    //   path: '/basic/driver',
    //   name: '司机管理',
    //   component: './basicManage/driverManage/Index',
    // },
    // {
    //   path: '/logistics/transportOrderDetail',
    //   name: '运输单详情',
    //   hideInMenu: true,
    //   component: './logistics/transportOrderManage/transportOrderDetail',
    // },
    // {
    //   path: '/logistics/coldChainOrder',
    //   name: '冷链运输单管理',
    //   hideInMenu: true,
    //   component: './logistics/coldChainTransManage/Index',
    // },
    // {
    //   path: '/logistics/coldtransport',
    //   hideInMenu: true,
    //   name: '冷链运输单详情',
    //   component: './logistics/coldChainTransManage/ColdTransportPage',
    // },
    {
      path: '/',
      redirect: '/index',
    },
    { component: './404' },
  );
  return tempMenus;
};

// 展平路由菜单结构
let newArr: any[] = [];
export const filterArrForKey = (arr: any, value: any) => {
  arr.map((item: any) => {
    if (item.routes && item.routes.length) {
      item = {
        ...item,
        routes: filterArrForKey(item.routes, value),
      };
    }
    newArr.push(item);
  });
  return newArr;
};
