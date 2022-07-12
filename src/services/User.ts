/*
 * @fileTile: 用户
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:38
 * @LastEditTime: 2022-07-07 13:02:55
 */

import {apiPost ,apiGet} from '@/utils/axiosFn';

// 登录
export const login = async (data: any) => {
  return await apiPost(`/user/login`, data);
};
// 获取用户信息
export const getUserInfo = async (data: any) => {
  return await apiPost(`/user/getUserInfo`, data);
};
// 获取登录用户信息
export const loginUser = async (data: any) => {
  return await apiGet(`/api/auth/login-user`, data);
};
