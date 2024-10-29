/*
 * @fileTile:
 * @Description: 饲料大屏首页
 * @Autor: zsf
 * @Date: 2024-05-06 10:15:50
 * @LastEditTime: 2024-10-18 13:41:00
 */
import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import styles from './index.less';
import SumCard from './SumCard';
import GrossFreight from './GrossFreight';
import TrainDistribution from './TrainDistribution';
import HeavyVehicles from './HeavyVehicles';
import TransportationCost from './TransportationCost';
import RoadDamage from './RoadDamage';
import TimeConsuming from './TimeConsuming';
import RegionSum from './RegionSum';
import RoadFatalityRate from '../pig/RoadFatalityRate';
import RateLostHaulage from '../pig/RateLostHaulage';
import RouteRightRate from '../food/RouteRightRate';
import TemperatureAbnormal from '../food/TemperatureAbnormal';
import HaulDistanceSum from '../food/HaulDistanceSum';
import {
  getTotalTrainNum,
  getWayBill,
  getTotalWeight,
  getTotalNum,
  getTimeLinesRate,
  getTotalFreightAmount,
  getRegionTrainNum,
  getAvgMileage,
  getAvgCostPerTon,
  getTransLossRate,
  getAvgTimePerOrder,
  getLoadingRate,
  getAvgCostPerNum,
  getTransDeathRate,
  getFoodRouteRanking,
  getFoodCustomerReceiptRanking,
} from '@/services/Screen';
import { typeList } from '../common';
import moment from 'moment';
import SignTimer from './SignTimer';
import CarrierCheckTimer from './CarrierCheckTimer';
interface DataType {
  cnt: number;
  cntM: number;
  cntY: number;
  id: number;
  radioM: number;
  radioY: number;
}
const DATA_TYPE = {
  cnt: 0,
  cntM: 0,
  cntY: 0,
  id: 0,
  radioM: 0,
  radioY: 0,
};
interface ListType {
  total: number;
  list: Array<any>;
}
const LIST_TYPE = {
  total: 0,
  list: [],
};
interface ListObjType {
  total: Object;
  list: Array<any>;
}
const LIST_ObjTYPE = {
  total: {},
  list: [],
};

