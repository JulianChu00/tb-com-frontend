/*
 * @fileTile: 订单管理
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
// 获取订单列表
export const getOrderList = async (data: any) => {
  return await apiGet(`/logistics/order/list`, data);
};

