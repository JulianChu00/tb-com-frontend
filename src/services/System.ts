/*
 * @fileTile: 系统管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 15:46:27
 * @LastEditTime: 2022-07-14 16:10:40
 */

import {apiPost ,apiGet} from '@/utils/axiosFn';

// 添加用户
export const systemAddUser = async (data: any) => {
  return await apiPost(`/system/user/add`, data);
};
// 获取用户列表
export const systemUserList = async (params: any) => {
  const data: any = await apiGet(`/system/user/list`, params);
  return {
    success: true,
    data: data.rows,
    total:data.total,
  };
};


//菜单管理模块
//目录信息
export const catalogListApi = async (params: any) => {
  return await apiGet(`/system/menu/getRouters`, params);
};
// 创建系统菜单
export const addCatalogApi = async(params: any) => {
  return await apiPost(`/system/menu/addMenu`, params);
}
// 修改系统菜单
export const updateCatalogApi = async(params: any) => {
  return await apiPost(`/system/menu/updateMenu`, params);
}
// 删除系统菜单
export const delCatalogApi = async(params: any) => {
  return await apiPost(`/system/menu/delMenuById`, params);
}

//角色列表（分页）
export const roleListApi = async (params: any) => {
  const data: any = await apiPost(`/system/role/getRoleList`, params);
  return {
    data: data.Items,
    total: data.TotalRows,
    success: true,
    pageSize: data.PageSize,
    current: parseInt(`${data.pageNum}`, 10) || 0,
  };
};
// 新增角色信息
export const addRoleApi = async (data: any) => {
  return await apiPost(`/system/role/addRole`, data);
};
// 修改角色信息
export const updateRoleApi = async (data: any) => {
  return await apiPost(`/system/role/updateRole`, data);
};
// 删除角色
export const delRoleApi = async (data: any) => {
  return await apiPost(`/system/role/deleteRole`, data);
};

//用户管理
//用户列表（分页）
export const Users = async (params: any) => {
  const data: any = await apiPost(`/system/user/getUserList`, params);
  return {
    data: data.Items,
    total: data.TotalRows,
    success: true,
    pageSize: data.PageSize,
    current: parseInt(`${data.pageNum}`, 10) || 0,
  };
};
// 删除-用户信息
export const UsersDelete = async (data: any) => {
  return await apiPost(`/system/user/delUser`, data);
};
// 新增-用户信息
export const UsersAdd = async (data: any) => {
  return await apiPost(`/system/user/addUser`, data);
};
// 修改更新-用户信息
export const UsersUpdate = async (data: any) => {
  return await apiPost(`/system/user/updateUser`, data);
};

