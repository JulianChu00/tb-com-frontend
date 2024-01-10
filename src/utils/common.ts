/*
 * @fileTile:
 * @Description: 公用配置
 * @Autor: zsf
 * @Date: 2022-07-07 10:46:55
 * @LastEditTime: 2024-01-03 09:38:42
 */
import env from './env';
import moment from 'moment';
import { iframeSrcObj } from '@/utils/iframeUrl';
// 表格对齐方式
export const ALIGN = `center`;
// 静态图片位置
export const IMAGE_PATH = `./images`;
// 腾讯地图key
export const mapKey = 'XGDBZ-AWIL4-WQ7UD-XMGAN-WTA3J-3UFF5';
// 备注输入字数限制
export const MAX_LENGTH = 100;
// 订单调度运输节点“装货点”，“卸货点”最多新增数量限制
export const MAX_NODE_LIMIT = 10;
// 密码强度校验 同时包含大小写字母+数字+特殊字符
export const PWD_REGEX = /^(?=.*[0-9])(?=.*[A-Za-z])(?=.*[\W_])(?=.*[\S]).{8,12}$/;
// 承运商管理-新建按钮跳转页面
// 测试环境：https://10.35.2.20:17888/wui/index.html?v=1681970745407#/?_key=n54b90
// 生产环境：https://oa.tianbang.com:17888/wui/index.html?v=1681970812502#/?_key=ayrhd4
// export const OAurl = 'https://10.35.2.20:17888/wui/index.html';
export const OAurl = iframeSrcObj.OAurl;
// 订单类型
export const orderTypeList = {
  0: '全部',
  1: '饲料运输订单',
  2: '生猪运输订单',
  3: '肥猪送宰订单',
  // 4: '食品冷链订单'
  5: '肥猪二次育肥订单',
};
export const orderTypeListSimp = {
  0: '全部',
  1: '饲料',
  2: '生猪',
  3: '屠宰',
  // 4: '食品冷链订单'
  5: '育肥',
};
export const orderTypeListColor = {
  0: '全部',
  1: '#2586FF',
  2: '#26C9FE',
  3: '#FF8125',
  // 4: '食品冷链订单'
  5: '#01B252',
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
  // 0: '全部',
  1: '待处理',
  2: '进行中',
  3: '已完成',
  4: '已取消',
  5: '已失效',
  6: '已合单',
  7: '已退回'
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
// 承运商属性
export const carrierType = {
  '0': '天邦自营',
  '1': '第三方公司',
};
// 车牌颜色枚举
export const carColorOption = [
  {
    value: 2,
    label: '黄色',
  },
  {
    value: 3,
    label: '绿色',
  },
];
/** 默认订单数据 */
export const defaultOrderData = {
  orderGoods: [
    {
      searchValue: null,
      createBy: null,
      createTime: null,
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 75060,
      orderNo: null,
      salesOrderNo: null,
      productLevel: null,
      goodsName: null,
      goodsType: null,
      goodsNumber: 1,
      goodsAvgWeight: 0,
      customerName: null,
      customerTelephone: null,
      customerAddr: null,
      deliveryTime: null,
      goodsStatus: null,
      mark: 0,
      lineNo: null,
      deathQuantity: null,
      lackQuantity: null,
      lossQuantity: null,
      transportOrderNo: null,
    },
  ],
  orderInfo: {
    urgentStatus: '1',
    createTime: null,
    dispatcherName: null,
    dispatcher: null,
    createBy: null,
    remark: null,
    orderTypeDesc: null,
    salesOrderType: null,
    abutmentTime: null,
    loadingPlace: null,
    loadingTime: null,
    loadingPointContact: null,
    unloadingPlace: null,
    driverAndCarNo: null,
    telephone: null,
    loadingPointTelephone: null,
    orderCreatePerson: null,
    orderDate: null,
    dataStatus: null,
    orderStatusDesc: null,
    orderStatus: null,
    orderType: null,
    loadingPlaceLongitude: null,
    loadingPlaceLatitude: null,
    unloadingPlaceLongitude: null,
    unloadingPlaceLatitude: null,
    carNumber: null,
    freightAttributionId: null,
    freightAttribution: null,
    orderSource: null,
    fileUploadId: null,
    unloadingPointContact: null,
    unloadingPointTelephone: null,
    dispatcherTelephone: '',
    orderOriginator: null,
    orderOriginatorTelephone: null,
    deadline: null,
    carModel: null,
    planDeliveryTime: null,
    actualDeliveryTime: null,
    loadingFarmId: null,
    loadingFarm: null,
    unloadingFarmId: null,
    unloadingFarm: null,
    orderVehicle: null,
  },
  orderNode: [
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202773,
      orderNo: '',
      orderNodeCode: '1',
      orderNodeName: '起点',
      orderNodeSort: '1',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 1,
      mark: 0,
      nodeType: '0',
    },
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202774,
      orderNo: '',
      orderNodeCode: '2',
      orderNodeName: '采样点',
      orderNodeSort: '2',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 0,
      mark: 0,
      nodeType: '0',
    },
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202775,
      orderNo: '',
      orderNodeCode: '3',
      orderNodeName: '洗消点',
      orderNodeSort: '3',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 0,
      mark: 0,
      nodeType: '0',
    },
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202776,
      orderNo: '',
      orderNodeCode: '4',
      orderNodeName: '装货点',
      orderNodeSort: '4',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 1,
      mark: 0,
      nodeType: '1',
    },
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202777,
      orderNo: '',
      orderNodeCode: '5',
      orderNodeName: '卸货点',
      orderNodeSort: '5',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 1,
      mark: 0,
      nodeType: '2',
    },
    {
      searchValue: null,
      createBy: '',
      createTime: '',
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 202778,
      orderNo: '',
      orderNodeCode: '6',
      orderNodeName: '终点',
      orderNodeSort: '6',
      addressRequired: null,
      timeRequired: null,
      mileageRequired: null,
      orderGoodsRequired: null,
      attachmentRequired: null,
      otherRequired: null,
      nodeRequired: 1,
      mark: 0,
      nodeType: '0',
    },
  ],
  orderVehicle: [
    {
      isEditing: true,
      searchValue: null,
      createBy: null,
      createTime: null,
      updateBy: null,
      updateTime: null,
      remark: null,
      params: {},
      id: 75183,
      orderNo: null,
      transportOrderNo: null,
      carrierName: null,
      carrierId: null,
      carNo: null,
      driverName: null,
      driverId: null,
      telephone: null,
      mark: 0,
      carModel: null,
      planDeliveryTime: null,
      actualDeliveryTime: null,
      unloadingLocation: null,
      carTypeCode: null,
      carTypeDesc: null,
      specialSwitch: null,
      otherCarrierId: null,
      otherCarrierName: null,
      manageCompanyCode: null,
      manageCompanyDesc: null,
      carAttributeCode: null,
      carAttributeDesc: null,
      carSubAttributeCode: null,
      carSubAttributeDesc: null,
    },
  ],
};
/**消息列表提醒文案 */
export const mapList = {
  sys_order_unschedule: {
    message: '您有新的订单未调度，请及时进行调度处理！',
    handleText: '去处理',
    pathname: '/logistics/order/list',
    query: { from: 'message' },
  },
  sys_torder_timeout_unreceive: {
    message: '您有已派遣的运输单需要司机接单，当前司机已超过2小时未接单，请及时联系司机接单!',
    handleText: '去处理',
    pathname: '/logistics/transportOrder/list',
    query: { status: 1, from: 'message' },
  },
  sys_torder_timeout_unstart: {
    message: '您有已派遣的运输单需要司机发车，当前司机已超过2小时未发车，请及时联系司机发车!',
    handleText: '去处理',
    pathname: '/logistics/transportOrder/list',
    query: { status: 2, from: 'message' },
  },
  sys_torder_unconfirm: {
    message: '您有运输单司机已完成信息上传，请及时进入运输单确认信息!',
    handleText: '去确认',
    pathname: '/logistics/transportOrder/list',
    query: {
      status: 4,
      operationStatus: 1,
      from: 'message',
    },
  },
  sys_settle_uncheck: {
    message: '您有运输单已生成结算单，请及时进入结算单进行初审核对!',
    handleText: '去初审',
    pathname: '/expense/customer/pig',
    path: {
      zhbwlzy: '/expense/customer/pig',
      wlnq: '/regionexpense/carrier/pig',
    },
    query: { stateCodeList: '1', activeKey: '0', from: 'message' },
  },
  sys_settle_unrecheck: {
    message: '您有结算单已完成初审核对，请及时进入结算单进行复核!',
    handleText: '去复核',
    pathname: '/expense/customer/pig',
    path: {
      cwbkj: '/expense/customer/pig',
      dqcw: '/regionexpense/carrier/pig',
    },
    query: { stateCodeList: '3', activeKey: '0', from: 'message' },
  },
  sys_porder_change: {
    message: '您有饲料预订单发生变化，请及时查看进行处理！',
    handleText: '去处理',
    pathname: '/logistics/order/dispatch',
    query: { from: 'orderList' },
  },
  sys_porder_cancel: {
    message: '您有饲料预定单临时取消，请及时查看进行处理！',
    handleText: '去处理',
    pathname: '/logistics/order/dispatch',
    query: { from: 'orderList' },
  },
  sys_porder_urgent: {
    message: '您有饲料预定单紧急报料，请尽快查看和处理，或及时与业务方沟通！',
    handleText: '去处理',
    pathname: '/logistics/order/dispatch',
    query: { from: 'orderList' },
  },
};
/**关联菜单 */
export const menus = {
  '1': '客户(汉世伟结算)',
  '2': '承运商结算',
  '3': '大区-承运商结算',
  '4': '大区-中心结算',
};
/**关联菜单列表 */
export const menusList = [
  { label: '客户(汉世伟结算)', value: '1' },
  { label: '承运商结算', value: '2' },
  { label: '大区-承运商结算', value: '3' },
  { label: '大区-中心结算', value: '4' },
];
// 日期时间控件统一预设时间
export const DATE_RANGE = {
  上月: [
    moment().subtract(1, 'months').startOf('month'),
    moment().subtract(1, 'months').endOf('month'),
  ],
  本月: [moment().startOf('month'), moment().endOf('month')],
  近三个月: [moment().subtract(3, 'months'), moment()],
  近半年: [moment().subtract(6, 'months'), moment()],
  近一年: [moment().subtract(12, 'months'), moment()],
};
// 默认分页组件属性
export const PAGE_PROPS = {
  defaultPageSize: 20,
  size: 'small',
  showSizeChanger: true,
  pageSizeOptions: [20, 50, 100, 500, 1000, 2000]
};
export const driverStatusList = [
  { label: '司机待接单', value: '1' },
  { label: '司机待发车', value: '2' },
  { label: '运输进行中', value: '3' },
  { label: '运输已完成', value: '4' },
  { label: '订单已取消', value: '5' },
  { label: '订单已失效', value: '6' },
]
export const docType = {
  '1': '订单',
  '2': '运输单'
}
/** 订单列表默认显示列 */
export const orderDisplayColumns = [
  {
    key: 'fileName',
    title: '文件名/编号',
    description: '',
    exportTitle: '文件名/编号'
  },
  {
    key: 'orderNo',
    title: '订单编号',
    description: '',
    exportTitle: '订单编号'
  },
  {
    key: 'orderType',
    title: '业务类型',
    description: '',
    exportTitle: '业务类型'
  },
  {
    key: 'goodsInfo',
    title: '货物信息',
    description: '',
    exportTitle: '货物信息'
  },
  {
    key: 'loadingFarm',
    title: '装货场',
    description: '',
    exportTitle: '装货场'
  },
  {
    key: 'unloadingFarm',
    title: '卸货场',
    description: '',
    exportTitle: '卸货场'
  },
  {
    key: 'unloadingPointContact',
    title: '养户',
    description: '',
    exportTitle: '养户'
  },
  {
    key: 'unloadingTime',
    title: '期望卸货日期',
    description: '',
    exportTitle: '期望卸货日期'
  },
  {
    key: 'driverAndCarNo',
    title: '车牌号司机姓名',
    description: '',
    exportTitle: '车牌号司机姓名'
  },
  {
    key: 'urgentStatus',
    title: '是否加急',
    description: '',
    exportTitle: '是否加急'
  },
  // {
  //   key: 'dispatcher',
  //   title: '创建人',
  //   description: '',
  //   exportTitle: '创建人'
  // },
  {
    key: 'orderDate',
    title: '单据时间',
    description: '',
    exportTitle: '单据时间'
  },
  {
    key: 'dataStatus',
    title: '数据状态',
    description: '',
    exportTitle: '数据状态'
  },
  {
    key: 'orderStatus',
    title: '订单状态',
    description: '',
    exportTitle: '订单状态'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 承运商-生猪列表默认显示列 */
export const carrierPigDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'carrierName',
    title: '承运商-所属公司',
    description: '',
    exportTitle: '承运商（车辆实际所属公司）'
  },
  {
    key: 'manageCompanyDesc',
    title: '承运商-管理公司',
    description: '',
    exportTitle: '承运商（车辆实际管理公司名称）'
  },
  {
    key: 'freightAttributionId',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型 (头数/均重KG)',
    description: '货物数据',
    exportTitle: '货物信息-类型,货物信息-数量,货物信息-均重（KG，两位小数）'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '',
    exportTitle: '结算里程'
  },
  {
    key: 'carWashingFee',
    title: '洗消费',
    description: '结算数据(单位：元)',
    exportTitle: '洗消费'
  },
  {
    key: 'cateringFee',
    title: '餐补费',
    description: '结算数据(单位：元)',
    exportTitle: '餐补费'
  },
  {
    key: 'hotelExpense',
    title: '住宿费',
    description: '结算数据(单位：元)',
    exportTitle: '住宿费'
  },
  {
    key: 'ureaFee',
    title: '尿素费',
    description: '结算数据(单位：元)',
    exportTitle: '尿素费'
  },
  {
    key: 'otherExpenses',
    title: '其他费用',
    description: '结算数据(单位：元)',
    exportTitle: '其他费用'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'rentalFee',
    title: '租赁费(包月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'subsidyFee',
    title: '公里数补贴',
    description: '结算数据(单位：元)',
    exportTitle: '公里数补贴'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 承运商-饲料列表默认显示列 */
export const carrierFeedDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'carrierName',
    title: '承运商-所属公司',
    description: '',
    exportTitle: '承运商（车辆实际所属公司）'
  },
  {
    key: 'manageCompanyDesc',
    title: '承运商-管理公司',
    description: '',
    exportTitle: '承运商（车辆实际管理公司名称）'
  },
  {
    key: 'freightAttributionName',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'loadingFarm',
    title: '装货场',
    description: '',
    exportTitle: '装货点（猪场/饲料厂名字）',
  },
  {
    key: 'unloadingFarm',
    title: '卸货场',
    description: '',
    exportTitle: '卸货点（猪场名字）'
  },
  {
    key: 'loadingPointTime',
    title: '装货日期',
    description: '',
    exportTitle: '装货日期（司机上传的装货时间）'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物名称/类型(产品代号),货物重量/数量(吨位)'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '里程数据',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '里程数据',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '里程数据',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '里程数据',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '里程数据',
    exportTitle: '结算里程'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '里程数据',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '里程数据',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '里程数据',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'tollFee',
    title: '过路费',
    description: '里程数据',
    exportTitle: '过路费'
  },
  {
    key: 'fuelFee',
    title: '油费',
    description: '里程数据',
    exportTitle: '油费'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '里程数据',
    exportTitle: '罚款'
  },
  {
    key: 'tonnageFreight',
    title: '吨位运费',
    description: '里程数据',
    exportTitle: '吨位运费'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 客户-生猪列表默认显示列 */
export const customerPigDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'freightAttributionIdList',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物信息-类型,货物信息-数量,货物信息-均重（KG，两位小数）'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '结算里程'
  },
  {
    key: 'carWashingFee',
    title: '洗消费',
    description: '结算数据(单位：元)',
    exportTitle: '洗消费'
  },
  {
    key: 'cateringFee',
    title: '餐补费',
    description: '结算数据(单位：元)',
    exportTitle: '餐补费'
  },
  {
    key: 'hotelExpense',
    title: '住宿费',
    description: '结算数据(单位：元)',
    exportTitle: '住宿费'
  },
  {
    key: 'ureaFee',
    title: '尿素费',
    description: '结算数据(单位：元)',
    exportTitle: '尿素费'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'idleExpenses',
    title: '闲置(隔离)费用',
    description: '结算数据(单位：元)',
    exportTitle: '闲置（隔离）费用'
  },
  {
    key: 'otherExpenses',
    title: '其他费用',
    description: '结算数据(单位：元)',
    exportTitle: '其他费用'
  },
  {
    key: 'shuntingFee',
    title: '调车费',
    description: '结算数据(单位：元)',
    exportTitle: '调车费'
  },
  {
    key: 'ventingFee',
    title: '放空费',
    description: '结算数据(单位：元)',
    exportTitle: '结算里程'
  },
  {
    key: 'emptyFee',
    title: '空车费',
    description: '结算数据(单位：元)',
    exportTitle: '空车费'
  },
  {
    key: 'rentalFee',
    title: '租赁费(包月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'mileageFee',
    title: '里程运费',
    description: '结算数据(单位：元)',
    exportTitle: '里程运费'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '结算数据(单位：元)',
    exportTitle: '运费单价'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 客户-饲料列表默认显示列 */
export const customerFeedDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'freightAttributionIdList',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'loadingFarm',
    title: '装货场',
    description: '',
    exportTitle: '装货点（猪场/饲料厂名字）',
  },
  {
    key: 'unloadingFarm',
    title: '卸货场',
    description: '',
    exportTitle: '卸货点（猪场名字）'
  },
  {
    key: 'loadingPointTime',
    title: '装货日期',
    description: '',
    exportTitle: '装货日期（司机上传的装货时间）'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物名称/类型(产品代号),货物重量/数量(吨位)'
  },
  {
    key: 'feePrice',
    title: '运费单价(元)',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '结算里程'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'tonnageFreight',
    title: '吨位运费',
    description: '结算数据(单位：元)',
    exportTitle: '吨位运费'
  },
  {
    key: 'rentalFee',
    title: '租赁费(包月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 大区-承运商-生猪列表默认显示列 */
export const regionCarrierPigDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'carrierName',
    title: '承运商-所属公司',
    description: '',
    exportTitle: '承运商（车辆实际所属公司）'
  },
  {
    key: 'manageCompanyDesc',
    title: '承运商-管理公司',
    description: '',
    exportTitle: '承运商（车辆实际管理公司名称）'
  },
  {
    key: 'freightAttributionId',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'loadingTime',
    title: '装货时间',
    description: '',
    exportTitle: '装货时间'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型 (头数/均重KG)',
    description: '货物数据',
    exportTitle: '货物信息-类型,货物信息-数量,货物信息-均重（KG，两位小数）'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '',
    exportTitle: '结算里程'
  },
  {
    key: 'carWashingFee',
    title: '洗消费',
    description: '结算数据(单位：元)',
    exportTitle: '洗消费'
  },
  {
    key: 'cateringFee',
    title: '餐补费',
    description: '结算数据(单位：元)',
    exportTitle: '餐补费'
  },
  {
    key: 'hotelExpense',
    title: '住宿费',
    description: '结算数据(单位：元)',
    exportTitle: '住宿费'
  },
  {
    key: 'ureaFee',
    title: '尿素费',
    description: '结算数据(单位：元)',
    exportTitle: '尿素费'
  },
  {
    key: 'otherExpenses',
    title: '其他费用',
    description: '结算数据(单位：元)',
    exportTitle: '其他费用'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'shuntingFee',
    title: '调车费',
    description: '结算数据(单位：元)',
    exportTitle: '调车费'
  },
  {
    key: 'ventingFee',
    title: '放空费',
    description: '结算数据(单位：元)',
    exportTitle: '放空费'
  },
  {
    key: 'emptyFee',
    title: '空车费',
    description: '结算数据(单位：元)',
    exportTitle: '空车费'
  },
  {
    key: 'rentalFee',
    title: '租赁费/保底费补贴(月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'subsidyFee',
    title: '公里数补贴',
    description: '结算数据(单位：元)',
    exportTitle: '公里数补贴'
  },
  {
    key: 'mileageFee',
    title: '里程运费',
    description: '结算数据(单位：元)',
    exportTitle: '里程运费'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 大区-承运商-饲料列表默认显示列 */
export const regionCarrierFeedDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'carrierName',
    title: '承运商-所属公司',
    description: '',
    exportTitle: '承运商（车辆实际所属公司）'
  },
  {
    key: 'manageCompanyDesc',
    title: '承运商-管理公司',
    description: '',
    exportTitle: '承运商（车辆实际管理公司名称）'
  },
  {
    key: 'freightAttributionName',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'loadingFarm',
    title: '装货场',
    description: '',
    exportTitle: '装货点（猪场/饲料厂名字）',
  },
  {
    key: 'unloadingFarm',
    title: '卸货场',
    description: '',
    exportTitle: '卸货点（猪场名字）'
  },
  {
    key: 'loadingPointTime',
    title: '装货日期',
    description: '',
    exportTitle: '装货日期（司机上传的装货时间）'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物名称/类型(产品代号),货物重量/数量(吨位)'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '里程数据',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '里程数据',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '里程数据',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '里程数据',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '里程数据',
    exportTitle: '结算里程'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '里程数据',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '里程数据',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '里程数据',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'tollFee',
    title: '过路费',
    description: '里程数据',
    exportTitle: '过路费'
  },
  {
    key: 'fuelFee',
    title: '油费',
    description: '里程数据',
    exportTitle: '油费'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '里程数据',
    exportTitle: '罚款'
  },
  {
    key: 'tonnageFreight',
    title: '吨位运费',
    description: '里程数据',
    exportTitle: '吨位运费'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
  {
    key: 'action',
    title: '操作',
    description: '',
    exportTitle: '操作'
  },
]
/** 大区-中心-生猪列表默认显示列 */
export const regionCenterPigDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'freightAttributionIdList',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物信息-类型,货物信息-数量,货物信息-均重（KG，两位小数）'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '里程数据（单位：公里-KM）',
    exportTitle: '结算里程'
  },
  {
    key: 'carWashingFee',
    title: '洗消费',
    description: '结算数据(单位：元)',
    exportTitle: '洗消费'
  },
  {
    key: 'cateringFee',
    title: '餐补费',
    description: '结算数据(单位：元)',
    exportTitle: '餐补费'
  },
  {
    key: 'hotelExpense',
    title: '住宿费',
    description: '结算数据(单位：元)',
    exportTitle: '住宿费'
  },
  {
    key: 'ureaFee',
    title: '尿素费',
    description: '结算数据(单位：元)',
    exportTitle: '尿素费'
  },
  {
    key: 'tollInAdvance',
    title: '垫付过路费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付过路费'
  },
  {
    key: 'fuelInAdvance',
    title: '垫付油费',
    description: '结算数据(单位：元)',
    exportTitle: '垫付油费'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'idleExpenses',
    title: '闲置(隔离)费用',
    description: '结算数据(单位：元)',
    exportTitle: '闲置（隔离）费用'
  },
  {
    key: 'otherExpenses',
    title: '其他费用',
    description: '结算数据(单位：元)',
    exportTitle: '其他费用'
  },
  {
    key: 'shuntingFee',
    title: '调车费',
    description: '结算数据(单位：元)',
    exportTitle: '调车费'
  },
  {
    key: 'ventingFee',
    title: '放空费',
    description: '结算数据(单位：元)',
    exportTitle: '放空费'
  },
  {
    key: 'emptyFee',
    title: '空车费',
    description: '结算数据(单位：元)',
    exportTitle: '空车费'
  },
  {
    key: 'rentalFee',
    title: '租赁费(包月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'mileageFee',
    title: '里程运费',
    description: '结算数据(单位：元)',
    exportTitle: '里程运费'
  },
  {
    key: 'feePrice',
    title: '运费单价',
    description: '结算数据(单位：元)',
    exportTitle: '运费单价'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
]
/** 大区-中心-饲料列表默认显示列 */
export const regionCenterFeedDisplayColumns = [
  {
    key: 'settleMonth',
    title: '账期',
    description: '',
    exportTitle: '账期'
  },
  {
    key: 'plateNumber',
    title: '车牌号',
    description: '',
    exportTitle: '车牌号'
  },
  {
    key: 'costCenter',
    title: '成本中心',
    description: '',
    exportTitle: '成本中心'
  },
  {
    key: 'settleNo',
    title: '结算单号',
    description: '',
    exportTitle: '结算单号'
  },
  {
    key: 'debitCreditInvoiceCode',
    title: '借贷项发票编码',
    description: '',
    exportTitle: '借贷项发票编码'
  },
  {
    key: 'transportOrderNo',
    title: '运输单号',
    description: '',
    exportTitle: '运输单号'
  },
  {
    key: 'freightAttributionIdList',
    title: '运费归属',
    description: '',
    exportTitle: '运费归属'
  },
  {
    key: 'loadingFarm',
    title: '装货场',
    description: '',
    exportTitle: '装货点（猪场/饲料厂名字）',
  },
  {
    key: 'unloadingFarm',
    title: '卸货场',
    description: '',
    exportTitle: '卸货点（猪场名字）'
  },
  {
    key: 'loadingPointTime',
    title: '装货日期',
    description: '',
    exportTitle: '装货日期（司机上传的装货时间）'
  },
  {
    key: 'goodsInfoJson',
    title: '货物类型(均重KG)',
    description: '货物数据',
    exportTitle: '货物名称/类型(产品代号),货物重量/数量(吨位)'
  },
  {
    key: 'feePrice',
    title: '运费单价(元)',
    description: '',
    exportTitle: '运费单价'
  },
  {
    key: 'totalMileage',
    title: '全程里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '全程里程'
  },
  {
    key: 'navigationMileage',
    title: '全程导航里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '全程导航里程'
  },
  {
    key: 'heavyVehicleMileage',
    title: '重车里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '重车里程'
  },
  {
    key: 'loadedVehicleNavigationMileage',
    title: '重车导航里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '重车导航里程'
  },
  {
    key: 'settlementMileage',
    title: '结算里程（KM）',
    description: '结算数据(单位：元)',
    exportTitle: '结算里程'
  },
  {
    key: 'heavyVehicleToll',
    title: '重车过桥过路费',
    description: '结算数据(单位：元)',
    exportTitle: '重车过桥过路费'
  },
  {
    key: 'tonnageFreight',
    title: '吨位运费',
    description: '结算数据(单位：元)',
    exportTitle: '吨位运费'
  },
  {
    key: 'rentalFee',
    title: '租赁费(包月)',
    description: '结算数据(单位：元)',
    exportTitle: '租赁费（包月）'
  },
  {
    key: 'lossPenalty',
    title: '罚款',
    description: '结算数据(单位：元)',
    exportTitle: '罚款'
  },
  {
    key: 'total',
    title: '合计(元)',
    description: '',
    exportTitle: '合计运费'
  },
  {
    key: 'transportInfo',
    title: '备注',
    description: '',
    exportTitle: '备注'
  },
  {
    key: 'settleTime',
    title: '结算时间',
    description: '',
    exportTitle: '结算时间（结算单生成时间）'
  },
  {
    key: 'stateDesc',
    title: '当前节点',
    description: '',
    exportTitle: '当前节点'
  },
]
/**结算单导出模板字段 */
/** 生猪 承运商和客户导出模板统一 20231103 */
export const SETTLE_EXPORT_PIG_COMMON = [
  "账期",
  "承运商（车辆实际管理公司名称）",
  "承运商（车辆实际所属公司）",
  "结算单号",
  "发车日期（司机接单后的发车时间）",
  "结算时间（结算单生成时间）",
  "车牌号",
  "司机姓名",
  "起点（运输单中起点地点信息）",
  "装货点（猪场/饲料厂名字）",
  "卸货点（猪场名字）",
  "装货地点（地址）",
  "卸货地点（地址）",
  "成本中心",
  "终点（运输单中终点地点信息）",
  "运费归属",
  "初洗日期",
  "卸货日期",
  "货物信息-类型",
  "货物信息-数量",
  "货物信息-均重（KG，两位小数）",
  "装货数",
  "卸货数",
  "死亡数",
  "缺少数",
  "起始码表",
  "洗消站码表",
  "装货点码表",
  "卸货点码表",
  "终点码表",
  "运费单价",
  "全程里程",
  "全程导航里程",
  "重车里程",
  "重车导航里程",
  "结算里程",
  "洗消费",
  "餐补费",
  "住宿费",
  "维修费",
  "尿素费",
  "垫付过路费",
  "垫付油费",
  "重车过桥过路费",
  "过路费",
  "油费",
  "闲置（隔离）费用",
  "调车费",
  "放空费",
  "空车费",
  "公里数补贴",
  "罚款",
  "租赁费（包月）",
  "其他费用",
  "里程运费",
  "合计运费",
  "备注"
];
/** 客户-饲料 */
export const SETTLE_EXPORT_CUSTOMER_FEED = [
  "承运商（车辆实际管理公司名称）",
  "承运商（车辆实际所属公司）",
  "结算单号",
  "发车日期（司机接单后的发车时间）",
  "结算时间（结算单生成时间）",
  "车牌号",
  "账期",
  "司机姓名",
  "装货点（猪场/饲料厂名字）",
  "卸货点（猪场名字）",
  "装货地点（地址）",
  "卸货地点（地址）",
  "运费归属",
  "货物信息",
  "货物名称/类型(产品代号)",
  "货物重量/数量(吨位)",
  "货物总重",
  "运费单价",
  "全程里程",
  "全程导航里程",
  "重车里程",
  "重车导航里程",
  "结算里程",
  "重车过桥过路费",
  "罚款",
  "租赁费（包月）",
  "吨位运费",
  "合计运费",
  '装货点（猪场/饲料厂名字）',
  '卸货点（猪场名字）',
  '装货日期（司机上传的装货时间）'
];
/** 饲料 承运商和客户导出模板统一 20231205 */
export const SETTLE_EXPORT_CARRIER_FEED = [
  "承运商（车辆实际管理公司名称）",
  "承运商（车辆实际所属公司）",
  "结算单号",
  "发车日期（司机接单后的发车时间）",
  "结算时间（结算单生成时间）",
  "车牌号",
  "账期",
  "司机姓名",
  "起点（运输单中起点地点信息）",
  "装货点（猪场/饲料厂名字）",
  "卸货点（猪场名字）",
  "装货地点（地址）",
  "卸货地点（地址）",
  "成本中心",
  "终点（运输单中终点地点信息）",
  "运费归属",
  "货物信息",
  "货物名称/类型(产品代号)",
  "货物重量/数量(吨位)",
  "货物总重",
  "运费单价",
  "全程里程",
  "全程导航里程",
  "重车里程",
  "重车导航里程",
  "结算里程",
  "垫付过路费",
  "垫付油费",
  "过路费",
  "油费",
  "罚款",
  "租赁费（包月）",
  "吨位运费",
  "合计运费",
  "备注",
  '装货点（猪场/饲料厂名字）',
  '卸货点（猪场名字）',
  '装货日期（司机上传的装货时间）'
];
export const cardStatusColor = {
  正常: '#87d068',
  挂失: '#fbb581',
  注销: '#f50',
};
export const saleCompanyColor = {
  中石化: '#88cf65',
  中石油: '#ff5c24',
  其他: 'default',
};
export const paymentMethodColor = {
  中石化卡支付: '#101010',
  中石油卡支付: '#101010',
  现金支付: '#b7003b',
  积分支付: '#098209',
};
export const transactionTypeColor = {
  充值: '#098209',
  扣减: '#101010',
  消费: '#b7003b'
};