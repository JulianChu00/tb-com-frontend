/*
 * @fileTile:
 * @Description: 公用配置
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:55
 * @LastEditTime: 2022-07-28 17:18:12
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
  // 4: '食品冷链订单'
};
// 数据状态
export const orderStatusList = {
  '0': '全部',
  1: '正常',
  2: '异常',
};
// 是否加急
export const urgentStatusList = {
  '0': '全部',
  2: '是',
  1: '否',
};
// 物流订单状态
export const logisticsOrderStatusList = {
  0: '全部',
  1: '调度待处理',
  2: '进行中',
  3: '已完成',
  4: '已取消',
  5: '已失效',
};
// 运输单信息导入
export const infoType = {
  0: '信息待上传',
  1: '信息已上传',
  2: '信息已确认',
};
// 文件类型
export const fileTypeList = {
  0: '全部',
  1: '转运订单文件',
  2: '冷链订单文件',
};
// 运输单状态颜色指示器
export const transportStatusColor = {
  1: 'rgb(25, 144, 255)',
  2: 'rgb(25, 144, 255)',
  3: 'rgb(81, 196, 27)',
  4: 'rgb(191, 191, 191)',
  5: 'rgb(191, 191, 191)',
};
// 下载模板文件
export const DOWNLOAD_URL =
  'http://bms.tianbang.com:9000/logisticssys/2022/07/28/e76c937a55cc4f8081a1633a4e80300e.xls?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=admin%2F20220728%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20220728T091436Z&X-Amz-Expires=604800&X-Amz-SignedHeaders=host&X-Amz-Signature=fdcef4dd6c147e16bfa0c9d3bf9b1add0dfbceddf5061fa0d71b503f600fd386';

// 运输单--冷链  状态颜色指示器
export const coldTransportStatusColor = {
  1: 'rgb(25, 144, 255)',
  2: 'rgb(25, 144, 255)',
  3: 'rgb(81, 196, 27)',
  4: 'rgb(191, 191, 191)',
  5: 'rgb(191, 191, 191)',
};
// 物流订单状态
export const unloadingStatusList = {
  1: '未开始',
  2: '进行中',
  3: '已完成',
  4: '卸货异常',
};
// 业务类型颜色指示器
export const busiTypeColor = {
  饲料运输: 'rgb(51, 136, 255)',
  肥猪送宰: 'rgb(244, 68, 68)',
  生猪运输: 'rgb(201, 201, 201)',
  食品冷链: 'rgb(59, 191, 3)',
};
// 报表iframe 链接
const baseUrl = 'https://bireport.tianbang.com:8066'; // 测试环境域名 https://testreport.tianbang.com，生产环境域名 https://bireport.tianbang.com:8066，合入master要改成生产域名
export const iframeSrcObj = {
  order:
    `${baseUrl}/webroot/decision/view/form?ref_c=5ce5a5b7-cfc7-47e5-8484-164303dc924e&viewlet=2022_TB%252FPC%252Fwuliu%252F%25E7%2589%25A9%25E6%25B5%2581%25E8%25AE%25A2%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
  transport: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E8%25BF%2590%25E8%25BE%2593%25E5%258D%2595%25E7%25BB%259F%25E8%25AE%25A1.frm&fine_username=02014875`,
  生猪运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E7%2594%259F%25E7%258C%25AA%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875&`,
  饲料运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E9%25A5%25B2%25E6%2596%2599%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875&`,
  冷链运输: `${baseUrl}/webroot/decision/view/form?viewlet=2022_TB%252FPC%252Fwuliu%252F%25E9%25A3%259F%25E5%2593%2581%25E5%2586%25B7%25E9%2593%25BE%25E8%25BF%2590%25E8%25BE%2593.frm&fine_username=02014875&`
};
