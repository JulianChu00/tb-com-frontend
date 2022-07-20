/*
 * @fileTile: 
 * @Description: 公用配置
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:55
 * @LastEditTime: 2022-07-20 11:09:19
 */

// 静态图片位置
export const IMAGE_PATH = `./images`;

// 备注输入字数限制
export const MAX_LENGTH = 100;
// 订单类型
export const orderTypeList = {
    0: '全部',
    1: '饲料运输订单',
    2: '生猪运输订单',
    3: '肥猪送宰订单',
    4: '食品冷链订单'
}
// 数据状态
export const orderStatusList = {
    0: '全部',
    1: '正常',
    2: '异常',
}
// 物流订单状态
export const logisticsOrderStatusList = {
    0: '全部',
    1: '调度待处理',
    2: '进行中',
    3: '已完成',
    4: '已取消',
    5: '已失效'
}
// 文件类型
export const fileTypeList = {
    0:'全部',
    1: '转运订单文件',
    2: '冷链订单文件'
}