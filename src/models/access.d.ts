import { Effect, Reducer } from 'umi';
import { roleAuthApi } from '@/services/Common';
const UserModel: UserModelType = {
  namespace: 'access',

  state: {
    currentUser: {},
  },

  effects: {
    *getRoleAuth({payload}, { call, put }) {
      const authList = {
        path: '/basicManage',
        name: '基础信息管理',
        icon: 'BarsOutlined',
        routes: [
          {
            path: '/basicManage/pigvarieties',
            name: '猪品种管理',
            component: './basicManage/pigvarieties',
          },
          {
            path: '/basicManage/supplier',
            name: '供应商管理',
            component: './basicManage/supplier',
          },
          {
            path: '/basicManage/customer',
            name: '客户管理',
            component: './basicManage/customer',
          },
          {
            path: '/basicManage/price',
            name: '价格清单管理',
            component: './basicManage/price',
          },
        ],
      },

      return authList
    },
  },

  reducers: {
    saveCurrentUser(state, action) {
      return {
        ...state,
        currentUser: action.payload || {},
      };
    },
    changeNotifyCount(
      state = {
        currentUser: {},
      },
      action,
    ) {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          notifyCount: action.payload.totalCount,
          unreadCount: action.payload.unreadCount,
        },
      };
    },
  },
};

export default UserModel;
