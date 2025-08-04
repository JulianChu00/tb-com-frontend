import { layout } from '@/app';

/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:17
 * @LastEditTime: 2024-09-23 13:02:39
 */
export default [
  {
    path: '/index',
    name: '首页',
    component: './pageIndex/PageIndex',
    hideInMenu: true,
  },
  {
    path: '/settleDetail',
    name: '单据汇总详情',
    component: './pageIndex/SettleDetail',
    hideInMenu: true,
  },
  {
    path: '/settleSum',
    name: '单据汇总',
    component: './pageIndex/SettleSum',
    hideInMenu: true,
    layout: false,
  },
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
      {
        path: '/basic/driver',
        name: '司机管理',
        component: './basicManage/driverManage/Index',
      },
      {
        path: '/basic/car',
        name: '车辆管理',
        component: './basicManage/carManage/Index',
      },
      {
        path: '/basic/car/add',
        name: '新增车辆管理',
        component: './basicManage/carManage/add/Index',
        hideInMenu: true,
      },
      {
        path: '/basic/freight',
        name: '运费归属管理',
        component: './accountingStrategy/freight/Index',
      },
      {
        path: '/basic/audit',
        name: '审核管理',
        component: './basicManage/auditManage/Index',
      },
      {
        path: '/basic/signerManage',
        name: '签收人管理',
        component: './system/signerManage/Index',
      },
    ],
  },
  {
    path: '/expense',
    name: '费用清单',
    icon: 'AuditOutlined',
    routes: [
      {
        path: '/expense',
        redirect: '/expense/carrierSettlement',
      },
      {
        path: '/expense/carrier',
        name: '承运商结算',
        component: './expense/carrierSettlement/Index',
      },
      {
        path: '/expense/carrier/pig',
        name: '承运商结算-生猪',
        component: './expense/carrierSettlement/PigTable',
      },
      {
        path: '/expense/carrier/feed',
        name: '承运商结算-饲料',
        component: './expense/carrierSettlement/FeedTable',
      },
      {
        path: '/expense/carrier/payment',
        name: '承运商-付款申请管理',
        component: './expense/carrierSettlement/payment/Index',
      },
      {
        path: '/expense/customer',
        name: '客户(汉世伟)结算',
        component: './expense/customerSettlement/Index',
      },
      {
        path: '/expense/customer/pig',
        name: '客户(汉世伟)结算-生猪',
        component: './expense/customerSettlement/PigTable',
      },
      {
        path: '/expense/customer/feed',
        name: '客户(汉世伟)结算-饲料',
        component: './expense/customerSettlement/FeedTable',
      },
      {
        path: '/expense/carrier/cold',
        name: '承运商-冷链结算',
        component: './expense/coldSettlement/Index',
      },
      {
        path: '/expense/payment',
        name: '付款申请管理',
        component: './expense/payment/Index',
      },
    ],
  },
  {
    path: '/regionexpense',
    name: '大区费用清单',
    icon: 'AuditOutlined',
    routes: [
      {
        path: '/regionexpense',
        redirect: '/regionexpense/centerSettlement',
      },
      {
        path: '/regionexpense/center/pig',
        name: '大区-中心结算-生猪',
        component: './regionexpense/centerSettlement/PigTable',
      },
      {
        path: '/regionexpense/center/feed',
        name: '大区-中心结算-饲料',
        component: './regionexpense/centerSettlement/FeedTable',
      },
      {
        path: '/regionexpense/center',
        name: '大区-中心结算',
        component: './regionexpense/centerSettlement/Index',
      },
      {
        path: '/regionexpense/carrier',
        name: '大区-承运商结算',
        component: './regionexpense/carrierSettlement/Index',
      },
      {
        path: '/regionexpense/carrier/pig',
        name: '大区-承运商结算-生猪',
        component: './regionexpense/carrierSettlement/PigTable',
      },
      {
        path: '/regionexpense/carrier/feed',
        name: '大区-承运商结算-饲料',
        component: './regionexpense/carrierSettlement/FeedTable',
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
        routes: [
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
        ],
      },
      {
        path: '/logistics/coldOrder',
        name: '冷链订单管理',
        routes: [
          {
            path: '/logistics/coldOrder',
            redirect: '/logistics/coldOrder/list',
          },
          {
            path: 'list',
            name: '冷链订单管理',
            component: './logistics/coldOrderListManage/Index',
            hideInMenu: true,
          },
          {
            path: 'coldDispatch',
            hideInMenu: true,
            name: '冷链订单调度',
            component: './logistics/coldOrderListManage/DispatchPage',
          },
        ],
      },
      {
        path: '/logistics/coldTransportOrder',
        name: '食品运输单',
        routes: [
          {
            path: '/logistics/coldTransportOrder',
            redirect: '/logistics/coldTransportOrder/list',
          },
          {
            path: '/logistics/coldTransportOrder/list',
            name: '食品运输单',
            component: './logistics/coldTransportOrder/Index',
          },
          {
            path: '/logistics/coldTransportOrder/detail',
            hideInMenu: true,
            name: '运输单详情',
            component: './logistics/coldTransportOrder/Detail',
          },
        ],
      },
      {
        path: '/logistics/transportOrder',
        name: '运输单管理',
        routes: [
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
            path: '/logistics/transportOrder/GPSDetail',
            hideInMenu: true,
            name: 'GPS查询',
            component: './logistics/transportOrderManage/gpsMap/GPSDetail',
          },
        ],
      },

      {
        path: '/logistics/coldChainOrder',
        name: '冷链运输单管理',
        hideInMenu: true,
        routes: [
          {
            path: '/logistics/coldChainOrder',
            redirect: '/logistics/coldChainOrder/list',
          },
          {
            path: '/logistics/coldChainOrder/list',
            name: '运输单管理列表',
            component: './logistics/coldChainTransManage/Index',
            hideInMenu: true,
          },
          {
            path: '/logistics/coldChainOrder/transportOrderDetail',
            hideInMenu: true,
            name: '运输单详情',
            component: './logistics/coldChainTransManage/ColdTransportPage',
          },
        ],
      },
      {
        path: '/logistics/mileageProofManage',
        name: '里程校对管理',
        component: './logistics/mileageProofManage/Index',
      },
      {
        path: '/logistics/reservationChange',
        hideInMenu: true,
        name: '预订单变动记录',
        component: './logistics/reservationChange/Index',
      },
    ],
  },
  {
    path: '/statistics',
    name: '统计模块',
    hideInMenu: false,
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
      {
        path: '/statistics/transportOrder',
        name: '运输单统计',
        component: './statistics/transportOrder/Index',
      },
      {
        path: '/statistics/business',
        name: '业务统计',
        component: './statistics/business/Index',
      },
      {
        path: '/statistics/feed',
        name: '饲料报表',
        component: './statistics/feed/Index',
      },
      {
        path: '/statistics/pig',
        name: '生猪报表',
        component: './statistics/pig/Index',
      },
      {
        path: '/statistics/unlock',
        name: '业务操作解锁',
        component: './statistics/operationUnlock/Index',
      },
      {
        path: '/statistics/abnormal',
        name: '单据异常处理',
        component: './statistics/handleAbnormal/Index',
      },
      {
        path: '/statistics/dispatchScreen',
        name: '数据大屏',
        component: './dispatchScreen/Index',
      },
      {
        path: '/statistics/businessDashboard',
        name: '业务看板',
        hideInMenu: true,
        component: './dispatchScreen/businessDashboard/Index',
      },
      {
        path: '/statistics/dataSummary',
        name: '业务数据汇总',
        hideInMenu: true,
        component: './dispatchScreen/dataSummary/DataSummaryIndex',
      },
    ],
  },
  {
    path: '/accountingStrategy',
    name: '计费策略',
    icon: 'AuditOutlined',
    routes: [
      {
        path: 'rule',
        name: '计费规则管理',
        component: './accountingStrategy/rule/Index',
      },
      {
        path: 'feedCarRule',
        name: '大区维护饲料车计费规则',
        component: './accountingStrategy/feedCarRule/Index',
      },
      {
        path: 'ruleTemplate',
        name: '规则文件管理',
        component: './accountingStrategy/RuleTemplate/Index',
      },
    ],
  },
  {
    path: '/warningCenter',
    name: '预警中心',
    icon: 'AlertOutlined',
    routes: [
      {
        path: '/warningCenter',
        redirect: '/warningCenter/warningSetting',
      },
      {
        path: '/warningCenter/warningSetting',
        name: '安全报警设置',
        component: './warningCenter/WarningSetting',
      },
      {
        path: '/warningCenter/lineManage',
        name: '线路管理',
        component: './warningCenter/LineManage',
      },
      {
        path: '/warningCenter/VehicleNewLocation',
        name: '车辆最新位置',
        component: './warningCenter/VehicleNewLocation',
      },
      {
        path: '/warningCenter/VehicleDriveLine',
        name: '车辆行驶轨迹',
        component: './warningCenter/VehicleDriveLine',
      },
      {
        path: '/warningCenter/TaskList',
        name: '任务清单',
        component: './warningCenter/TaskList',
      },
      {
        path: '/warningCenter/carpoolWaybill',
        name: '拼车运单',
        component: './warningCenter/carpoolWaybill/Index',
      },
      {
        path: '/warningCenter/VehicleEquipmentPosition',
        name: '车辆设备实时定位',
        component: './warningCenter/VehicleEquipmentPosition',
      },
      {
        path: '/warningCenter/VehicleEquipmentTrack',
        name: '车辆设备轨迹回放',
        component: './warningCenter/VehicleEquipmentTrack',
      },
      {
        path: '/warningCenter/warningStatistics',
        name: '预警统计',
        component: './warningCenter/WarningStatistics',
      },
      {
        path: '/warningCenter/warningRecord',
        name: '预警记录及处理',
        component: './warningCenter/WarningRecord',
      },
      {
        path: '/warningCenter/DeviceSum',
        name: '食品设备统计',
        component: './warningCenter/DeviceSum',
      },
    ],
  },
  {
    path: '/carCenter',
    name: '车管中心',
    icon: 'AlertOutlined',
    routes: [
      {
        path: '/carCenter',
        redirect: '/carCenter/gasFillingCard',
      },
      {
        path: '/carCenter/gasFillingCard',
        name: '加油卡管理',
        component: './carManageCenter/gasFillingCard/Index',
      },
      {
        path: '/carCenter/gasFillingRecord',
        name: '加油记录明细',
        component: './carManageCenter/gasFillingRecord/Index',
      },
      {
        path: '/carCenter/gasCardMonthStatement',
        name: '油卡月结交易明细',
        component: './carManageCenter/gasCardMonthStatement/Index',
      },
      {
        path: '/carCenter/etcCard',
        name: 'ETC卡管理',
        component: './carManageCenter/etcCard/Index',
      },
      {
        path: '/carCenter/roadTollRecord',
        name: '过路费记录明细',
        component: './carManageCenter/roadTollRecord/Index',
      },
      {
        path: '/carCenter/roadTollMonthly',
        name: '过路费月结交易明细',
        component: './carManageCenter/roadTollMonthly/Index',
      },
      {
        path: '/carCenter/tollAnalysis',
        name: '过路费分析',
        component: './carManageCenter/tollAnalysis/Index',
      },
      {
        path: '/carCenter/fuelAnalysis',
        name: '油耗分析',
        component: './carManageCenter/fuelAnalysis/Index',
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
      {
        path: '/systemManage/parameter',
        name: '参数管理',
        component: './system/parameter/Index',
      },
      {
        path: '/systemManage/operationLog',
        name: '操作日志',
        component: './system/operationLog/Index',
      },
      {
        path: '/systemManage/signerManage',
        name: '签收人管理',
        component: './system/signerManage/Index',
      },
    ],
  },

  {
    path: '/',
    redirect: '/index',
  },
  {
    component: './404',
  },
];
