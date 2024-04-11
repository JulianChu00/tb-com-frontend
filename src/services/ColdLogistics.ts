import { apiPost, apiGet } from '@/utils/axiosFn';

/**
 * @description: 运输单
 * @return {*}
 * @author: zsf
 */
//列表
export const mesTransportDeliveryList = async (data: any) => {
  return await apiPost(`/logistics/mesTransportDelivery/list`, data);
};
