/*
 * @fileTile:节点信息弹窗-----查看原始数据弹窗
 * @Description:
 * @Autor: zsf
 * @Date: 2022-11-17 16:49:00
 * @LastEditTime: 2023-05-16 16:58:10
 */

import React, { useState } from 'react';
import { Tooltip, Modal } from 'antd';
import ProTable from '@ant-design/pro-table';
import moment from 'moment';
import styles from '../expenseStyle.less';

const align = 'center';

interface PigHistoryProp {
  histroyData: any;
  fromType: string;
  historyModalVisible: boolean;
  setHistoryModalVisible: (val: boolean) => void;
}
const PigHistoryModal: React.FC<PigHistoryProp> = (props) => {
  const [loading, setLoading] = useState(false); //表格Loading
  const { histroyData, historyModalVisible, setHistoryModalVisible, fromType } = props;

  const handleCancel = () => {
    setHistoryModalVisible(false);
  };
  // 承运商生猪
  const carrierPigColumns = [
    {
      title: '承运商名称',
      dataIndex: 'carrierName',
      key: 'carrierName',
      width: 200,
      fixed: 'left',
      align: align,
      search: false,
    },

    {
      title: '结算单号',
      dataIndex: 'settleNo',
      key: 'settleNo',
      width: 200,
      fixed: 'left',
      search: false,
      align: align,
      render: (text: string, record: any) => {
        const { rentalFee } = record;
        //包月车是蓝色字体(包车费大于0)
        return <span style={{ color: rentalFee > 0 ? '#1890ff' : '' }}>{text}</span>;
      },
    },
    {
      title: '借贷项发票编码',
      dataIndex: 'debitCreditInvoiceCode',
      key: 'debitCreditInvoiceCode',
      align: align,
      width: 200,
      search: false,
    },
    {
      title: '运输单号',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      align: align,
      width: 200,
      search: false,
      render: (text: string, record: any) => {
        const { createTime } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>
                  订单时间：{createTime ? moment(createTime).format('YYYY-MM-DD HH:mm:ss') : ''}
                </div>
                <div>司机：</div>
                <div>装猪场：</div>
                <div>到达地：</div>
              </div>
            }
          >
            <span>{text}</span>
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
      search: false,
    },
    {
      title: '运费归属',
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '货物数据',
      align: align,
      search: false,
      children: [
        {
          title: '货物类型 (头数/均重KG)',
          dataIndex: 'goodsInfoJson',
          key: 'goodsInfoJson',
          width: 200,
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
      title: '结算里程（KM）',
      dataIndex: 'settlementMileage',
      key: 'settlementMileage',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '结算数据',
      align: align,
      search: false,

      children: [
        {
          title: '洗车费',
          dataIndex: 'carWashingFee',
          key: 'carWashingFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '餐补费',
          dataIndex: 'cateringFee',
          key: 'cateringFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '住宿费',
          dataIndex: 'hotelExpense',
          key: 'hotelExpense',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '尿素费',
          dataIndex: 'ureaFee',
          key: 'ureaFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '扣款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '公里数补贴',
          dataIndex: 'subsidyFee',
          key: 'subsidyFee',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '包车费',
          dataIndex: 'rentalFee',
          key: 'rentalFee',
          width: 100,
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
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 200,
      align: align,
      valueType: 'dateTimeRange',
      search: false,

      render: (text: string, record: any) => {
        return (
          <span>
            {record.settleTime ? moment(record.settleTime).format('YYYY-MM-DD HH:mm:ss') : ''}
          </span>
        );
      },
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 100,
      align: align,
      search: false,
      renderText: (text: any, record: any) => {
        if (['regionFeedCarrier', 'regionPigCarrier'].includes(fromType)) {
          return (
            <span>
              {[3, 4].includes(record.stateCode)
                ? '物流内勤已核对'
                : [5, 6].includes(record.stateCode)
                ? '大区财务已复核'
                : text}
            </span>
          );
        }
        return <span>{text}</span>;
      },
    },
  ];
  // 承运商饲料
  const carrierFeedColumns = [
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
          freightAttributionName,
          plateNumber,
          driverName,
          unloadingPoint,
          endPoint,
          manageCompanyDesc,
        } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>运输单时间：{transportOrderTime}</div>
                <div>承运商-所属公司：{freightAttributionName}</div>
                <div>承运商-管理公司：{manageCompanyDesc}</div>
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
              onMouseLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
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
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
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
          width: 200,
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
    },
    {
      title: '运费单价',
      dataIndex: 'freightUnitPrice',
      key: 'freightUnitPrice',
      width: 200,
      align: align,
      search: false,
    },
    {
      title: '里程数据',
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
          title: '导航里程',
          dataIndex: 'navigationMileage',
          key: 'navigationMileage',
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
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '过路费',
          dataIndex: 'tollFee',
          key: 'tollFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '油费',
          dataIndex: 'fuelFee',
          key: 'fuelFee',
          width: 100,
          align: align,
          search: false,
        },

        {
          title: '罚款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '吨位运费',
          dataIndex: 'tonnageFreight',
          key: 'tonnageFreight',
          width: 100,
          align: align,
          search: false,
        },
      ],
    },
    {
      title: '合计',
      dataIndex: 'total	',
      key: 'total	',
      width: 100,
      align: align,
      search: false,
    },
    {
      title: '结算时间',
      dataIndex: 'settleTime',
      key: 'settleTime',
      width: 150,
      ellipsis: true,

      align: align,
      search: false,
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 150,
      ellipsis: true,
      align: align,
      search: false,
      renderText: (text: any, record: any) => {
        if (['regionFeedCarrier', 'regionPigCarrier'].includes(fromType)) {
          return (
            <span>
              {[3, 4].includes(record.stateCode)
                ? '物流内勤已核对'
                : [5, 6].includes(record.stateCode)
                ? '大区财务已复核'
                : text}
            </span>
          );
        }
        return <span>{text}</span>;
      },
    },
  ];
  const customerPigColumns = [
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
          freightAttributionName,
          plateNumber,
          driverName,
          unloadingPoint,
          endPoint,
          manageCompanyDesc,
        } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>运输单时间：{transportOrderTime}</div>
                <div>承运商-所属公司：{freightAttributionName}</div>
                <div>承运商-管理公司：{manageCompanyDesc}</div>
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
            <span>{text}</span>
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
      dataIndex: 'freightAttributionName',
      key: 'freightAttributionName',
      width: 150,
      ellipsis: true,
      align: align,
      search: false,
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
          title: '导航里程',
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
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '餐补费',
          dataIndex: 'cateringFee',
          key: 'cateringFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '住宿费',
          dataIndex: 'hotelExpense',
          key: 'hotelExpense',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '尿素费',
          dataIndex: 'ureaFee',
          key: 'ureaFee',
          width: 100,
          align: align,
          search: false,
        },

        {
          title: '垫付过路费',
          dataIndex: 'tollInAdvance',
          key: 'tollInAdvance',
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '垫付油费',
          dataIndex: 'fuelInAdvance',
          key: 'fuelInAdvance',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '重车过桥过路费',
          dataIndex: 'heavyVehicleToll',
          key: 'heavyVehicleToll',
          width: 100,
          align: align,
          search: false,
          render: (text: any) => {
            return <span>{text || 0}</span>;
          },
        },
        {
          title: '闲置(隔离)费用',
          dataIndex: 'idleExpenses',
          key: 'idleExpenses',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '其他费用',
          dataIndex: 'otherExpenses',
          key: 'otherExpenses',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '调车费',
          dataIndex: 'shuntingFee',
          key: 'shuntingFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '放空费',
          dataIndex: 'ventingFee',
          key: 'ventingFee',
          width: 100,
          align: align,
          search: false,
        },
        {
          title: '空车费',
          dataIndex: 'emptyFee',
          key: 'emptyFee',
          width: 100,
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
          width: 150,
          align: align,
          search: false,
        },
        {
          title: '罚款',
          dataIndex: 'lossPenalty',
          key: 'lossPenalty',
          width: 100,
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
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 150,
      ellipsis: true,
      align: align,
      search: false,
      renderText: (text: any, record: any) => {
        if (['regionFeedCarrier', 'regionPigCarrier'].includes(fromType)) {
          return (
            <span>
              {[3, 4].includes(record.stateCode)
                ? '物流内勤已核对'
                : [5, 6].includes(record.stateCode)
                ? '大区财务已复核'
                : text}
            </span>
          );
        }
        return <span>{text}</span>;
      },
    },
  ];
  const customerFeedColumns = [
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
          freightAttributionName,
          plateNumber,
          driverName,
          unloadingPoint,
          endPoint,
          manageCompanyDesc,
        } = record;
        return (
          <Tooltip
            placement="top"
            title={
              <div>
                <div>运输单时间：{transportOrderTime}</div>
                <div>承运商-所属公司：{freightAttributionName}</div>
                <div>承运商-管理公司：{manageCompanyDesc}</div>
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
              onMouseLeave={(e) => {
                e.preventDefault();
                e.stopPropagation();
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
      search: false,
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
      width: 150,
      ellipsis: true,
      align: align,
      search: false,
    },
    {
      title: '运费单价(元)',
      dataIndex: 'freightUnitPrice',
      key: 'freightUnitPrice',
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
          title: '导航里程',
          dataIndex: 'navigationMileage',
          key: 'navigationMileage',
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
          width: 100,
          align: align,
          search: false,
          render: (text: any) => {
            return <span>{text || 0}</span>;
          },
        },
        {
          title: '吨位运费',
          dataIndex: 'tonnageFreight',
          key: 'tonnageFreight',
          width: 100,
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
          width: 100,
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
    },
    {
      title: '当前节点',
      dataIndex: 'stateDesc',
      key: 'stateDesc',
      width: 150,
      ellipsis: true,
      align: align,
      search: false,
      renderText: (text: any, record: any) => {
        if (['regionFeedCarrier', 'regionPigCarrier'].includes(fromType)) {
          return (
            <span>
              {record.stateCode == 4
                ? '物流内勤已核对'
                : record.stateCode == 5
                ? '大区财务已复核'
                : text}
            </span>
          );
        }
        return <span>{text}</span>;
      },
    },
  ];
  // 根据页面来源选择表头
  const showColumns = {
    pigCarrier: carrierPigColumns,
    regionPigCarrier: carrierPigColumns,
    feedCarrier: carrierFeedColumns,
    regionFeedCarrier: carrierFeedColumns,
    pigCustomer: customerPigColumns,
    feedCustomer: customerFeedColumns,
  };
  return (
    <Modal
      width={1200}
      title="历史数据"
      visible={historyModalVisible}
      onCancel={handleCancel}
      footer={null}
    >
      <ProTable
        className={styles.proTable}
        columns={showColumns[fromType]}
        loading={loading}
        search={false}
        postData={(item) => {
          setLoading(false);
          return item;
        }}
        options={false}
        bordered
        tableAlertRender={false}
        scroll={{ x: 1200 }}
        rowKey="id"
        dataSource={histroyData}
        pagination={false}
      />
    </Modal>
  );
};
export default PigHistoryModal;
