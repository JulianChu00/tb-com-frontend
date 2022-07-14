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

