/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-18 10:19:45
 * @LastEditTime: 2024-02-23 10:20:53
 */
/*
 * @fileTile: 基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-18 10:19:45
 * @LastEditTime: 2022-09-14 11:35:55
 */

import { apiPost, apiGet } from '@/utils/axiosFn';

/**
 * @description: 承运商管理
 * @return {*}
 * @author: zsf
 */
//删除承运商
export const deleteCarrier = async (data: any) => {
  return await apiPost(`/logistics/carrier/deleteCarrierRel`, data);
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
// 获取承运商列表(全量)
export const getCarrierListTotal = async (params: any) => {
  const data: any = await apiGet(`/logistics/carrier/getCarrierListTotal`, params);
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
// 修改承运商信息是否允许调度员在PC端进行初审开启关闭按钮
export const updateCarrierDispatcherAudit = async (data: any) => {
  return await apiPost(`/logistics/carrier/updateCarrierDispatcherAudit`, data);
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
// 新增司机
export const addDriver = async (data: any) => {
  return await apiPost(`/logistics/driver/add`, data);
};
// 修改司机
export const updateDriver = async (data: any) => {
  return await apiPost(`/logistics/driver/update`, data);
};
// 审核司机
export const examineDriver = async (data: any) => {
  return await apiPost(`/logistics/driver/approval`, data);
};
// 重置密码
export const resetPassword = async (data: any) => {
  return await apiPost(`/logistics/driver/resetPassword`, data);
};
// 批量导入
export const batchImport = async (data: any) => {
  return await apiPost(`/logistics/driver/batchImport`, data);
};
// 查询字典数据
export const getDictData = async (data: any) => {
  const res = await apiGet(`/system/dict/data/getDictByType`, data);
  return (res?.data || []).map((val: any) => {
    return {
      ...val,
      label: val.dictLabel,
      value: val.dictValue,
    };
  });
};
// 所属公司查询
export const getCompany = async (data?: any) => {
  const res = await apiGet(`/logistics/driver/getCompany`, data);
  return (res.data || []).map((val: any) => {
    return {
      ...val,
      label: val.company,
      value: val.companyId,
    };
  });
};
// 所属公司查询
export const getCompanyOrigin = async (data?: any) => {
  return await apiGet(`/logistics/driver/getCompany`, data);
};

// 司机列表查询
export const getDriverList = async (params: any) => {
  const data: any = await apiGet(`/logistics/driver/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 批量删除司机
export const delDriverList = async (params: any) => {
  return await apiPost(`/logistics/driver/delete`, params);
};
// 取消合作
export const cancelDriverList = async (params: any) => {
  return await apiPost(`/logistics/driver/cancel`, params);
};
// 查询关联司机
export const queryDriverListByCarrierId = async (params: any) => {
  const data: any = await apiGet(`/logistics/carrier/queryDriverListByCarrierId`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 按搜索条件查询关联司机
export const queryDriverList = async (params: any) => {
  const data: any = await apiGet(`/logistics/carrier/queryDriverList`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 解绑承运商-司机
export const unboundDriver = async (data: any) => {
  return await apiPost(`/logistics/driver/unboundDriver`, data);
};
// 绑定承运商-司机
export const bindDriver = async (data: any) => {
  return await apiPost(`/logistics/driver/bindDriver`, data);
};
// 查询承运商-关联大区
export const carrierRegionalRelation = async (data: any) => {
  return await apiGet(`/logistics/carrierRegionalRelation/list`, data);
};
// 承运商-关联大区
export const relationRegional = async (data: any) => {
  return await apiPost(`/logistics/carrierRegionalRelation/relationRegional`, data);
};
// 承运商-关联大区
export const updateCarrierBankCard = async (params: any) => {
  return await apiGet(`/logistics/carrier/updateCarrierBankCard`, params);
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
// /logistics/mesCar/sync/car 更新车辆
export const updateMesCar = async () => {
  return await apiPost(`/logistics/mesCar/sync/car`, {});
};
// 新增车辆
export const addCar = async (params: any) => {
  return await apiPost(`/logistics/car/add`, params);
};
// 删除车辆
export const deleteCar = async (params: any) => {
  return await apiPost(`/logistics/car/delete`, params);
};
// 修改车辆
export const editCar = async (params: any) => {
  return await apiPost(`/logistics/car/edit`, params);
};
// 司机&车辆 绑定
export const carBindDriver = async (params: any) => {
  return await apiPost(`/logistics/car/bindDriver`, params);
};
// 司机&车辆 解绑
export const carUnbindDriver = async (params: any) => {
  return await apiPost(`/logistics/car/unbindDriver`, params);
};
// 获取车辆详细信息
export const getCarDetail = async (id: any) => {
  return await apiGet(`/logistics/car/getInfo/${id}`, '');
};
// 获取司机列表
export const getDriverBindInfo = async (data: any) => {
  return await apiGet(`/logistics/car/getDriverBindInfo`, data);
};
// 修改车辆状态
export const updateCarStatus = async (data: any) => {
  return await apiGet(`/logistics/car/updateStatus`, data);
};
// 校验车牌是否存在
export const checkCarExists = async (data: any) => {
  return await apiGet(`/logistics/car/checkCarExists`, data);
};
// 查询承运商下用户列表
export const getUserListByCarrier = async (data: any) => {
  return await apiPost(`/system/sysUserFarmRoleRel/getUserListByCarrier`, data);
};
// 查询承运商下用户列表
export const addUserCarrierRel = async (data: any) => {
  return await apiPost(`/system/sysUserFarmRoleRel/addUserCarrierRel`, data);
};
// 删除用户并解除关系
export const delUser = async (data: any) => {
  return await apiPost(`/system/sysUserFarmRoleRel/delUser`, data);
};
// 修改用户并解除关系
export const updateUserCarrierRel = async (data: any) => {
  return await apiPost(`/system/sysUserFarmRoleRel/updateUserCarrierRel`, data);
};
// 根据用户获取有效承运商
export const getListByDeptIdAndUserRel = async (data: any) => {
  return await apiGet(`/logistics/carrier/getListByDeptIdAndUserRel`, data);
};
