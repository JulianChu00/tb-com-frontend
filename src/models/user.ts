import { Effect, Reducer } from 'umi';

// import { getUserInfo } from '@/utils/session';

export interface CurrentUser {
  userType?: string;
  actType?: string;
  userId?: string;
  unreadCount?: number;
  user?: {
    id?: string;
    shopId?: string;
    companyId?: string;
    phone?: string;
    unionId?: string;
    name?: string;
    nickname?: string;
    loginName?: string;
    idcard?: string;
    headImgUrl?: string;
    powerGroupId?: number;
    state?: number;
    province?: string;
    city?: string;
    district?: string;
    adminFlag?: number;
    addShopId?: string;
    addUserName?: string;
    deleteAt?: number;
  };
}

export interface UserModelState {
  currentUser?: CurrentUser;
}

export interface UserModelType {
  namespace: 'user';
  state: UserModelState;
  effects: {
    fetch: Effect;
    fetchCurrent: Effect;
  };
  reducers: {
    saveCurrentUser: Reducer<UserModelState>;
    changeNotifyCount: Reducer<UserModelState>;
  };
}

const UserModel: UserModelType = {
  namespace: 'user',

  state: {
    currentUser: {},
  },

  effects: {
    *fetch(_, { call, put }) {},
    *fetchCurrent(_, { call, put }) {
      // const userInfo = getUserInfo();
      // yield put({
      //   type: 'saveCurrentUser',
      //   payload: userInfo,
      // });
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
