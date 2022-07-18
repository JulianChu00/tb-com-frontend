/*
 * @fileTile: 物流模块
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-18 08:42:03
 * @LastEditTime: 2022-07-18 08:52:53
 */


import { apiPost, apiGet } from '@/utils/axiosFn';

/**
 * @description: 文件管理
 * @return {*}
 * @author: zsf
 */
// 查看文件
export const getPreFileByParams = async (data: any) => {
    return await apiGet(`/logistics/fileUpload/getPreFileByParams`, data);
};
// 获取文件列表
export const getFileList = async (params: any) => {
    const data: any = await apiGet(`/logistics/fileUpload/getFileList`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};
// 查看异常数据
export const getAbnormalRecordList = async (params: any) => {
    const data: any = await apiGet(`/logistics/fileUploadAbnormalRecord/getAbnormalRecordList`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};

// 查看单个文件
export const getFileByParams = async (data: any) => {
    return await apiGet(`/logistics/fileUploadAbnormalRecord/getFileByParams`, data);
};