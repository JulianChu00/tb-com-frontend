/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:17
 * @LastEditTime: 2022-07-27 08:42:38
 */
/**
 * @see https://umijs.org/zh-CN/plugins/plugin-access
 *权限定义文件
 * */
let list: any[] = []
const gethasRoutes = (menus:any) => {
  menus.length && menus.map((item:any)=>{
    const {routes} = item
    list.push(item.path);
    routes && routes.length > 0 ? item.routes = gethasRoutes(routes) : null
  })
  return list.filter((item, index, self) => item && self.indexOf(item) === index);
}

export default function access(initialState: { currentUser?: API.CurrentUser | undefined }) {
  // const { menuData = [] } = initialState;
  const { currentUser } = initialState || {};
  // const menuList = menuData
  // const hasRoutes = gethasRoutes(menuList) || [];
  // console.log(hasRoutes,'hasRoute======')
  return {
    canAdmin: currentUser && currentUser.AdminType == '1',
    // normalRouteFilter: (route: any) => {
    //   console.log(hasRoutes.includes(route.path),'hasRoutes.includes(route.path)',route.path)
    //   hasRoutes.includes(route.path)
    // }
  };
}
