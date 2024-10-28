import type { MenuDataItem, Settings as LayoutSettings } from '@ant-design/pro-layout';
import { PageLoading } from '@ant-design/pro-layout';
import type { RunTimeLayoutConfig } from 'umi';
import { history, KeepAlive } from 'umi';
// import RightContent from '@/components/RightContent';
import Footer from '@/components/Footer';
import RightContent from '@/components/RightContent/index';
// import { currentUser as queryCurrentUser } from './services/ant-design-pro/api';
import defaultSettings from '../config/defaultSettings';
import { IMAGE_PATH, deviceSumUrl } from '@/utils/common';
import { queryCurrentUserMenus } from '@/services/Common';
import { setRole } from '@/utils/session';
import { getUserInfo } from '@/services/User';

import { fixMenuItemIcon, filterArrForKey } from '@/utils/fixMenuItem';
import { getAllDicts } from './services/System';
import './global.less';
import { getModelFile } from './services/Logistics';
const loginPath = '/login'; // 登录页面路径
const unLoginPath = '/settleSum'; //单据汇总页面无需登录
/** 获取用户信息比较慢的时候会展示一个 loading */
export const initialStateConfig = {
  loading: <PageLoading />,
};

// 监听浏览器刷新动作,
/**
 * @see  https://umijs.org/zh-CN/plugins/plugin-initial-state
 * */
export async function getInitialState(): Promise<{
  settings?: Partial<LayoutSettings>;
  currentUser?: {};
  deptList?: [];
  loading?: boolean;
  menuData?: MenuDataItem[];
  fetchUserInfo?: () => Promise<{} | undefined>;
  fetchUserMenus?: () => Promise<MenuDataItem[] | undefined>;
}> {
  const fetchUserInfo = async () => {
    try {
      const msg: any = await getUserInfo({});
      const { roles = [], user: userInfo = {} } = msg;
      sessionStorage.setItem('userRoles', roles);
      sessionStorage.setItem('userInfo', JSON.stringify(userInfo));
      setRole(msg.iswladmin);
      queryModelFile();
      return msg;
    } catch (error) {
      history.push(loginPath);
    }
    return undefined;
  };

  const queryModelFile = async () => {
    getModelFile({ configKey: 'sys.app.url' }).then((res: any) => {
      if (res.code === 200) {
        sessionStorage.setItem('host', res.msg);
        window._AMapSecurityConfig = {
          securityJsCode: '68448b0c3612a69d29208d95d1269616',
          serviceHost: `http://10.35.2.59:8080/_AMapService`,
        };
        // window._AMapSecurityConfig = { serviceHost: `${res.msg}_AMapService` };
      }
    });
  };

  // 如果是登录页面，不执行（大屏页面 不执行）
  if (history.location.pathname !== loginPath) {
    getAllDicts().then((res: any) => {
      if (res.code == 200) {
        const { data = {} } = res;
        localStorage.setItem('allDicts', JSON.stringify(data));
      }
    });
    const currentUser = await fetchUserInfo();
    const menuData = (await queryCurrentUserMenus()) || [];
    return {
      fetchUserInfo,
      menuData,
      // deptList,
      currentUser,
      settings: defaultSettings,
    };
  }

  return {
    fetchUserInfo,
    menuData: [],
    deptList: [],
    settings: defaultSettings,
  };
}

// ProLayout 支持的api https://procomponents.ant.design/components/layout
export const layout: RunTimeLayoutConfig = ({ initialState }) => {
  const keepAliveRouteArr = [
    '/logistics/order/list',
    '/logistics/coldOrder/list',
    '/logistics/transportOrder/list',
    '/logistics/coldChainOrder/list',
    '/expense/carrier',
    '/expense/customer',
  ];
  const detailArr = [
    '/logistics/order/dispatch',
    '/logistics/coldOrder/coldDispatch',
    '/logistics/coldChainOrder/transportOrderDetail',
    '/logistics/transportOrder/transportOrderDetail',
  ];
  return {
    rightContentRender: (props) => {
      return initialState?.currentUser?.user?.userName ? (
        <RightContent
          currentUser={initialState?.currentUser?.user}
          sysUserFarmRels={initialState?.currentUser?.sysUserFarmRels}
        />
      ) : (
        ''
      );
    },
    disableContentMargin: false,
    menu: { defaultOpenAll: true },

    // waterMarkProps: { //水印
    //   // content: initialState?.currentUser?.name,
    //   content: '系统用户',
    // },
    // pageTitleRender: false, //会根据菜单和路径来自动匹配浏览器的标题,默认为true
    // footerRender: () => <Footer />,
    onPageChange: () => {
      const { location } = history;
      const { pathname } = location;

      // 离开运输单详情页面 就清空gps页面存储在本地的里程数据
      const pathArr = [
        '/logistics/transportOrder/transportOrderDetail',
        '/logistics/transportOrder/GPSDetail',
      ];
      if (!pathArr.includes(pathname)) {
        localStorage.removeItem('journeyInfo.gpsLoadedVehicleMileage');
        localStorage.removeItem('journeyInfo.gpsFullMileage');
      }
      if (!detailArr.concat(keepAliveRouteArr).includes(location.pathname))
        sessionStorage.removeItem('alive');

      // 如果访问页面不在menuData中，重定向至404.防止在地址栏输入路由名称进入页面
      if (
        initialState?.menuData?.length &&
        location.pathname !== loginPath &&
        location.pathname !== unLoginPath
      ) {
        let filterList = filterArrForKey(initialState?.menuData, location.pathname);

        const isInMenu = filterList.find((item) => {
          if (item.path == location.pathname) {
            return true;
          } else {
            return false;
          }
        });
        if (!isInMenu) history.push('/404');
      }
    },
    links: [],
    fixedHeader: true,
    menuHeaderRender: undefined,
    menuDataRender: () => {
      return fixMenuItemIcon(initialState?.menuData);
    },
    menuProps: {
      onClick: (e) => {
        if (e.key === '/warningCenter/DeviceSum') {
          window.open(deviceSumUrl);
        }
      },
    },

    childrenRender: (children, props) => {
      return (
        <>
          {keepAliveRouteArr.includes(children.props.location.pathname) ? (
            <KeepAlive when={true} saveScrollPosition="screen">
              {children}
            </KeepAlive>
          ) : (
            <div>{children}</div>
          )}
        </>
      );
    },
    ...initialState?.settings,
    logo: <img src={`${IMAGE_PATH}/logo.png`} style={{ height: 48 }} />,
  };
};
