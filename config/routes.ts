/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:52
 * @LastEditTime: 2022-07-07 13:34:52
 */
export default [
  {
    path: '/authorizedPage',
    name: '无权限',
    component:'./AuthorizedPage',
    hideInMenu: true,
  },

  {
    path: '/login',
    layout: false,
    component: './login',
  },
  {
    path: '/systemManage',
    name: '系统管理',
    icon: 'PartitionOutlined',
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
   
    ],
  },
  {
    path: '/',
    redirect: '/login',
  },
  {
    component: './404',
  },
  
];
