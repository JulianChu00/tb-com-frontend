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
import { getFoodRouteRanking, getTotalFreightAmount } from '@/services/Screen';
const LIST_TYPE = {
  total: 0,
  list: [],
};

interface ListType {
  total: number;
  list: Array<any>;
}
export default function Index(props: any) {
  const { activeTab, dateRange, setSubActiveTab, isOpenDatePanel, refreshFlag } = props;
  const [foodRouteList, setFoodRouteList] = useState([]);
  const [foodRouteLoading, setFoodRouteLoading] = useState(true);
  // 运费总金额
  const [freightAmountList, setFreightAmountList] = useState<ListType>({ ...LIST_TYPE });
  const [freightLoading, setFreightLoading] = useState(true);

  const getParams = () => {
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      bizType: typeList.find((item) => item.value === activeTab)?.label,
    };
    return params;
  };
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryFoodRouteRanking();
    }
  }, [dateRange, isOpenDatePanel, refreshFlag]);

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
    queryTotalFreightAmount();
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
  return (
    <div className={styles.foodIndex}>
      <div className={styles.cardContainer}>
        <SumCard
          title="总车次(按车去重)"
          icon="zcc"
          value="ZCC"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={{}}
        />
        <SumCard
          title="总运单"
          icon="zyd"
          value="ZYD"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={{}}
        />
        <SumCard
          title="总货量(吨)"
          icon="zhl"
          value="ZHL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
          cardData={{}}
        />
        <SumCard
          title="满载率"
          icon="jsl"
          value="JSL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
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
          dateRange={dateRange}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
        />
      </div>
      <DocumentHandling
        dateRange={dateRange}
        isOpenDatePanel={isOpenDatePanel}
        refreshFlag={refreshFlag}
      />
      <AgingTracking
        dateRange={dateRange}
        isOpenDatePanel={isOpenDatePanel}
        refreshFlag={refreshFlag}
      />
    </div>
  );
}
