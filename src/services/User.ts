/*
 * @fileTile: 用户信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:18
 * @LastEditTime: 2024-01-25 15:15:25
 */

import { apiPost, apiGet } from '@/utils/axiosFn';

// 登录
export const login = async (data: any) => {
  return await apiPost(`/uncheck/login`, data);
};
// 加密登录
export const secretLogin = async (data: any) => {
  return await apiPost(`/uncheck/loginNew`, data);
};
// 登出
export const logout = async () => {
  return await apiPost(`/uncheck/logout`, {});
};
// 获取用户信息
export const getUserInfo = async (data: any) => {
  return await apiGet(`/uncheck/getInfo`, data);
};
// 获取路由信息
export const getRouters = async (data: any) => {
  return await apiGet(`/uncheck/getRouters`, data);
};
// 修改密码
export const modifyPwd = async (data: any) => {
  return await apiPost(`/uncheck/modifyPwd`, data);
};
// 修改密码-加密
export const secretModifyPwd = async (data: any) => {
  return await apiPost(`/uncheck/modifyPwdNew`, data);
};
// 获取密钥
export const getEncryptKey = async (data: any) => {
  return await apiGet(`/uncheck/getEncryptKey`, data);
};

// 钉钉-通过code获取用户id
export const getUserIdByCode = async (data: any) => {
  return await apiPost(`/logistics/dingNotice/autoLoginByCode`, data);
};
