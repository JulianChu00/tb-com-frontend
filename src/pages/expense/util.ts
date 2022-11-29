/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-29 15:36:07
 * @LastEditTime: 2022-11-29 15:53:35
 */
/**
 * @description: 获取综合部核对按钮权限
 * @return {*}
 * @author: zsf
 */
export const getZHBCheck = (currentUserRole: any) => {
  const role = ['zhbwlzy', 'zbgl'];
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
