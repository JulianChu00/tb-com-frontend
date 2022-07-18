/*
 * @fileTile: 
 * @Description: 公用配置
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:55
 * @LastEditTime: 2022-07-18 15:27:36
 */

// 静态图片位置
export const IMAGE_PATH = `./images`;

// 备注输入字数限制
export const MAX_LENGTH =100;
// 订单类型
export const orderTypeList = {
    0: '全部',
    1 :'转运订单文件',
    2:'冷链订单文件'
}
// 订单状态
export const orderStatusList = {
    0: '全部',
    1: '正常',
    2: '异常',
}
// 物流订单状态
export const logisticsOrderStatusList = {
    0: '全部',
    1: '调度待处理',
    2: '司机待接单',
    3: '司机待出发',
    4: '运输进行中',
    5: '运输已完成',
    6: '订单已取消',
    7: '订单已失效',
}