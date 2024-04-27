/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-27 08:09:29
 * @LastEditTime: 2024-04-27 08:10:20
 */
import { apiPost, apiGet } from '@/utils/axiosFn';
// 数据监控平台接口-全国
export const getRegionData = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getRegionData`, params);
};
// 数据监控平台接口-中间顶部总数
export const getCenterTop = async (params: any) => {
  return await apiGet(`/logistics/bigPlatform/getCenterTop`, params);
};
