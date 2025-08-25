/*
 * @fileTile:结算单相关工具
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-29 15:36:07
 * @LastEditTime: 2024-01-22 15:27:31
 */
import moment from 'moment';
import _ from 'lodash';
// 日期格式
export const DEFAULT_FORMAT = 'YYYY-MM-DD HH:mm:ss';
// 需要重新组织的查询参数(2024-1-4请求改为post后不需要转成字符串)
export const combinationParams = {
  // carrierIdList: 'carrierName',
  // stateCodeList: 'stateDesc',
  // plateNumberList: 'plateNumber',
  // bizTypeCodeList: 'bizTypeCodeList',
  // freightAttributionId: 'freightAttributionId',
  // freightAttributionIdList: 'freightAttributionIdList',
  // carTypeCodeList: 'carTypeCodeList',
  // manageCompanyCodeList: 'manageCompanyCodeList',
  // carChildPropertyCodeList: 'carChildPropertyCodeList',
  // carParentPropertyCodeList: 'carParentPropertyCodeList',
};

// 结算单状态：stateCode & stateDesc
// >>> 调度已提交：1、2		--- [操作：综合部核对]  --- 综合部物流专员、运输业务部调度专员(生猪&饲料)
// 	综合部已核对：3、4		--- [操作：财务部复核]  --- 财务部会计
// 	财务部已复核：5、6		--- [操作：上传SAP]		--- 财务部会计
// 	已同步SAP：7			--- [操作：再次修订]	--- 财务部会计
/**
 * @description: 获取综合部(生猪)核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getSZCheck = (currentUserRole: any) => {
  const role = ['zhbwlzy', 'ysywbddzy-sz', 'zbgl'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return !!result.length;
};
/**
 * @description: 获取综合部（饲料）核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getSLCheck = (currentUserRole: any) => {
  const role = ['zhbwlzy', 'ysywbddzy-sl', 'zbgl'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return !!result.length;
};
/**
 * @description: 获取财务部核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getCWBCheck = (currentUserRole: any) => {
  const role = ['cwbkj', 'zbgl'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return !!result.length;
};
/**
 * @description: 组织日期参数
 * @return {*}
 * @author: zsf
 */
export const getTime = (time: string) => {
  return time ? moment(time).format(DEFAULT_FORMAT) : '';
};
/**
 * @description: 获取大区结算单综合部(生猪)核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getDQCheck = (currentUserRole: any) => {
  const role = ['wlnq'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return !!result.length;
};
/**
 * @description: 获取大区财务部核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getDQCWBCheck = (currentUserRole: any) => {
  const role = ['dqcw'];
  let result =
    currentUserRole.filter((i) => {
      return role.includes(i);
    }) || [];
  return !!result.length;
};
// 返回当前登录人所属大区
export const getDownLoadName = (
  orderType: string,
  name: string,
  type: string | null = null   // 默认值是 null
) => {
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const dept = _.get(userInfo, 'dept.deptName', '');
  const date = moment().format('YYYY年MM月DD日');

  return `${date}${dept}${orderType}结算单(${name})${type ? '-' + type : ''}.xlsx`;
};

