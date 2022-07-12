import { Reducer } from 'umi';
export enum CloseType {
  line = 'line',
  card = 'card',
  EditableCard = 'editable-card',
}

export interface TabType {
  title: string;
  tabKey: string;
  path: string;
  closable: boolean;
  children: object;
  location: object;
  contentKey: number;
}

export interface TabModelState {
  currentKey: string;
  tabList: TabType[];
  closeType: CloseType;
}

export interface TabModelType {
  namespace: 'tabs';
  state: TabModelState;
  effects: {};
  reducers: {
    setData: Reducer<TabModelState>;
  };
}
const UserModel: TabModelType = {
  namespace: 'tabs',
  state: {
    currentKey: '',
    tabList: [],
    closeType: CloseType.card,
  },
  reducers: {
    setData(state: TabModelState, { payload }) {
      return {
        ...state,
        ...payload,
      };
    },
  },
  effects: {},
};

export default UserModel;
