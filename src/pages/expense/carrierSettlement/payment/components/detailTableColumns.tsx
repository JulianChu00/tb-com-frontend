import { Tooltip } from 'antd';
import { DEFAULT_FORMAT } from '../../../util';
import { openNewRoute } from '@/utils/utils';
import moment from 'moment';
import styles1 from '@/pages/commonStyle.less';

const align = 'center';
// 点击运输单号 跳转运输单详情页
const goToTransportOrderDetail = (orderNo: string) => {
  openNewRoute(`/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${orderNo}`);
};
// 承运商生猪表头
export const carrierPigColumns = [
  {
    title: '成本中心',
    dataIndex: 'costCenter',
    key: 'costCenter',
    width: 200,
    align: align,
    ellipsis: true,
  },
  {
    title: '承运商名称',
    dataIndex: 'carrierName',
    key: 'carrierName',
    width: 150,
    align: align,
    ellipsis: true,
    search: false,
  },

  {
    title: '结算单号',
    dataIndex: 'settleNo',
    key: 'settleNo',
    width: 150,
    align: align,
    search: false,
    render: (text: string, record: any) => {
      const { carChildPropertyCode, calcStatus } = record;
      if (calcStatus !== '正常') {
        // (calcStatus：'正常', '异常:原因')
        return (
          <Tooltip placement="top" title={calcStatus}>
            <span style={{ color: 'red' }}>{text}</span>
          </Tooltip>
        );
      }
      //包月车是蓝色字体
      return (
        <span
          style={{
            color: carChildPropertyCode === 2 ? '#1890ff' : '',
          }}
        >
          {text}
        </span>
      );
    },
  },
  {
    title: '借贷项发票编码',
    dataIndex: 'debitCreditInvoiceCode',
    key: 'debitCreditInvoiceCode',
    align: align,
    width: 150,
    ellipsis: true,
    search: false,
  },
  {
    title: '运输单号',
    dataIndex: 'transportOrderNo',
    key: 'transportOrderNo',
    align: align,
    width: 150,
    search: false,
    render: (text: string, record: any) => {
      const {
        transportOrderTime,
        startPoint,
        loadingPoint,
        plateNumber,
        driverName,
        unloadingPoint,
        endPoint,
        carCarrierName, // 车辆的承运商名称
        carManageCompanyDesc, // 车辆管理公司名称
      } = record;
      return (
        <Tooltip
          placement="top"
          title={
            <div>
              <div>运输单时间：{transportOrderTime}</div>
              <div>承运商-所属公司：{carCarrierName}</div>
              <div>承运商-管理公司：{carManageCompanyDesc}</div>
              <div>
                司机：{driverName} 车牌：{plateNumber}
              </div>
              <div>起点：{startPoint}</div>
              <div>装货点：{loadingPoint}</div>
              <div>卸货点：{unloadingPoint}</div>
              <div>终点：{endPoint}</div>
            </div>
          }
        >
          <span
            className={styles1.operateText}
            onClick={() => {
              goToTransportOrderDetail(text);
            }}
          >
            {text}
          </span>
        </Tooltip>
      );
    },
  },
  {
    title: '车牌号',
    dataIndex: 'plateNumber',
    key: 'plateNumber',
    width: 100,
    align: align,
    ellipsis: true,
    fixed: 'left',
    search: false,
  },
  {
    title: '承运商-所属公司',
    dataIndex: 'carrierName',
    key: 'carrierName',
    width: 150,
    align: align,
    ellipsis: true,
    search: false,
  },
  {
    title: '承运商-管理公司',
    dataIndex: 'manageCompanyDesc',
    key: 'manageCompanyDesc',
    width: 150,
    align: align,
    ellipsis: true,
    search: false,
  },
  {
    title: '运费归属',
    dataIndex: 'freightAttributionId',
    key: 'freightAttributionId',
    width: 150,
    ellipsis: true,
    align: align,
    search: false,
    render: (text: number | string, record: any) => {
      return <span>{record.freightAttributionName}</span>;
    },
  },
  {
    title: '货物数据',
    align: align,
    search: false,
    ellipsis: true,
    width: 220,
    children: [
      {
        title: '货物类型 (头数/均重KG)',
        dataIndex: 'goodsInfoJson',
        key: 'goodsInfoJson',
        width: 220,
        align: align,
        search: false,
        render: (text: string, record: any) => {
          // 考虑多个货物情况 （换行展示）
          const { deathQuantity, deathRemark, lackQuantity, goodsInfoJson } = record;
          const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];
          return (
            <>
              {goodsList.map((item: any, index: number) => {
                return (
                  <Tooltip
                    placement="top"
                    key={index}
                    title={
                      <div>
                        <span>死亡数：【{deathQuantity}头】</span>
                        <span>缺少数：【{lackQuantity}头】</span>
                        <div>备注说明:{deathRemark}</div>
                      </div>
                    }
                  >
                    <span>
                      {item.goodsName}({parseInt(item.goodsQuantity)}/
                      {item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                    </span>
                  </Tooltip>
                );
              })}
            </>
          );
        },
      },
    ],
  },
  {
    title: '全程里程（KM）',
    dataIndex: 'totalMileage',
    key: 'totalMileage',
    width: 120,
    align: align,
    search: false,
  },
  {
    title: '全程导航里程（KM）',
    dataIndex: 'navigationMileage',
    key: 'navigationMileage',
    width: 120,
    align: align,
    search: false,
  },
  {
    title: '重车里程（KM）',
    dataIndex: 'heavyVehicleMileage',
    key: 'heavyVehicleMileage',
    width: 120,
    align: align,
    search: false,
    render: (text: number, record: any) => {
      return <span>{text}</span>;
    },
  },
  {
    title: '重车导航里程（KM）',
    dataIndex: 'loadedVehicleNavigationMileage',
    key: 'loadedVehicleNavigationMileage',
    width: 120,
    align: align,
    search: false,
  },
  {
    title: '结算里程（KM）',
    dataIndex: 'settlementMileage',
    key: 'settlementMileage',
    width: 120,
    align: align,
    search: false,
  },
  {
    title: '结算数据(单位：元)',
    align: align,
    search: false,
    children: [
      {
        title: '洗消费',
        dataIndex: 'carWashingFee',
        key: 'carWashingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '餐补费',
        dataIndex: 'cateringFee',
        key: 'cateringFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '住宿费',
        dataIndex: 'hotelExpense',
        key: 'hotelExpense',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '尿素费',
        dataIndex: 'ureaFee',
        key: 'ureaFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '其他费用',
        dataIndex: 'otherExpenses',
        key: 'otherExpenses',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '垫付过路费',
        dataIndex: 'tollInAdvance',
        key: 'tollInAdvance',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '垫付油费',
        dataIndex: 'fuelInAdvance',
        key: 'fuelInAdvance',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '重车过桥过路费',
        dataIndex: 'heavyVehicleToll',
        key: 'heavyVehicleToll',
        width: 80,
        align: align,
        search: false,
        render: (text: any) => {
          return <span>{text || 0}</span>;
        },
      },
      {
        title: '调车费',
        dataIndex: 'shuntingFee',
        key: 'shuntingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '放空费',
        dataIndex: 'ventingFee',
        key: 'ventingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '空车费',
        dataIndex: 'emptyFee',
        key: 'emptyFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '租赁费/保底费补贴(包月)',
        dataIndex: 'rentalFee',
        key: 'rentalFee',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '公里数补贴',
        dataIndex: 'subsidyFee',
        key: 'subsidyFee',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '罚款',
        dataIndex: 'lossPenalty',
        key: 'lossPenalty',
        width: 80,
        align: align,
        search: false,
      },
    ],
  },
  {
    title: '合计(元)',
    dataIndex: 'total',
    key: 'total',
    width: 100,
    align: align,
    search: false,
    render: (text: number, record: any) => {
      const { calcProcess } = record;
      return (
        <Tooltip placement="top" title={calcProcess}>
          <span>{text}</span>
        </Tooltip>
      );
    },
  },

  {
    title: '结算时间',
    dataIndex: 'settleTime',
    key: 'settleTime',
    width: 150,
    ellipsis: true,
    align: align,
    search: false,
    // 默认当月1号到今天
    render: (text: string, record: any) => {
      return (
        <span>{record.createTime ? moment(record.createTime).format(DEFAULT_FORMAT) : ''}</span>
      );
    },
  },
  {
    title: '当前节点',
    dataIndex: 'stateDesc',
    key: 'stateDesc',
    width: 150,
    ellipsis: true,
    align: align,
    search: false,
  },
];
// 承运商饲料表头
export const carrierFeedColumns = [
  {
    title: '成本中心',
    dataIndex: 'costCenter',
    key: 'costCenter',
    width: 200,
    align: align,
    ellipsis: true,
  },
  {
    title: '车牌号',
    dataIndex: 'plateNumber',
    key: 'plateNumber',
    width: 100,
    ellipsis: true,
    align: align,
    fixed: 'left',
    search: false,
  },
  {
    title: '承运商名称',
    dataIndex: 'carrierName',
    key: 'carrierName',
    width: 150,
    ellipsis: true,
    hideInTable: true, //不出现在表格列中
    align: align,
    search: false,
  },

  {
    title: '结算单号',
    dataIndex: 'settleNo',
    key: 'settleNo',
    width: 150,
    search: false,
    align: align,
    render: (text: string, record: any) => {
      const { carChildPropertyCode, calcStatus } = record;
      if (calcStatus !== '正常') {
        // (calcStatus：'正常', '异常:原因')
        return (
          <Tooltip placement="top" title={calcStatus}>
            <span style={{ color: 'red' }}>{text}</span>
          </Tooltip>
        );
      }
      //包月车是蓝色字体(包车费大于0)
      return <span style={{ color: carChildPropertyCode === 2 ? '#1890ff' : '' }}>{text}</span>;
    },
  },
  {
    title: '借贷项发票编码',
    dataIndex: 'debitCreditInvoiceCode',
    key: 'debitCreditInvoiceCode',
    align: align,
    width: 150,
    search: false,
    ellipsis: true,
  },

  {
    title: '运输单号',
    dataIndex: 'transportOrderNo',
    key: 'transportOrderNo',
    align: align,
    width: 150,
    search: false,
    render: (text: string, record: any) => {
      const {
        transportOrderTime,
        startPoint,
        loadingPoint,
        plateNumber,
        driverName,
        unloadingPoint,
        endPoint,
        carCarrierName, // 车辆的承运商名称
        carManageCompanyDesc, // 车辆管理公司名称
      } = record;
      return (
        <Tooltip
          placement="top"
          title={
            <div>
              <div>运输单时间：{transportOrderTime}</div>
              <div>承运商-所属公司：{carCarrierName}</div>
              <div>承运商-管理公司：{carManageCompanyDesc}</div>
              <div>
                司机：{driverName} 车牌：{plateNumber}
              </div>
              <div>起点：{startPoint}</div>
              <div>装货点：{loadingPoint}</div>
              <div>卸货点：{unloadingPoint}</div>
              <div>终点：{endPoint}</div>
            </div>
          }
        >
          <span
            className={styles1.operateText}
            onClick={() => {
              goToTransportOrderDetail(text);
            }}
          >
            {text}
          </span>
        </Tooltip>
      );
    },
  },
  {
    title: '承运商-所属公司',
    dataIndex: 'carrierName',
    key: 'carrierName',
    width: 150,
    align: align,
    ellipsis: true,
    search: false,
  },
  {
    title: '承运商-管理公司',
    dataIndex: 'manageCompanyDesc',
    key: 'manageCompanyDesc',
    width: 150,
    align: align,
    ellipsis: true,
    search: false,
  },
  {
    title: '货物信息',
    align: align,
    search: false,
    children: [
      {
        title: '货物类型(均重KG)',
        dataIndex: 'goodsInfoJson',
        key: 'goodsInfoJson',
        width: 180,
        align: align,
        search: false,
        render: (text: string, record: any) => {
          // 考虑多个货物情况 （换行展示）
          const { deathQuantity, deathRemark, lackQuantity, goodsInfoJson } = record;
          const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];

          return (
            <>
              {goodsList.map((item: any, index: number) => {
                return (
                  <Tooltip
                    placement="top"
                    key={index}
                    title={
                      <div>
                        <span>死亡数：【{deathQuantity}头】</span>
                        <span>缺少数：【{lackQuantity}头】</span>
                        <div>备注说明:{deathRemark}</div>
                      </div>
                    }
                  >
                    <div>
                      {item.goodsName}({item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                    </div>
                  </Tooltip>
                );
              })}
            </>
          );
        },
      },
    ],
  },
  {
    title: '运费归属',
    dataIndex: 'freightAttributionName',
    key: 'freightAttributionName',
    width: 200,
    align: align,
    search: false,
    render: (text: string, record: any) => {
      return <span>{record.freightAttributionName}</span>;
    },
  },
  {
    title: '运费单价',
    dataIndex: 'feePrice',
    key: 'feePrice',
    width: 100,
    align: align,
    search: false,
  },
  {
    title: '里程数据',
    align: align,
    search: false,
    children: [
      {
        title: '全程里程(KM)',
        dataIndex: 'totalMileage',
        key: 'totalMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '全程导航里程(KM)',
        dataIndex: 'navigationMileage',
        key: 'navigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车里程(KM)',
        dataIndex: 'heavyVehicleMileage',
        key: 'heavyVehicleMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车导航里程(KM)',
        dataIndex: 'loadedVehicleNavigationMileage',
        key: 'loadedVehicleNavigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '结算里程',
        dataIndex: 'settlementMileage',
        key: 'settlementMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '垫付过路费',
        dataIndex: 'tollInAdvance',
        key: 'tollInAdvance',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '垫付油费',
        dataIndex: 'fuelInAdvance',
        key: 'fuelInAdvance',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '重车过桥过路费',
        dataIndex: 'heavyVehicleToll',
        key: 'heavyVehicleToll',
        width: 80,
        align: align,
        search: false,
        render: (text: any) => {
          return <span>{text || 0}</span>;
        },
      },
      {
        title: '过路费',
        dataIndex: 'tollFee',
        key: 'tollFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '油费',
        dataIndex: 'fuelFee',
        key: 'fuelFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '罚款',
        dataIndex: 'lossPenalty',
        key: 'lossPenalty',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '吨位运费',
        dataIndex: 'tonnageFreight',
        key: 'tonnageFreight',
        width: 80,
        align: align,
        search: false,
      },
    ],
  },
  {
    title: '合计',
    dataIndex: 'total',
    key: 'total',
    width: 100,
    align: align,
    search: false,
    render: (text: number, record: any) => {
      const { calcProcess } = record;
      return (
        <Tooltip placement="top" title={calcProcess}>
          <span>{text}</span>
        </Tooltip>
      );
    },
  },
  {
    title: '结算时间',
    dataIndex: 'settleTime',
    key: 'settleTime',
    width: 150,
    ellipsis: true,
    search: false,
    align: align,
    render: (text: string, record: any) => {
      return (
        <span>{record.createTime ? moment(record.createTime).format(DEFAULT_FORMAT) : ''}</span>
      );
    },
  },
  {
    title: '当前节点',
    dataIndex: 'stateDesc',
    key: 'stateDesc',
    width: 150,
    ellipsis: true,
    align: align,
    search: false,
  },
];

// 客户-生猪表头
export const customerPigColumns = [
  {
    title: '成本中心',
    dataIndex: 'costCenter',
    key: 'costCenter',
    width: 200,
    align: align,
    ellipsis: true,
  },
  {
    title: '结算单号',
    dataIndex: 'settleNo',
    key: 'settleNo',
    width: 150,
    align: align,
    render: (text: string, record: any) => {
      const { carChildPropertyCode, calcStatus } = record;
      if (calcStatus !== '正常') {
        // (calcStatus：'正常', '异常:原因')
        return (
          <Tooltip placement="top" title={calcStatus}>
            <span style={{ color: 'red' }}>{text}</span>
          </Tooltip>
        );
      }
      //包月车是蓝色字体
      return (
        <span
          style={{
            color: carChildPropertyCode === 2 ? '#1890ff' : '',
          }}
        >
          {text}
        </span>
      );
    },
  },
  {
    title: '借贷项发票编码',
    dataIndex: 'debitCreditInvoiceCode',
    key: 'debitCreditInvoiceCode',
    align: align,
    width: 150,
    search: false,
    ellipsis: true,
  },
  {
    title: '运输单号',
    dataIndex: 'transportOrderNo',
    key: 'transportOrderNo',
    align: align,
    width: 150,
    search: false,
    render: (text: string, record: any) => {
      const {
        transportOrderTime,
        startPoint,
        loadingPoint,
        plateNumber,
        driverName,
        unloadingPoint,
        endPoint,
        carCarrierName, // 车辆的承运商名称
        carManageCompanyDesc, // 车辆管理公司名称
      } = record;
      return (
        <Tooltip
          placement="top"
          title={
            <div>
              <div>运输单时间：{transportOrderTime}</div>
              <div>承运商-所属公司：{carCarrierName}</div>
              <div>承运商-管理公司：{carManageCompanyDesc}</div>
              <div>
                司机：{driverName} 车牌：{plateNumber}
              </div>
              <div>起点：{startPoint}</div>
              <div>装货点：{loadingPoint}</div>
              <div>卸货点：{unloadingPoint}</div>
              <div>终点：{endPoint}</div>
            </div>
          }
        >
          <span
            className={styles1.operateText}
            onClick={() => {
              goToTransportOrderDetail(text);
            }}
          >
            {text}
          </span>
        </Tooltip>
      );
    },
  },
  {
    title: '车牌号',
    dataIndex: 'plateNumber',
    key: 'plateNumber',
    width: 100,
    align: align,
    ellipsis: true,
    fixed: 'left',
    search: false,
  },

  {
    title: '货物数据',
    align: align,
    search: false,
    ellipsis: true,
    children: [
      {
        title: '货物类型 (头数/均重KG)',
        dataIndex: 'goodsInfoJson',
        key: 'goodsInfoJson',
        width: 220,
        align: align,
        search: false,

        render: (text: string, record: any) => {
          // 考虑多个货物情况 （换行展示）
          const { deathQuantity, deathRemark, lackQuantity, goodsInfoJson } = record;
          const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];
          return (
            <>
              {goodsList.map((item: any, index: number) => {
                return (
                  <Tooltip
                    placement="top"
                    key={index}
                    title={
                      <div>
                        <span>死亡数：【{deathQuantity}头】</span>
                        <span>缺少数：【{lackQuantity}头】</span>
                        <div>备注说明:{deathRemark}</div>
                      </div>
                    }
                  >
                    <span>
                      {item.goodsName}({parseInt(item.goodsQuantity)}/
                      {item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                    </span>
                  </Tooltip>
                );
              })}
            </>
          );
        },
      },
    ],
  },
  {
    title: '运费归属',
    dataIndex: 'freightAttributionIdList',
    key: 'freightAttributionIdList',
    width: 150,
    ellipsis: true,
    align: align,
    serch: false,
    render: (text: string, record: any) => {
      return <span>{record.freightAttributionName}</span>;
    },
  },
  {
    title: '里程数据（单位：公里-KM）',
    align: align,
    search: false,
    children: [
      {
        title: '全程里程',
        dataIndex: 'totalMileage',
        key: 'totalMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '全程导航里程',
        dataIndex: 'navigationMileage',
        key: 'navigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车里程',
        dataIndex: 'heavyVehicleMileage',
        key: 'heavyVehicleMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车导航里程',
        dataIndex: 'loadedVehicleNavigationMileage',
        key: 'loadedVehicleNavigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '结算里程',
        dataIndex: 'settlementMileage',
        key: 'settlementMileage',
        width: 100,
        align: align,
        search: false,
      },
    ],
  },
  {
    title: '结算数据(单位：元)',
    align: align,
    search: false,
    children: [
      {
        title: '洗消费',
        dataIndex: 'carWashingFee',
        key: 'carWashingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '餐补费',
        dataIndex: 'cateringFee',
        key: 'cateringFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '住宿费',
        dataIndex: 'hotelExpense',
        key: 'hotelExpense',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '尿素费',
        dataIndex: 'ureaFee',
        key: 'ureaFee',
        width: 80,
        align: align,
        search: false,
      },

      {
        title: '垫付过路费',
        dataIndex: 'tollInAdvance',
        key: 'tollInAdvance',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '垫付油费',
        dataIndex: 'fuelInAdvance',
        key: 'fuelInAdvance',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '重车过桥过路费',
        dataIndex: 'heavyVehicleToll',
        key: 'heavyVehicleToll',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '闲置(隔离)费用',
        dataIndex: 'idleExpenses',
        key: 'idleExpenses',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '其他费用',
        dataIndex: 'otherExpenses',
        key: 'otherExpenses',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '调车费',
        dataIndex: 'shuntingFee',
        key: 'shuntingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '放空费',
        dataIndex: 'ventingFee',
        key: 'ventingFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '空车费',
        dataIndex: 'emptyFee',
        key: 'emptyFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '租赁费(包月)',
        dataIndex: 'rentalFee',
        key: 'rentalFee',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '里程运费',
        dataIndex: 'mileageFee',
        key: 'mileageFee',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '运费单价',
        dataIndex: 'feePrice',
        key: 'feePrice',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '罚款',
        dataIndex: 'lossPenalty',
        key: 'lossPenalty',
        width: 80,
        align: align,
        search: false,
      },
    ],
  },
  {
    title: '合计(元)',
    dataIndex: 'total',
    key: 'total',
    width: 100,
    align: align,
    search: false,
    render: (text: number, record: any) => {
      const { calcProcess } = record;
      return (
        <Tooltip placement="top" title={calcProcess}>
          <span>{text}</span>
        </Tooltip>
      );
    },
  },

  {
    title: '结算时间',
    dataIndex: 'settleTime',
    key: 'settleTime',
    width: 150,
    ellipsis: true,
    align: align,
    valueType: 'dateRange',
    // 默认当月1号到今天
    initialValue: [moment().startOf('month').format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')],
    render: (text: string, record: any) => {
      return (
        <span>{record.createTime ? moment(record.createTime).format(DEFAULT_FORMAT) : ''}</span>
      );
    },
  },
  {
    title: '当前节点',
    dataIndex: 'stateDesc',
    key: 'stateDesc',
    width: 150,
    ellipsis: true,
    align: align,
    search: false,
  },
];

// 客户-饲料表头
export const customerFeedColumns = [
  {
    title: '成本中心',
    dataIndex: 'costCenter',
    key: 'costCenter',
    width: 200,
    align: align,
    ellipsis: true,
  },
  {
    title: '结算单号',
    dataIndex: 'settleNo',
    key: 'settleNo',
    width: 150,
    align: align,
    render: (text: string, record: any) => {
      const { carChildPropertyCode, calcStatus } = record;
      if (calcStatus !== '正常') {
        // (calcStatus：'正常', '异常:原因')
        return (
          <Tooltip placement="top" title={calcStatus}>
            <span style={{ color: 'red' }}>{text}</span>
          </Tooltip>
        );
      }
      //包月车是蓝色字体
      return (
        <span
          style={{
            color: carChildPropertyCode === 2 ? '#1890ff' : '',
          }}
        >
          {text}
        </span>
      );
    },
  },
  {
    title: '借贷项发票编码',
    dataIndex: 'debitCreditInvoiceCode',
    key: 'debitCreditInvoiceCode',
    align: align,
    width: 150,
    ellipsis: true,
  },
  {
    title: '运输单号',
    dataIndex: 'transportOrderNo',
    key: 'transportOrderNo',
    align: align,
    width: 150,
    search: false,
    render: (text: string, record: any) => {
      const {
        transportOrderTime,
        startPoint,
        loadingPoint,
        plateNumber,
        driverName,
        unloadingPoint,
        endPoint,
        carCarrierName, // 车辆的承运商名称
        carManageCompanyDesc, // 车辆管理公司名称
      } = record;
      return (
        <Tooltip
          placement="top"
          title={
            <div>
              <div>运输单时间：{transportOrderTime}</div>
              <div>承运商-所属公司：{carCarrierName}</div>
              <div>承运商-管理公司：{carManageCompanyDesc}</div>
              <div>
                司机：{driverName} 车牌：{plateNumber}
              </div>
              <div>起点：{startPoint}</div>
              <div>装货点：{loadingPoint}</div>
              <div>卸货点：{unloadingPoint}</div>
              <div>终点：{endPoint}</div>
            </div>
          }
        >
          <span
            className={styles1.operateText}
            onClick={() => {
              goToTransportOrderDetail(text);
            }}
          >
            {text}
          </span>
        </Tooltip>
      );
    },
  },
  {
    title: '车牌号',
    dataIndex: 'plateNumber',
    key: 'plateNumber',
    width: 100,
    align: align,
    ellipsis: true,
    fixed: 'left',
  },

  {
    title: '货物信息',
    align: align,
    search: false,
    ellipsis: true,
    children: [
      {
        title: '货物类型(均重KG)',
        dataIndex: 'goodsInfoJson',
        key: 'goodsInfoJson',
        width: 180,
        align: align,
        search: false,
        render: (text: string, record: any) => {
          // 考虑多个货物情况 （换行展示）
          const { deathQuantity, deathRemark, lackQuantity, goodsInfoJson } = record;
          const goodsList = goodsInfoJson ? JSON.parse(goodsInfoJson) : [];

          return (
            <>
              {goodsList.map((item: any, index: number) => {
                return (
                  <Tooltip
                    placement="top"
                    key={index}
                    title={
                      <div>
                        <span>死亡数：【{deathQuantity}头】</span>
                        <span>缺少数：【{lackQuantity}头】</span>
                        <div>备注说明:{deathRemark}</div>
                      </div>
                    }
                  >
                    <div>
                      {item.goodsName}({item.avgWeight ? (+item.avgWeight).toFixed(2) : ''})
                    </div>
                  </Tooltip>
                );
              })}
            </>
          );
        },
      },
    ],
  },
  {
    title: '运费归属',
    dataIndex: 'freightAttributionIdList',
    key: 'freightAttributionIdList',
    width: 150,
    ellipsis: true,
    align: align,

    render: (text: string, record: any) => {
      return <span>{record.freightAttributionName}</span>;
    },
  },
  {
    title: '运费单价(元)',
    dataIndex: 'feePrice',
    key: 'feePrice',
    width: 100,
    align: align,
    ellipsis: true,
    search: false,
  },
  {
    title: '结算数据(单位：元)',
    align: align,
    search: false,
    children: [
      {
        title: '全程里程',
        dataIndex: 'totalMileage',
        key: 'totalMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '全程导航里程',
        dataIndex: 'navigationMileage',
        key: 'navigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车里程',
        dataIndex: 'heavyVehicleMileage',
        key: 'heavyVehicleMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车导航里程',
        dataIndex: 'loadedVehicleNavigationMileage',
        key: 'loadedVehicleNavigationMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '结算里程',
        dataIndex: 'settlementMileage',
        key: 'settlementMileage',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '重车过桥过路费',
        dataIndex: 'heavyVehicleToll',
        key: 'heavyVehicleToll',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '吨位运费',
        dataIndex: 'tonnageFreight',
        key: 'tonnageFreight',
        width: 80,
        align: align,
        search: false,
      },
      {
        title: '租赁费(包月)',
        dataIndex: 'rentalFee',
        key: 'rentalFee',
        width: 100,
        align: align,
        search: false,
      },
      {
        title: '罚款',
        dataIndex: 'lossPenalty',
        key: 'lossPenalty',
        width: 80,
        align: align,
        search: false,
      },
    ],
  },
  {
    title: '合计(元)',
    dataIndex: 'total',
    key: 'total',
    width: 100,
    align: align,
    search: false,
    render: (text: number, record: any) => {
      const { calcProcess } = record;
      return (
        <Tooltip placement="top" title={calcProcess}>
          <span>{text}</span>
        </Tooltip>
      );
    },
  },

  {
    title: '结算时间',
    dataIndex: 'settleTime',
    key: 'settleTime',
    width: 150,
    ellipsis: true,
    align: align,
    // 默认当月1号到今天
    render: (text: string, record: any) => {
      return (
        <span>{record.createTime ? moment(record.createTime).format(DEFAULT_FORMAT) : ''}</span>
      );
    },
  },
  {
    title: '当前节点',
    dataIndex: 'stateDesc',
    key: 'stateDesc',
    width: 150,
    ellipsis: true,
    align: align,
  },
];
