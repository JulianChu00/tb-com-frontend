/*
 * @fileTile: 物流模块
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-18 08:42:03
 * @LastEditTime: 2022-08-02 13:51:49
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
// 获取订单列表
export const getOrderList = async (params: any) => {
    const data: any = await apiGet(`/logistics/order/list`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};
// 获取订单类型
export const getOrderType = async (data: any) => {
    return await apiGet(`/system/dict/data/list`, data);
};
// 获取订单详情
export const getOrderDetailInfo = async (data: any) => {
    return await apiGet(`/logistics/order/getDetailInfo`, data);
};
// 订单&调度-修改异常
export const editExceptionData = async (data: any) => {
    return await apiPost(`/logistics/order/editExceptionData`, data);
};
// 订单&调度-修改订单
export const editOrder = async (data: any) => {
    return await apiPost(`/logistics/order/editOrder`, data);
};
// 订单&调度-调度安排
export const orderSchedule = async (data: any) => {
    return await apiPost(`/logistics/order/orderSchedule`, data);
};
// 订单&调度-取消订单
export const cancelOrder = async (data: any) => {
    return await apiPost(`/logistics/order/cancelOrder`, data);
};
// 发送短信
export const smsSend = async (data: any) => {
    return await apiPost(`/logistics/order/smsSend`, data);
};
// 下载模板
export const getModelFile = async (data: any) => {
    return await apiGet(`/system/config/getConfigByKey`, data);
};

// ---------------非冷链运输单开始--------------------
// 运输单列表
export const getTransportOrderList = async (params: any) => {
    const data: any = await apiGet(`/logistics/transportOrder/list`, params);
    return {
        success: true,
        data: data.data?.rows || [],
        groupTotal: data.data?.groupTotal || {},
        total: data.data?.total || 0,
    };
};
// 运输单详情
export const getTransportOrderDetailInfo = async (data: any) => {
    return await apiGet(`/logistics/transportOrder/getDetailInfo`, data);
};
// 运输单状态修改
export const updateTransportOrderStatus = async (data: any) => {
    return await apiPost(`/logistics/transportOrder/updateStatus`, data);
};
// 组织&部门列表
export const queryOwnDeptTree = async (data: any) => {
    return await apiGet(`/system/dept/queryOwnDeptTree`, data);
};
export const checkAttachmentName = async (data: any) => {
    return await apiGet(`/logistics/fileUpload/checkFileName`, data);
}
// 获取承运商列表
export const getCarrierList = async (params: any) => {
    return await apiGet(`/logistics/carrier/getCarrierList`, params);
}
// 更新运输单状态
export const updateTransportStatus = async (params: any) => {
    return await apiPost(`/logistics/transportOrder/updateStatus`, params);
}
// 取消运输单
export const cancelTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrder/cancelOrder`, params);
}
// 确认信息
export const confirmTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrder/confirmOrder`, params);
}
// 运输单保存
export const saveTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrder/updateMileageAndFee`, params);
}
// ---------------非冷链运输单结束--------------------

// ------------------冷链部分开始--------------------
// 获取冷链运输单详情
export const getColdOrderDetailInfo = async (data: any) => {
    return await apiGet(`/logistics/transportOrderCold/getDetailInfo`, data);
};
// 获取冷链订单列表
export const getOrderColdList = async (params: any) => {
    const data: any = await apiGet(`/logistics/orderCold/list`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};
// 冷链订单详情
export const getColdDetailInfo = async (data: any) => {
    return await apiGet(`/logistics/orderCold/getDetailInfo`, data);
};
// 取消冷链订单
export const cancelColdOrder = async (data: any) => {
    return await apiPost(`/logistics/orderCold/cancelOrder`, data);
};
// 冷链订单&调度-调度安排
export const orderColdSchedule = async (data: any) => {
    return await apiPost(`/logistics/orderCold/orderSchedule`, data);
};
// 冷链订单&调度-修改订单
export const editOrderCold = async (data: any) => {
    return await apiPost(`/logistics/orderCold/editOrder`, data);
};
// 冷链订单&调度-修改异常
export const editExceptionDataCold = async (data: any) => {
    return await apiPost(`/logistics/orderCold/editExceptionData`, data);
};
// 冷链运输单列表
export const getColdTransportOrderList = async (params: any) => {
    const data: any = await apiGet(`/logistics/transportOrderCold/list`, params);
    return {
        success: true,
        data: data.data?.rows || [],
        groupTotal: data.data?.groupTotal || {},
        total: data.data?.total || 0,
    };
};
// 更新冷链运输单状态
export const updateColdTransportStatus = async (params: any) => {
    return await apiPost(`/logistics/transportOrderCold/updateStatus`, params);
}
// 取消冷链运输单
export const cancelColdTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrderCold/cancelOrder`, params);
}
// 冷链确认信息
export const confirmColdTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrderCold/confirmOrder`, params);
}
// 冷链运输单保存
export const saveColdTransportOrder = async (params: any) => {
    return await apiPost(`/logistics/transportOrderCold/updateMileageAndFee`, params);
}
// ------------------冷链部分结束--------------------

// ------------------运费归属管理------------------
// 获取公司树
export const getTree = async (data: any) => {
    return await apiGet(`/logistics/freightAttribution/getTree`, data);
};
// 模糊查询公司
export const fuzzyQueryCompany = async (data: any) => {
    return await apiGet(`/logistics/freightAttribution/queryCompany`, data);
};
// 新增公司
export const addCompany = async (params: any) => {
    return await apiPost(`/logistics/freightAttribution/addCompany`, params);
}
// 删除公司
export const deleteCompany = async (params: any) => {
    return await apiPost(`/logistics/freightAttribution/deleteCompany`, params);
}
// 修改公司
export const updateCompany = async (params: any) => {
    return await apiPost(`/logistics/freightAttribution/updateCompany`, params);
}
// 根据组织节点查询公司
export const getChildList = async (data: any) => {
    return await apiGet(`/logistics/freightAttribution/getChildList`, data);
};

// ------------------车辆管理------------------

// 查询车辆列表
export const getCarList = async (params: any) => {
    const data: any = await apiGet(`/logistics/car/list`, params);
    return {
        success: true,
        data: data.rows,
        total: data.total,
    };
};
// 新增车辆
export const addCar = async (params: any) => {
    return await apiPost(`/logistics/car/add`, params);
}
// 删除车辆
export const deleteCar = async (params: any) => {
    return await apiPost(`/logistics/car/delete`, params);
}
// 修改车辆
export const editCar = async (params: any) => {
    return await apiPost(`/logistics/car/edit`, params);
}
// 司机&车辆 绑定
export const bindDriver = async (params: any) => {
    return await apiPost(`/logistics/car/bindDriver`, params);
}
// 司机&车辆 解绑
export const unboundDriver = async (params: any) => {
    return await apiPost(`/logistics/car/unboundDriver`, params);
}
// 获取车辆详细信息
export const getCarDetail = async (id: any) => {
    return await apiGet(`/logistics/car/${id}`, '');
};
// 获取司机列表
export const getDriverBindInfo = async (data: any) => {
    return await apiGet(`/logistics/car/getDriverBindInfo`, data);
};