/*
 * @fileTile: 物流模块
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-18 08:42:03
 * @LastEditTime: 2024-12-17 10:41:52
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
// 查询拼车运单
export const getTransportCarSharingList = async (params: any) => {
  const data: any = await apiGet(`/logistics/transportCarSharing/list`, params);
  return {
    success: true,
    data: data?.data.rows,
    total: data?.data.total,
  };
};
export const cancelTransportCarSharingApi = async (data: any) => {
  return await apiPost(`/logistics/transportCarSharing/cancel`, data);
};
// 查看异常数据
export const getAbnormalRecordList = async (params: any) => {
  const data: any = await apiGet(
    `/logistics/fileUploadAbnormalRecord/getAbnormalRecordList`,
    params,
  );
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
// 获取特殊订单列表
export const querySpecialOrderList = async (params: any) => {
  const data: any = await apiGet(`/logistics/order/querySpecialOrderList`, params);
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
export const createTransportCarSharingApi = async (data: any) => {
  return await apiPost(`/logistics/transportCarSharing/create`, data);
};
// 订单&调度-修改订单
export const editOrder = async (data: any) => {
  return await apiPost(`/logistics/order/editOrder`, data);
};
// 订单&调度-调度安排
export const orderSchedule = async (data: any) => {
  return await apiPost(`/logistics/order/orderSchedule`, data);
};
// 订单&调度-特殊订单调度
export const createSpecialOrderSchedule = async (data: any) => {
  return await apiPost(`/logistics/order/createOrderSchedule`, data);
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
// 结算规则表下载
export const showSettleRuleFile = async (data: any) => {
  return await apiGet(`/logistics/settleRuleFile/showSettleRuleFile`, data);
};
// 获取所有养殖单元-全量（卸货场）
export const getAllFeedUnit = async (data: any) => {
  return await apiGet(`/logistics/Region/getFeedUnit`, data);
};
// 获取所有装货场（饲料场）
export const getAllFeedFarm = async (data: any) => {
  return await apiGet(`/logistics/feedFactory/allList`, data);
};
// 订单批量取消
export const batchCancel = async (params: any) => {
  return await apiPost(`/logistics/order/batchCancelOrder`, params);
};
// 订单批量删除
export const batchDelete = async (params: any) => {
  return await apiPost(`/logistics/order/batchDeleteExceptionOrder`, params);
};
// 创建订单
export const createOrder = async (params: any) => {
  return await apiPost(`/logistics/order/createOrder`, params);
};
export const createFeedOrder = async (params: any) => {
  return await apiPost(`/logistics/order/createFeedOrder`, params);
};
// 创建订单并调度
export const createOrderSchedule = async (params: any) => {
  return await apiPost(`/logistics/order/createOrderSchedule`, params);
};
// 查询待合并预定单
export const getMergePreOrder = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/getMergePreOrder`, params);
};
// 查询待合并预定单
export const getMergePreOrderNew = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/getMergePreOrderNew`, params);
};
// 合并预定单
export const mergeOrder = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/mergeOrder`, params);
};
// 查看预定单变动记录
export const orderListChange = async (params: any) => {
  return await apiGet(`/logistics/preOrderChange/orderListChange`, params);
};
// 订单列表修改预订单基础信息和车辆
export const preOrderEditInfo = async (params: any) => {
  return await apiPost(`/logistics/order/preOrderEditInfo`, params);
};
// 撤销合单
export const orderBack = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/orderBack`, params);
};
// 订单拆分
export const flexibleSchedule = async (params: any) => {
  return await apiPost(`/logistics/order/flexibleSchedule`, params);
};
// 查看多车多派
export const queryGroupTransportGoods = async (params: any) => {
  return await apiGet(`/logistics/transportGoods/queryGroupTransportGoods`, params);
};
// 多车多派订单修改
export const flexibleScheduleEdit = async (params: any) => {
  return await apiPost(`/logistics/order/flexibleScheduleEdit`, params);
};
// 临时换车
export const temporaryTransfer = async (params: any) => {
  return await apiPost(`/logistics/order/temporaryTransfer`, params);
};
// 快捷合单
export const fastMergeOrder = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/fastMergeOrder`, params);
};
// 查看饲料周计划（旧）
export const feedWeekPlan = async (params: any) => {
  return await apiGet(`/logistics/order/feedWeekPlan`, params);
};
// 查看饲料周计划
export const newFeedWeekPlan = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/feedWeekPlan`, params);
};
// 预定单退回
export const preOrderReturnApply = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/preOrderReturnApply`, params);
};
// 查看关联预订单
export const childList = async (params: any) => {
  return await apiPost(`/logistics/order/childList`, params);
};
// 查询运输单状态
export const getTransportStatus = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/getTransportStatus`, params);
};
// 单据异常申请提交
export const addDataAbnormalManage = async (params: any) => {
  return await apiPost(`/logistics/dataAbnormalManage/addDataAbnormalManage`, params);
};
// 查询单据异常申请列表
export const getAbnormalManage = async (params: any) => {
  // return await apiGet(`/logistics/dataAbnormalManage/list`, params);
  const data: any = await apiGet(`/logistics/dataAbnormalManage/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 单据异常申请-驳回
export const updateUnlockStatusReject = async (params: any) => {
  return await apiGet(`/logistics/dataAbnormalManage/updateUnlockStatusReject`, params);
};
// 单据异常申请-通过
export const updateDataAbnormalManagePass = async (params: any) => {
  return await apiGet(`/logistics/dataAbnormalManage/updateDataAbnormalManagePass`, params);
};
// 单据异常申请-详情
export const getDetial = async (params: any) => {
  return await apiGet(`/logistics/dataAbnormalManage/getDetial`, params);
};
// 单据异常申请-上传文件
export const uploadFileBackId = async (data: any) => {
  return await apiPost(`/fileStorage/uploadFileBackId`, data);
};
// 单据异常申请-上传文件
export const listByTableName = async (data: any) => {
  return await apiGet(`/logistics/dynamicTable/listByTableName`, data);
};
// 单据异常申请-上传文件
export const dynamicTableSave = async (data: any) => {
  return await apiPost(`/logistics/dynamicTable/save`, data);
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
// 运输单详情-单据异常申请
export const getTransportDetialByNo = async (data: any) => {
  return await apiGet(`/logistics/transportOrder/getTransportDetialByNo`, data);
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
};
// 获取承运商列表
export const getCarrierList = async (params: any) => {
  return await apiGet(`/logistics/carrier/getCarrierList`, params);
};
// 更新运输单状态
export const updateTransportStatus = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/updateStatus`, params);
};
// 取消运输单
export const cancelTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/cancelOrder`, params);
};
// 确认信息
export const confirmTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/confirmOrder`, params);
};
// 提交解锁申请
export const updateUnlockStatusToDo = async (params: any) => {
  return await apiGet(`/logistics/orderApplyUnlock/updateUnlockStatusToDo`, params);
};
// 运输单保存
export const saveTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/updateMileageAndFee`, params);
};
// 前置确认该运输单的车辆、承运商、司机是否在待审核状态
export const checkCarCarrierDriver = async (data: any) => {
  return await apiGet(`/logistics/transportOrder/checkCarCarrierDriver`, data);
};
// 批量验证订单/运输单车辆、承运商、司机是否在待审核状态
export const checkCarCarrierDriverBatch = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/checkCarCarrierDriverBatch`, params);
};
// 连续性里程校验情况说明提交
export const handleAbnormal = async (params: any) => {
  return await apiGet(`/logistics/abnormal/mileage/handle`, params);
};
// 运输单自动核算
export const handleAutoCalc = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/mileageAutoCalc`, params);
};
// 退回运输中
export const stateFallback = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/stateFallback`, params);
};
// 成本中心查询
export const getSapCostCenterList = async (params: any) => {
  return await apiGet(`/logistics/carrier/getSapCostCenterList`, params);
};
// 是否存在结算规则查询
export const confirmOrderQueryRule = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/confirmOrderQueryRule`, params);
};
// 运输单查询结算单
export const querySettleByTransportOrderNo = async (params: any) => {
  return await apiGet(`/logistics/transportOrder/querySettleByTransportOrderNo`, params);
};
// 运输单车辆信息查询
export const queryCarByPlateNumber = async (params: any) => {
  return await apiGet(`/logistics/car/queryCarByPlateNumber`, params);
};
// 运输单车辆更新信息
export const updateCarInfoByTransportOrderNo = async (params: any) => {
  return await apiPost(`/logistics/transportOrder/updateCarInfoByTransportOrderNo`, params);
};
// 临时加单确认
export const tempAddForTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/tempAddForTransportOrder`, params);
};
// 撤销加单
export const returnAddForTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/feedPreOrder/returnAddForTransportOrder`, params);
};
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
};
// 取消冷链运输单
export const cancelColdTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrderCold/cancelOrder`, params);
};
// 冷链确认信息
export const confirmColdTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrderCold/confirmOrder`, params);
};
// 冷链运输单保存
export const saveColdTransportOrder = async (params: any) => {
  return await apiPost(`/logistics/transportOrderCold/updateMileageAndFee`, params);
};
// ------------------冷链部分结束--------------------

// ------------------里程校对------------------------
// 列表
export const mileagePageList = async (params: any) => {
  const data: any = await apiGet(`/logistics/abnormal/mileage/page/list`, params);
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
// 预订单变动记录
export const preOrderChangeList = async (params: any) => {
  const data: any = await apiGet(`/logistics/preOrderChange/list`, params);
  return {
    success: true,
    data: data?.rows || [],
    total: data?.total || 0,
  };
};
// 查看预定单变动记录详情
export const orderListChangeDetail = async (id: any) => {
  return await apiGet(`/logistics/preOrderChange/${id}`, {});
};

// 指派承运商-确认订单
export const editBaseInfo = async (data: any) => {
  return await apiPost(`/logistics/order/beforeScheduleEditData`, data);
};
// 通过名称或者工号查询sap责任人对应编码信息
export const getSapResponsiblePerson = async (data: any) => {
  return await apiGet(`/logistics/carrier/getSapResponsiblePerson`, data);
};
// 通过卸货场查对应的收货人、 手机号
export const getFarmerContactPerson = async (data: any) => {
  return await apiGet(`/logistics/breedingUnit/getFarmerContactPerson`, data);
};
// 根据文件短id查完整数据
export const getUploadFileListByIds = async (data: any) => {
  return await apiGet(`/logistics/fileUploadBase/getUploadFileListByIds`, data);
};
// 补充附件
export const uploadNodeAndFeeFiles = async (data: any) => {
  return await apiPost(`/logistics/transportOrder/driver/uploadNodeAndFeeFiles`, data);
};
// 猪只预订单
// 合并订单-猪只
export const mergeOrderPig = async (params: any) => {
  return await apiPost(`/logistics/pigPreOrder/mergeOrder`, params);
};
// 快捷合单-猪只
export const fastMergeOrderPig = async (params: any) => {
  return await apiPost(`/logistics/pigPreOrder/fastMergeOrder`, params);
};
// 校验是否可以再来一单
export const checkAnotherOrderApi = async (data: any) => {
  return await apiGet(`/logistics/order/checkAnotherOrder`, data);
};
