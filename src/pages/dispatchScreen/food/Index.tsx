import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import styles from './food.less';
import GrossFreight from '../feed/GrossFreight';
import RouteRightRate from './RouteRightRate';
import TemperatureAbnormal from './TemperatureAbnormal';
import DocumentHandling from './DocumentHandling';
import AgingTracking from './AgingTracking';
import SumCard from '../feed/SumCard';
import moment from 'moment';
import { typeList } from '../common';
import {
  getFoodRouteRanking,
  getLoadingRate,
  getTotalFreightAmount,
  getTotalNum,
  getTotalTrainNum,
  getTotalWeight,
  getWayBill,
} from '@/services/Screen';
const LIST_TYPE = {
  total: 0,
  list: [],
};

interface ListType {
  total: number;
  list: Array<any>;
}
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
export default function Index(props: any) {
  const { activeTab, currentMonth, setSubActiveTab, isOpenDatePanel, refreshFlag, deptNoStr } =
    props;
  const [foodRouteList, setFoodRouteList] = useState([]);
  const [foodRouteLoading, setFoodRouteLoading] = useState(true);
  // 运费总金额
  const [freightAmountList, setFreightAmountList] = useState<ListType>({ ...LIST_TYPE });
  const [freightLoading, setFreightLoading] = useState(true);
  // 总货量
  const [totalWeightData, setTotalWeightData] = useState<DataType>({ ...DATA_TYPE });
  // 总车次
  const [totalTrainData, setTotalTrainData] = useState<DataType>({ ...DATA_TYPE });
  // 总运单
  const [wayBillData, setWayBillData] = useState<DataType>({ ...DATA_TYPE });
  // 及时率getTimeLinesRate
  const [timeLinesRateData, setTimeLinesRateData] = useState<DataType>({ ...DATA_TYPE });

  const getParams = () => {
    const params = {
      startMonth: moment(currentMonth).format('YYYY-MM'),
      bizType: typeList.find((item) => item.value === activeTab)?.label,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    return params;
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryFoodRouteRanking();
    }
  }, [isOpenDatePanel, deptNoStr]);

  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodRouteRanking();
    }
  }, [refreshFlag]);

  // 常跑路线
  const queryFoodRouteRanking = () => {
    const params = getParams();
    setFoodRouteLoading(true);
    getFoodRouteRanking(params).then((res: any) => {
      if (res.code === 200) {
        // 截取前20条
        const new_list = _.slice(res.data, 0, 20).sort(function (a, b) {
          return b.cnt - a.cnt;
        });

        setFoodRouteList(new_list);
        setFoodRouteLoading(false);
      } else {
        setFoodRouteList([]);
        setFoodRouteLoading(false);
      }
    });
    queryTotalFreightAmount();
    queryCardData();
  };
  // 运费总金额
  const queryTotalFreightAmount = () => {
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
  const queryCardData = () => {
    const params = getParams();
    // 总车次
    getTotalTrainNum(params).then((res: any) => {
      if (res.code === 200) {
        setTotalTrainData(res.data);
      } else {
        setTotalTrainData({ ...DATA_TYPE });
      }
    });
    // 总货量
    getTotalWeight(params).then((res: any) => {
      if (res.code === 200) {
        const { id, radioM, radioY, weight, weightM, weightY } = res.data;
        setTotalWeightData({
          cnt: weight,
          cntM: weightM,
          cntY: weightY,
          radioM,
          radioY,
          id,
        });
      } else {
        setTotalWeightData({});
      }
    });
    // 总运单
    getWayBill(params).then((res: any) => {
      if (res.code === 200) {
        setWayBillData(res.data);
      } else {
        setWayBillData({ ...DATA_TYPE });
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
      } else {
        setTimeLinesRateData({ ...DATA_TYPE });
      }
    });
  };
  return (
    <div className={styles.foodIndex}>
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
        <SumCard
          title="满载率"
          icon="jsl"
          value="JSL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={timeLinesRateData}
        />
      </div>
      <div className={styles.foodContent}>
        <GrossFreight
          activeTab={activeTab}
          freightAmountList={freightAmountList}
          loading={freightLoading}
        />
        <RouteRightRate
          activeTab={activeTab}
          foodRouteList={foodRouteList}
          loading={foodRouteLoading}
        />
        <TemperatureAbnormal
          currentMonth={currentMonth}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
        />
      </div>
      <DocumentHandling
        currentMonth={currentMonth}
        isOpenDatePanel={isOpenDatePanel}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
      <AgingTracking
        currentMonth={currentMonth}
        isOpenDatePanel={isOpenDatePanel}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
    </div>
  );
}
