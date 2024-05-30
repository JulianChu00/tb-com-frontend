/*
 * @fileTile:
 * @Description: 饲料大屏首页
 * @Autor: zsf
 * @Date: 2024-05-06 10:15:50
 * @LastEditTime: 2024-05-29 13:35:30
 */
import React from 'react';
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

export default function Index(props: any) {
  const { activeTab, setSubActiveTab,dateRange,isOpenDatePanel } = props;
  // 最后一个组件

  const lastComponent = {
    feed: <TimeConsuming />,
    pig: <RoadFatalityRate />,
    food: <HaulDistanceSum />,
  };
  return (
    <div className={styles.feedIndex}>
      <div className={styles.cardContainer}>
        <SumCard
          title="总车次(按车去重)"
          icon="zcc"
          number={2457}
          value="ZCC"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
        />
        <SumCard
          title="总运单"
          icon="zyd"
          number={3654}
          value="ZYD"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
        />
        <SumCard
          title="总货量(吨)"
          icon="zhl"
          number={23545}
          value="ZHL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
        />
        {activeTab === 'pig' ? (
          <SumCard
            title="总头数"
            icon="zts"
            number={23545}
            value="ZHL"
            setSubActiveTab={setSubActiveTab}
            activeTab={activeTab}
          />
        ) : (
          ''
        )}

        <SumCard
          title="及时率"
          icon="jsl"
          number={7675}
          value="JSL"
          setSubActiveTab={setSubActiveTab}
          activeTab={activeTab}
        />
      </div>
      <div className={styles.feedContent}>
        <div className={styles.feedLeft}>
          <div className={styles.feedLeftTop}>
            {/* 运费总金额 */}
            <GrossFreight />
            {/* 饲料/猪只车次分布    食品-线路&班次准点率*/}
            {activeTab === 'food' ? <RouteRightRate /> : <TrainDistribution />}
            {/* 饲料、猪只--重车平均运距  食品-温度异常*/}
            {activeTab === 'food' ? <TemperatureAbnormal /> : <HeavyVehicles />}
          </div>
          <div className={`${styles.feedLeftTop}`}>
            {/* 吨均运输 */}
            <TransportationCost activeTab={activeTab} />
            {/* 途损率*/}
            <RateLostHaulage />
            {/* 饲料-每单平均耗时   猪只-总途亡率  食品-总运距*/}
            {lastComponent[activeTab]}
          </div>
        </div>
        {/* 大区汇总 */}
        <RegionSum activeTab={activeTab} />
      </div>
    </div>
  );
}
