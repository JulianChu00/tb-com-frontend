/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:52
 * @LastEditTime: 2022-07-23 11:40:20
 */
export default [
  {
    path: '/authorizedPage',
    name: '无权限',
    component: './AuthorizedPage',
    hideInMenu: true,
  },

  {
    path: '/login',
    layout: false,
    component: './login/Index',
  },
  {
    path: '/basic',
    name: '基础信息管理',
    icon: 'AuditOutlined',
    routes: [
      {
        path: '/basic',
        redirect: '/basic/carrier',
      },
      {
        path: '/basic/carrier',
        name: '承运商管理',
        component: './basicManage/carrierManage/Index',
      },

    ],
  },
  {
    path: '/logistics',
    name: '物流模块',
    icon: 'BarsOutlined',
    routes: [
      {
        path: '/logistics',
        redirect: '/logistics/file',
      },
      {
        path: '/logistics/file',
        name: '文件管理',
        component: './logistics/fileManage/Index',
      },
      {
        path: '/logistics/order',
        name: '订单管理',
        component: './logistics/orderListManage/Index',
      },
      {
        path: '/logistics/coldOrder',
        name: '冷链订单管理',
        component: './logistics/coldOrderListManage/Index',
      },
      {
        path: '/logistics/coldDispatch',
        hideInMenu: true,
        name:'冷链订单调度',
        component: './logistics/coldOrderListManage/DispatchPage',
      },
      {
        path: '/logistics/dispatch',
        hideInMenu: true,
        name:'订单调度',
        component: './logistics/orderListManage/DispatchPage',
      },
      {
        path: '/logistics/transportOrder',
        name: '运输单管理',
        hideInMenu: false,
        component: './logistics/transportOrderManage/Index',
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
        component: './logistics/coldChainOrderManage/Index',
      },
      {
        path: '/logistics/coldtransport',
        hideInMenu: true,
        component: './logistics/coldChainOrderManage/ColdTransportPage',
      },
      {
        path: '/logistics/coldTransportDetails',
        name: '冷链运输单详情',
        hideInMenu: true,
        component: './logistics/coldChainOrderManage/ColdTransportDetails',
      },
    ],
  },
  {
    path: '/statistics',
    name: '统计模块',
    hideInMenu: true,
    // icon: 'DesktopOutlined',
    routes: [
      {
        path: '/statistics',
        redirect: '/statistics/order',
      },
      {
        path: '/statistics/order',
        name: '订单统计',
        component: './statistics/orderList/Index',
      },

    ],
  },
  {
    path: '/systemManage',
    name: '系统管理',
    icon: 'SettingOutlined',
    routes: [
      {
        path: '/systemManage',
        redirect: '/systemManage/user',
      },
      {
        path: '/systemManage/user',
        name: '用户管理',
        component: './system/userManage/Index',
      },
      {
        path: '/systemManage/role',
        name: '角色管理',
        component: './system/roleManage/Index',
      },
      {
        path: '/systemManage/menu',
        name: '菜单管理',
        component: './system/menuManage/Index',
      },

    ],
  },

  {
    path: '/',
    redirect: '/basic/carrier',
  },
  {
    component: './404',
  },

];
