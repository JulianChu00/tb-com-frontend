/*
 * @fileTile: 系统管理
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 15:46:27
 * @LastEditTime: 2024-09-11 15:48:58
 */

import { apiPost, apiGet } from '@/utils/axiosFn';

// 添加用户
export const systemAddUser = async (data: any) => {
  return await apiPost(`/system/user/add`, data);
};
// 获取用户列表
export const systemUserList = async (params: any) => {
  const data: any = await apiGet(`/system/user/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};

//菜单管理模块
//目录信息
export const catalogListApi = async (params: any) => {
  return await apiGet(`/system/menu/getRouters`, params);
};
// 创建系统菜单
export const addCatalogApi = async (params: any) => {
  return await apiPost(`/system/menu/addMenu`, params);
};
// 修改系统菜单
export const updateCatalogApi = async (params: any) => {
  return await apiPost(`/system/menu/updateMenu`, params);
};
// 删除系统菜单
export const delCatalogApi = async (params: any) => {
  return await apiPost(`/system/menu/delMenuById`, params);
};

//角色列表（分页）
export const roleListApi = async (params: any) => {
  const data: any = await apiGet(`/system/role/getRoleList`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 新增角色信息
export const addRoleApi = async (data: any) => {
  return await apiPost(`/system/role/addRole`, data);
};
// 修改角色信息
export const updateRoleApi = async (data: any) => {
  return await apiPost(`/system/role/updateRole`, data);
};
// 删除角色
export const delRoleApi = async (data: any) => {
  return await apiPost(`/system/role/deleteRole`, data);
};
// 查询已选角色关联的大区权限-自定数据权限
export const getSelectedDeptByRoleId = async (data: any) => {
  return await apiGet(`/system/role/getSelectedDeptByRoleId`, data);
};

//用户管理
//用户列表（分页）
export const Users = async (params: any) => {
  // return await apiGet(`/system/user/getUserList`, params);
  const data: any = await apiGet(`/system/user/getUserList`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 删除-用户信息
export const UsersDelete = async (data: any) => {
  return await apiPost(`/system/user/delUser`, data);
};
// 新增-用户信息
export const UsersAdd = async (data: any) => {
  return await apiPost(`/system/user/addUser`, data);
};
// 修改更新-用户信息
export const UsersUpdate = async (data: any) => {
  return await apiPost(`/system/user/updateUser`, data);
};
// 文件管理-创建人列表
export const selectAllUserUndownDept = async (data: any) => {
  return await apiGet(`/system/user/selectAllUserUndownDept`, data);
};
// 重置密码
export const resetPwd = async (data: any) => {
  return await apiPost(`/system/user/resetPwd`, data);
};
// 关联猪场
export const addSysUserFarmRoleRel = async (data: any) => {
  return await apiPost(`/system/sysUserFarmRoleRel/addSysUserFarmRoleRel`, data);
};

// 用户新增页面部门下拉列表-用户信息

export const treeSelectList = async (data: any) => {
  return await apiGet(`/system/dept/treeSelectList`, data);
};

//单个用户关联角色---岗位
export const getInfoByUserId = async (data: any) => {
  return await apiGet(`/system/user/getInfoByUserId`, data);
};
//单个橘色关联菜单
export const getRoleMenuTreeSelectList = async (data: any) => {
  return await apiGet(`/system/menu/getRoleMenuTreeSelectList`, data);
};
//获取数据字典
export const getDictByType = async (data: any) => {
  return await apiGet(`/system/dict/data/getDictByType`, data);
};
// 获取登录人部门树
export const getOwnDeptTree = async () => {
  return await apiGet(`/system/dept/queryOwnDeptTree`, {});
};

// 强制退线
export const forceLogout = async (data: any) => {
  return await apiPost(`/system/user/forceLogout`, data);
};
// 查询所有三级部门（大区
export const getAllL3DeptList = async () => {
  return await apiGet(`/system/dept/getAllL3DeptList`, {});
};
// 获取所有字典，存在localStorage里，页面根据需要取自己的数据
export const getAllDicts = async () => {
  return await apiGet(`/system/dict/data/getAllDicts`, '');
};
// 获取消息列表
export const getMsgList = async (data: any) => {
  return await apiGet(`/logistics/notice/list`, data);
};
// 消息已读
export const updateMsgStatus = async (noticeInfoId: any) => {
  return await apiPost(`/logistics/notice/readInfo/${noticeInfoId}`, {});
};

// 查询未读消息数量
export const qryNoticeUnreadCount = async () => {
  return await apiGet(`/logistics/notice/qryNoticeUnreadCount`, {});
};
// 查询未读消息数量-审核消息
export const qryAuditNoticeUnreadCount = async (data: any) => {
  return await apiGet(`/logistics/notice/qryAuditNoticeUnreadCount`, data);
};
// 消息标记已读
export const batchReadOperation = async (data: any) => {
  return await apiGet(`/logistics/notice/batchReadOperation`, data);
};

// 参数管理-查询
export const breedingRegionList = async (params: any) => {
  const data: any = await apiGet(`/logistics/bizParam/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 参数管理-关联大区
export const breedingRegionEdit = async (data: any) => {
  return await apiPost(`/logistics/bizParam/edit`, data);
};
// 参数管理-批量更新
export const syncBreedingRegion = async () => {
  return await apiPost(`/logistics/bizParam/syncBreedingRegion`, {});
};
// 参数管理-新增
export const addBizParam = async (params: any) => {
  return await apiPost(`/logistics/bizParam/add`, params);
};
// 参数管理-编辑
export const editBizParam = async (params: any) => {
  return await apiPost(`/logistics/bizParam/edit`, params);
};
// 参数管理-删除
export const deleteBizParam = async (params: any) => {
  return await apiPost(`/logistics/bizParam/delete`, params);
};
// 系统操作日志-查询
export const operlogList = async (params: any) => {
  const data: any = await apiPost(`/system/operlog/list`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 签收人列表-查询
export const getFarmerCustodianList = async (params: any) => {
  const data: any = await apiPost(`/system/farmer/getFarmerCustodianList`, params);
  return {
    success: true,
    data: data.rows,
    total: data.total,
  };
};
// 签收人-启用禁用
export const stateChange = async (params: any) => {
  return await apiPost(`/system/farmer/stateChange`, params);
};
// 签收人-养户&技术员-新增
export const addSigner = async (params: any) => {
  return await apiPost(`/system/farmer/add`, params);
};
// 签收人-养户&技术员-编辑
export const updateSigner = async (params: any) => {
  return await apiPost(`/system/farmer/update`, params);
};
// 签收人-养户&技术员-删除
export const deleteSigner = async (params: any) => {
  return await apiPost(`/system/farmer/delete`, params);
};
// 签收人-养户&技术员-刷新数据
export const refreshOrderReceiver = async (params: any) => {
  return await apiPost(`/system/farmer/refreshOrderReceiver`, params);
};
