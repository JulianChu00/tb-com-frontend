/*
 * @fileTile: 用户信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2022-07-14 15:45:07
 */


import {apiPost ,apiGet} from '@/utils/axiosFn';

// 登录
export const login = async (data: any) => {
  return await apiPost(`/uncheck/login`, data);
};
// 获取用户信息
export const getUserInfo = async (data: any) => {
  return await apiGet(`/uncheck/getInfo`, data);
};
// 获取路由信息
export const getRouters = async (data: any) => {
  return await apiGet(`/uncheck/getRouters`, data);
};
