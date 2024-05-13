/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:54
 * @LastEditTime: 2024-05-13 11:28:07
 */

/**
 * @fileTile: 全局dva监听
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-11 14:31:40
 * @LastEditTime: Do not edit
 */

import { message } from "antd";
import { history } from 'umi';

import { getToken, setToken, setUserId, getUserId, setOrgId, setUserDetail } from '@/utils/session';
import { login, getUserInfo } from '@/services/User'
export default {
  namespace: 'globalDva',
  state: {
    currentUser: {},//当前用户信息
    anbormalCarList: [],//大屏地图-异常车辆数据
  },
  subscriptions: {
    setup({ dispatch, history }) {

    },

  },
  effects: {



  },
  reducers: {
    updateState(state, { payload }) {
      return { ...state, ...payload };
    },
    updateSubState(state, { payload }) {
      const { sub, data } = payload;
      return {
        ...state,
        [sub]: {
          ...state[sub],
          ...data,
        },
      };
    },


  }
}
