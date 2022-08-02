/*
 * @fileTile: 基础信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-18 10:19:45
 * @LastEditTime: 2022-08-01 15:53:11
 */



import { apiPost, apiGet } from '@/utils/axiosFn';

/**
 * @description: 承运商管理
 * @return {*}
 * @author: zsf
 */
//删除承运商
export const deleteCarrier = async (data: any) => {
    return await apiPost(`/logistics/carrier/deleteCarrier`, data);
};
// 获取承运商列表
export const getCarrierList = async (params: any) => {
    const data: any = await apiGet(`/logistics/carrier/getCarrierList`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};
// 修改承运商
export const updateCarrier = async (data: any) => {
    return await apiPost(`/logistics/carrier/updateCarrier`, data);
};
// 新增承运商
export const addCarrier = async (data: any) => {
    return await apiPost(`/logistics/carrier/addCarrier`, data);
};
// 查询承运商信息
export const getCarrierById = async (data: any) => {
    return await apiGet(`/logistics/carrier/getCarrierById`, data);
};
// 上传文件
export const uploadPictures = async (data: any) => {
    return await apiPost(`/fileStorage/uploadFile`, data);
};
// 上传文件-物流订单导入
export const uploadLogisticsFile = async (data: any) => {
    return await apiPost(`/logistics/fileUpload/uploadFile`, data);
};
// 预览文件
export const fileStoragePreviewFile = async (data: any) => {
    return await apiGet(`/fileStorage/downloadFile`, data);
};
// 上传文件-物流订单导入(冷链)
export const uploadColdChainFile = async (data: any) => {
    return await apiPost(`/logistics/coldChain/upload`, data);
};