export default function Index(props: any) {
  const { activeTab, setSubActiveTab, currentMonth, isOpenDatePanel, refreshFlag, deptNoStr } =
    props;
  // 总车次数据
  const [totalTrainData, setTotalTrainData] = useState<DataType>({ ...DATA_TYPE });
  // 总运单
  const [wayBillData, setWayBillData] = useState<DataType>({ ...DATA_TYPE });
  // 总重量
  const [totalWeightData, setTotalWeightData] = useState<DataType>({ ...DATA_TYPE });
  // 总头数
  const [totalNum, setTotalNum] = useState<DataType>({ ...DATA_TYPE });

  // 及时率getTimeLinesRate
  const [timeLinesRateData, setTimeLinesRateData] = useState<DataType>({ ...DATA_TYPE });
  // 运费总金额
  const [freightAmountList, setFreightAmountList] = useState<ListType>({ ...LIST_TYPE });
  const [freightLoading, setFreightLoading] = useState(true);
  // 车次分布
  const [trainNumList, setTrainNumList] = useState<ListType>({ ...LIST_TYPE });
  const [trainLoading, setTrainLoading] = useState(true);
  // 重车平均运距
  const [avgMileageList, setAvgMileageList] = useState<ListType>({ ...LIST_TYPE });
  const [avgMileageLoading, setAvgMileageLoading] = useState(true);
  // 吨均运输成本
  const [avgCostPerTonList, setAvgCostPerTonList] = useState<ListObjType>({ ...LIST_ObjTYPE });
  const [avgCostPerTonLoading, setAvgCostPerTonLoading] = useState(true);
  // 总途损率
  const [transLossRateList, setTransLossRateList] = useState<ListObjType>({ ...LIST_ObjTYPE });
  const [transLossRateLoading, setTransLossRateLoading] = useState(true);
  // 每单平均耗时
  const [avgTimePerOrderList, setAvgTimePerOrderList] = useState<ListType>({ ...LIST_TYPE });
  const [avgTimePerOrderLoading, setAvgTimePerOrderLoading] = useState(true);
  // 总途亡率
  const [transDeathRateList, setTransDeathRateList] = useState<ListType>({ ...LIST_TYPE });
  const [transDeathRateLoading, setTransDeathRateLoading] = useState(true);
  // 装载率-按大区
  const [loadingRateList, setLoadingRateList] = useState<ListType>({ ...LIST_TYPE });
  // 常跑路线
  const [foodRouteList, setFoodRouteList] = useState([]);
  const [foodRouteLoading, setFoodRouteLoading] = useState(true);
  // 客户签收排名
  const [customerRankingList, setCustomerRankingList] = useState([]);
  const [customerRankingLoading, setCustomerRankingLoading] = useState(true);
  const getParams = () => {
    const params = {
      startMonth: moment(currentMonth).format('YYYY-MM'),
      bizType: typeList.find((item) => item.value === activeTab)?.label,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    return params;
  };
  // 查询头部卡片数据
  const queryCardData = () => {
    const params = getParams();
    getTotalTrainNum(params).then((res: any) => {
      if (res.code === 200) {
        setTotalTrainData(res.data);
      } else {
        setTotalTrainData({ ...DATA_TYPE });
      }
    });
    getWayBill(params).then((res: any) => {
      if (res.code === 200) {
        setWayBillData(res.data);
      } else {
        setWayBillData({ ...DATA_TYPE });
      }
    });
    getTotalWeight(params).then((res: any) => {
      if (res.code === 200) {
        const { weight, weightM, weightY, radioM, radioY, id } = res.data;
        setTotalWeightData({
          cnt: weight,
          cntM: weightM,
          cntY: weightY,
          radioM,
          radioY,
          id,
        });
      } else {
        setTotalWeightData({ ...DATA_TYPE });
      }
    });

    if (activeTab === 'pig') {
      // 总头数
      getTotalNum(params).then((res: any) => {
        if (res.code === 200) {
          const { id, radioM, radioY, weight, weightM, weightY } = res.data;
          setTotalNum({
            cnt: weight,
            cntM: weightM,
            cntY: weightY,
            radioM,
            radioY,
            id,
          });
        } else {
          setTotalNum({ ...DATA_TYPE });
        }
      });
      // 装载率
      getLoadingRate(params).then((res: any) => {
        if (res.code === 200) {
          const { id, radio, radioM, radioY } = res.data.total;
          setTimeLinesRateData({
            cnt: radio,
            cntM: 0,
            cntY: 0,
            radioM,
            radioY,
            id,
          });
          const list = _.get(res, 'data.list', []);
          const new_data = list.map((item) => {
            return {
              ...item,
              value: item.radio ? Number(item.radio.toFixed(2)) : 0,
              name: item.dept_name,
            };
          });
          setLoadingRateList({
            list: new_data,
            total: res.data.total,
          });
        } else {
          setLoadingRateList({ ...LIST_TYPE });
        }
      });
    } else if (activeTab === 'feed') {
      // 及时率
      getTimeLinesRate(params).then((res: any) => {
        if (res.code === 200) {
          setTimeLinesRateData(res.data);
        } else {
          setTimeLinesRateData({ ...DATA_TYPE });
        }
      });
    } else {
      // 食品暂无及时率
      setTimeLinesRateData({ ...DATA_TYPE });
    }
  };

  // 常跑路线
  const queryFoodRouteRanking = () => {
    const params = getParams();
    setFoodRouteLoading(true);
    getFoodRouteRanking(params).then((res: any) => {
      if (res.code === 200) {
        setFoodRouteList(res.data);
        setFoodRouteLoading(false);
      } else {
        setFoodRouteList([]);
        setFoodRouteLoading(false);
      }
    });
  };
  // 客户签收排名
  const queryFoodCustomerReceiptRanking = () => {
    const params = getParams();
    setCustomerRankingLoading(true);
    getFoodCustomerReceiptRanking(params).then((res: any) => {
      if (res.code === 200) {
        setCustomerRankingList(res.data);
        setCustomerRankingLoading(false);
      } else {
        setCustomerRankingList([]);
        setCustomerRankingLoading(false);
      }
    });
  };

  // 运费总金额
  const queryTotalFreightAmount = () => {
    // 食品
    if (activeTab === 'food') {
      setFreightAmountList({
        total: 0,
        list: [],
      });
      return;
    }
    const params = getParams();
    setFreightLoading(true);

    getTotalFreightAmount(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            value: item.amount ? Number(item.amount.toFixed(2)) : 0,

            name: item.dept_name,
          };
        });
        setFreightAmountList({
          total: res.data.total,
          list: new_data,
        });
        setFreightLoading(false);
      } else {
        setFreightAmountList({ ...LIST_TYPE });
        setFreightLoading(false);
      }
    });
  };
  // 车次分布
  const queryRegionTrainNum = () => {
    const params = getParams();
    setTrainLoading(true);
    getRegionTrainNum(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            value: item.cnt ? Number(item.cnt.toFixed(2)) : 0,
            name: item.dept_name,
          };
        });
        setTrainNumList({
          total: res.data.total,
          list: new_data,
        });
        setTrainLoading(false);
      } else {
        setTrainNumList({ ...LIST_TYPE });
        setTrainLoading(false);
      }
    });
  };
  // 重车平均运距
  const queryAvgMileage = () => {
    const params = getParams();
    setAvgMileageLoading(true);
    getAvgMileage(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            value: item.mileage ? Number(item.mileage.toFixed(2)) : 0,
            name: item.dept_name,
          };
        });
        setAvgMileageList({
          total: res.data.total,
          list: new_data,
        });
        setAvgMileageLoading(false);
      } else {
        setAvgMileageList({ ...LIST_TYPE });
        setAvgMileageLoading(false);
      }
    });
  };
  // 吨均运输成本（头均运输成本）
  const queryAvgCostPerTon = () => {
    // 食品
    if (activeTab === 'food') {
      setAvgCostPerTonList({
        total: {},
        list: [],
      });
      return;
    }
    const params = getParams();
    const { bizType, ...rest } = params;
    const formUrlMap = {
      feed: getAvgCostPerTon,
      pig: getAvgCostPerNum,
    };
    setAvgCostPerTonLoading(true);
    formUrlMap[activeTab](rest).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            ...item,
            value: item.unitprice ? Number(item.unitprice.toFixed(2)) : 0,
            name: item.dept_name,
          };
        });
        setAvgCostPerTonList({
          total: res.data.total,
          list: new_data,
        });
        setAvgCostPerTonLoading(false);
      } else {
        setAvgCostPerTonList({ ...LIST_ObjTYPE });
        setAvgCostPerTonLoading(false);
      }
    });
  };
  // 总途损率
  const queryTransLossRate = () => {
    const params = getParams();
    setTransLossRateLoading(true);
    getTransLossRate(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            ...item,
            value: item.radio,
            name: item.dept_name,
          };
        });
        setTransLossRateList({
          total: res.data.total,
          list: new_data,
        });
        setTransLossRateLoading(false);
      } else {
        setTransLossRateList({ ...LIST_TYPE });
        setTransLossRateLoading(false);
      }
    });
  };
  // 每单平均耗时
  const queryAvgTimePerOrder = () => {
    const params = getParams();
    setAvgTimePerOrderLoading(true);
    getAvgTimePerOrder(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            ...item,
            value: item.avg ? Number(item.avg.toFixed(2)) : 0,
            name: item.dept_name,
          };
        });
        setAvgTimePerOrderList({
          total: res.data.total,
          list: new_data,
        });
        setAvgTimePerOrderLoading(false);
      } else {
        setAvgTimePerOrderList({ ...LIST_TYPE });
        setAvgTimePerOrderLoading(false);
      }
    });
  };
  // 途亡率
  const queryTransDeathRate = () => {
    // 食品
    if (activeTab === 'food') {
      setTransDeathRateList({
        total: 0,
        list: [],
      });
      return;
    }
    const params = getParams();
    setTransDeathRateLoading(true);
    getTransDeathRate(params).then((res: any) => {
      if (res.code === 200) {
        const list = _.get(res, 'data.list', []);
        const new_data = list.map((item) => {
          return {
            ...item,
            value: item.total,
            name: item.dept_name,
            death: item.cnt,
          };
        });
        setTransDeathRateList({
          total: res.data.total,
          list: new_data,
        });
        setTransDeathRateLoading(false);
      } else {
        setTransDeathRateList({ ...LIST_TYPE });
        setTransDeathRateLoading(false);
      }
    });
  };
  const queryData = () => {
    queryCardData();
    // 饲料-每单平均用时
    if (activeTab === 'feed') {
      queryAvgTimePerOrder();
      queryTransLossRate();
      queryRegionTrainNum();
      queryAvgMileage();
      queryTotalFreightAmount();
      queryAvgCostPerTon();
    } else if (activeTab === 'pig') {
      // 猪只-途亡率
      queryTransDeathRate();
      queryTransLossRate();
      queryRegionTrainNum();
      queryAvgMileage();
      queryTotalFreightAmount();
      queryAvgCostPerTon();
    } else if (activeTab === 'food') {
      // 食品-常跑路线
      queryFoodRouteRanking();
      queryFoodCustomerReceiptRanking();
    }
  };
  useEffect(() => {
    if (!isOpenDatePanel && activeTab) {
      queryData();
    }
  }, [isOpenDatePanel, activeTab, deptNoStr]);

  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData();
    }
  }, [refreshFlag]);

  // 最后一个组件
  const lastComponent = {
    feed: (
      <TimeConsuming avgTimePerOrderList={avgTimePerOrderList} loading={avgTimePerOrderLoading} />
    ),
    pig: (
      <RoadFatalityRate
        transDeathRateList={activeTab === 'food' ? { total: 0, list: [] } : transDeathRateList}
        loading={transDeathRateLoading}
      />
    ),
    food: (
      <HaulDistanceSum customerRankingList={customerRankingList} loading={customerRankingLoading} />
    ),
  };
  const getListByName = (objData: any, name: string, label?: string) => {
    const new_list =
      Array.isArray(objData.list) && objData.list.length
        ? objData.list.map((item) => {
            return {
              ...item,
              cardName: name,
              value: ['途损重量(吨)', '途损率', '途亡率', '运输成本'].includes(name)
                ? item[label]
                : item.value,
            };
          })
        : [];
    const totalObj = {
      cardName: name,
      name: '全部',
      value: [
        '吨均运输成本(元)',
        '运输成本',
        '途损重量(吨)',
        '途损率',
        '途亡率',
        '头均运输成本(元)',
        '装载率',
      ].includes(name)
        ? objData.total[label]
        : objData.total,
    };
    return [...new_list, totalObj];
  };
  const getRegionSumData = () => {
    const toListNameMap = {
      feed: '吨均运输成本(元)',
      pig: '头均运输成本(元)',
    };
    const new_freightAmountList = getListByName(freightAmountList, '运费总金额(元)');
    const new_trainNumList = getListByName(trainNumList, '车次统计');
    const new_avgMileageList = getListByName(avgMileageList, '重车平均运距(KM)');
    const new_avgCostPerTonList = getListByName(
      avgCostPerTonList,
      toListNameMap[activeTab],
      'unitprice',
    );
    const new_transLossDataList = getListByName(transLossRateList, '途损重量(吨)', 'diffvalue');
    const new_transLossRateList = getListByName(transLossRateList, '途损率', 'radio');
    const new_avgTimePerOrderList = getListByName(avgTimePerOrderList, '每单平均耗时(分钟)');
    const new_transDeathRateList = getListByName(transDeathRateList, '途亡率', 'radio');
    const new_loadingRateList = getListByName(loadingRateList, '装载率', 'radio');
    const lastListMap = {
      feed: new_avgTimePerOrderList,
      pig: new_transDeathRateList,
    };
    const lastList = lastListMap[activeTab];
    let dataList = [
      ...new_freightAmountList,
      ...new_trainNumList,
      ...new_avgMileageList,
      ...new_avgCostPerTonList,
      ...new_transLossDataList,
      ...new_transLossRateList,
      ...new_loadingRateList,
      ...lastList,
    ];
    return dataList;
  };
  return (
    <div className={styles.feedIndex}>
      <div className={styles.cardContainer}>
        <SumCard
          title="总车次(按车去重)"
          icon="zcc"
          value="ZCC"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={totalTrainData}
        />
        <SumCard
          title="总运单"
          icon="zyd"
          value="ZYD"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={wayBillData}
        />
        <SumCard
          title="总货量(吨)"
          icon="zhl"
          value="ZHL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={totalWeightData}
        />
        {activeTab === 'pig' ? (
          <SumCard
            title="总头数"
            icon="zts"
            value="ZHL"
            setSubActiveTab={setSubActiveTab}
            activeTab={activeTab}
            cardData={totalNum}
          />
        ) : (
          ''
        )}

        <SumCard
          title={activeTab === 'pig' ? '装载率' : '及时率'}
          icon="jsl"
          value="JSL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={timeLinesRateData}
        />
      </div>
      <div className={styles.feedContent}>
        <div className={styles.feedLeft}>
          <div className={styles.feedLeftTop}>
            {/* 运费总金额 */}
            <GrossFreight
              activeTab={activeTab}
              freightAmountList={
                activeTab === 'food'
                  ? {
                      list: [],
                      total: 0,
                    }
                  : freightAmountList
              }
              loading={freightLoading}
            />

            {/* 饲料/猪只车次分布    食品-线路&班次准点率*/}
            {activeTab === 'food' ? (
              <RouteRightRate foodRouteList={foodRouteList} loading={foodRouteLoading} />
            ) : (
              <TrainDistribution trainNumList={trainNumList} loading={trainLoading} />
            )}
            {/* 饲料、猪只--重车平均运距  食品-温度异常*/}
            {activeTab === 'food' ? (
              <TemperatureAbnormal
                transDeathRateList={{ list: [], total: {} }}
                activeTab={activeTab}
              />
            ) : (
              <HeavyVehicles avgMileageList={avgMileageList} loading={avgMileageLoading} />
            )}
          </div>
          <div className={`${styles.feedLeftTop}`}>
            {/* 吨均运输 */}
            <TransportationCost
              activeTab={activeTab}
              avgCostPerTonList={
                activeTab === 'food'
                  ? {
                      total: {},
                      list: [],
                    }
                  : avgCostPerTonList
              }
              queryAvgCostPerTon={queryAvgCostPerTon}
              loading={avgCostPerTonLoading}
            />
            {/* 途损率*/}
            <RateLostHaulage
              activeTab={activeTab}
              transLossRateList={transLossRateList}
              loading={transLossRateLoading}
            />
            {/* 饲料-每单平均耗时   猪只-总途亡率  食品-总运距*/}
            {lastComponent[activeTab]}
          </div>
        </div>
        {/* 大区汇总 */}
        {activeTab == 'feed' ? (
          <div className={styles.feedRight}>
            <SignTimer deptNoStr={deptNoStr} currentMonth={currentMonth} />
            <CarrierCheckTimer deptNoStr={deptNoStr} currentMonth={currentMonth} />
          </div>
        ) : (
          <RegionSum
            activeTab={activeTab}
            dataList={
              activeTab === 'food'
                ? [
                    {
                      cardName: '车次统计',
                      name: '全部',
                      value: totalTrainData.cnt,
                    },
                  ]
                : getRegionSumData()
            }
          />
        )}
      </div>
    </div>
  );
}
