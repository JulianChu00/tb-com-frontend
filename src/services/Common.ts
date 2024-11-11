/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-03-09 07:59:49
 * @LastEditTime: 2024-08-02 10:58:03
 */
import menu from '@/locales/bn-BD/menu';
import { apiPost, apiGet } from '@/utils/axiosFn';
import routesList from '../../config/routes';

import { fixMenuItem } from '@/utils/fixMenuItem';
// 获取枚举数据类型
export const getDictDataList = async (data: any) => {
  return await apiGet(`/system/dict/data/list`, data);
};
/**
 * @description: 动态菜单
 * @param {*} data
 * @return {*}
 */
// 菜单信息
export const queryCurrentUserMenus = async (params: any) => {
  const data: any = await apiGet(`/system/menu/getRouters`, params);
  if (data === 'error') {
    return [];
  }
  let menus = data.data;

  return fixMenuItem(menus);
};
// 获取文件信息
export const getFilePath = async (id: string) => {
  return await apiGet(`/logistics/fileUploadBase/${id}`, {});
};
// 根据参数键名查询参数值
export const getConfigKey = async (configKey: any) => {
  return await apiGet(`/system/config/getConfigByKey`, configKey);
};
// 获取当前登录人对应角色大区列表
export const getOwnRoleRegionList = async () => {
  return await apiGet(`/system/dept/getOwnRoleRegionList`, '');
};
// 获取所有大区列表
export const getAllRegionList = async () => {
  return await apiGet(`/system/dept/getAllRegionList`, '');
};
// 获取所有装卸货场层级
export const getAllLevelLoadingFactory = async () => {
  return await apiGet(`/logistics/feedFactory/getAllLevelLoadingFactory`, '');
};
// 获取猪场内勤角色组织树
export const getRelFarmLevel = async () => {
  return await apiGet(`/logistics/feedFactory/getRelFarmLevel`, '');
};
// 获取所有装卸货场层级(两层)
export const getSecondLevelFarm = async () => {
  return await apiGet(`/logistics/feedFactory/getSecondLevelFarm`, '');
};
// 根据装卸货场反查运费归属
export const selectByFarmCode = async (params: any) => {
  return await apiGet(`/logistics/freightAttribution/selectByFarmCode`, params);
};
// 腾讯地图货车路线规划
// export const getTruckingLine = async (params: any) => {
//   return await apiGet(`/logistics/tencentLocation/getTrackRoutePlanning`, params);
// };
// 在线查距离
export const getTruckDistanceOnline = async (params: any) => {
  return await apiPost(`/logistics/truckRoute/getTruckDistanceOnline`, params);
};
// 查导航路线
export const getTruckRoutePlanning = async (params: any) => {
  return await apiPost(`/logistics/truckRoute/getTruckRoutePlanning`, params);
};
// 查导gps路线
export const queryRouterPath = async (params: any) => {
  return await apiGet(`/logistics/gps/queryRouterCommon`, params);
};
// 预警中心获取页面链接
export const getPageUrl = async (params: any) => {
  return await apiGet(`/logistics/yiLiuGps/getPageUrl`, params);
};
// 上传图片（返回短id）
export const batchUploadFileId = async (params: any) => {
  return await apiPost(`/fileStorage/batchUploadFileId`, params);
};
// 记录大屏操作日志
export const setOperlogLog = async (params: any) => {
  return await apiPost(`/system/operlog/log`, params);
};
//单据处理提醒
export const getFeedTransportDataNotice = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/getFeedTransportDataNotice`, params);
};

//单据汇总
export const getFeedUnsignDetail = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/getFeedUnsignDetail`, params);
};
//单据汇总-按大区
export const getFeedUnsignDetailByDept = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/getFeedUnsignDetailByDept`, params);
};
