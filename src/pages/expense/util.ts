/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-29 15:36:07
 * @LastEditTime: 2022-12-01 16:41:49
 */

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
  return result.length;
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
  return result.length;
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
  return result.length;
};
