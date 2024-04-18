/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:38
 * @LastEditTime: 2024-04-17 13:46:51
 */

const SYSTEM_TOKEN = 'logisticsToken';
/**
 * @description: 获取token
 * @param {*}
 * @return {*}
 * @author: zsf
 */
export function getToken() {
  return localStorage.getItem(SYSTEM_TOKEN) || ''
}
// 获取用户角色
export function getRole() {
  return localStorage.getItem('role') || ''
}
// 获取填报信息
export function getTaskDetail() {
  const taskDetail=localStorage.getItem('taskDetail') || ''
  return taskDetail?JSON.parse(taskDetail) : ''
}
// 获取当前登录用户的信息
export function getUserDetail() {
  const userDetail=localStorage.getItem('userDetail') || ''
  return userDetail?JSON.parse(userDetail) : {}
}

// 获取登录用户的orgId
export function getOrgId() {
  return localStorage.getItem('orgId') || ''
}

// 获取登录用户的userId
export function getUserId() {
  return localStorage.getItem('userId') || ''
}

/**
 * @description: 存储token
 * @param {*} token 登录返回的token
 * @return {*}
 * @author: zsf
 */
export function setToken(token: string) {
  localStorage.setItem(SYSTEM_TOKEN, token)
}
// 存储用户角色
export function setRole(role: string) {
  role && localStorage.setItem('role', role)
}
// 存储orgid
export function setOrgId(orgId: string) {
  localStorage.setItem('orgId', orgId)
}
// 存储用户信息
export function setUserDetail(userDetail: string) {
  localStorage.setItem('userDetail', userDetail)
}

export function setUserId(userId: string) {
  localStorage.setItem('userId', userId)
}
// 存储填报信息
export function setTaskDetail(taskDetail: any) {
  localStorage.setItem('taskDetail', JSON.stringify(taskDetail))
}
// 存储gps需要的查询信息
export function setGpsParams(params: any) {
  localStorage.setItem('gpsParams', JSON.stringify(params))
}
// 获取gps需要的查询信息
export function getGpsParams() {
  const gpsParams=localStorage.getItem('gpsParams') || ''
  return gpsParams?JSON.parse(gpsParams) : {}
}
/**
 * @description: 删除localstorage全部
 * @param {*}
 * @return {*}
 * @author: zsf
 */
export function removeLocal() {
  localStorage.clear()
  sessionStorage.clear()
}

