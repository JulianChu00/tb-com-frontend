import React, { useEffect, useState } from 'react';
import styles from './food.less';
import GrossFreight from '../feed/GrossFreight';
import RouteRightRate from './RouteRightRate';
import TemperatureAbnormal from './TemperatureAbnormal';
import DocumentHandling from './DocumentHandling';
import AgingTracking from './AgingTracking';
import SumCard from '../feed/SumCard';
import moment from 'moment';
import { typeList } from '../common';
import { getFoodRouteRanking } from '@/services/Screen';
export default function Index(props: any) {
  const { activeTab, dateRange, setSubActiveTab, isOpenDatePanel, refreshFlag } = props;
  const [foodRouteList, setFoodRouteList] = useState([]);
  const [foodRouteLoading, setFoodRouteLoading] = useState(true);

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
  }, [dateRange, isOpenDatePanel, refreshFlag, activeTab]);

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
          freightAmountList={{
            list: [],
            total: 0,
          }}
          // loading={freightLoading}
        />
        <RouteRightRate
          activeTab={activeTab}
          foodRouteList={foodRouteList}
          loading={foodRouteLoading}
        />
        <TemperatureAbnormal />
      </div>
      <DocumentHandling />
      <AgingTracking />
    </div>
  );
}
