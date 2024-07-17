/*
 * @fileTile:
 * @Description: 吨均运输成本
 * @Autor: zsf
 * @Date: 2024-05-06 15:25:28
 * @LastEditTime: 2024-07-16 15:06:01
 */
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import _ from 'lodash';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Loading } from '@/components/Loading';
import { commonTooltip } from '../common';
const titleMap = {
  feed: '吨均运输成本(元)',
  pig: '头均运输成本(元)',
  food: '运输成本',
};
export default function TransportationCost(props: any) {
  const { activeTab, avgCostPerTonList, queryAvgCostPerTon, loading } = props;
  const dataList = avgCostPerTonList?.list || [];

  const xAxisData = dataList.map((item: any) => item.name);

  const transportationCostRef = useRef(null);
  const chartInstance = useRef(null);

  const initCharts = () => {
    chartInstance.current = echarts.init(transportationCostRef.current);
    chartInstance.current.clear();
    const option = {
      grid: {
        top: '5%',
        right: '3%',
        left: '8%',
        bottom: '16%',
      },
      tooltip: {
        show: true,
        padding: 0,
        backgroundColor: 'rgba(0, 25, 52, 0.5)',
        borderColor: '#0071D1',
        borderWidth: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          const newParams = {
            data: {
              name: params.name,
              value: params.value,
            },
            seriesName: params.seriesName,
          };
          return commonTooltip(newParams);
        },
      },
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          data: xAxisData,
          axisPointer: {
            type: 'line',
          },
          axisLine: {
            lineStyle: {
              color: '#272456',
            },
          },
          axisLabel: {
            color: '#fff',
            interval: 0,
            textStyle: {
              fontSize: 9,
            },
            lineHeight: 10,
            formatter: function (value: string) {
              // 用\n替换-
              const new_value = value.replace('-', '\n');
              return new_value.split(' ').join('\n');
            },
          },
        },
      ],
      yAxis: [
        {
          axisLabel: {
            color: '#fff',
          },
          axisLine: {
            show: false,
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
        },
      ],
      series: [
        {
          name: titleMap[activeTab],
          type: 'bar',
          data: dataList,
          barWidth: '20px',
          itemStyle: {
            normal: {
              color: new echarts.graphic.LinearGradient(
                0,
                0,
                0,
                1,
                [
                  {
                    offset: 0,
                    color: 'rgba(0, 246, 255, 1)', // 0% 处的颜色
                  },
                  {
                    offset: 1,
                    color: 'rgba(0, 246, 255, 0.4)', // 100% 处的颜色
                  },
                ],
                false,
              ),
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 16,
            color: '#fff',
          },
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    if (loading) return;
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList, loading]);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  const queryData = () => {
    queryAvgCostPerTon();
  };

  const radioM = _.get(avgCostPerTonList, 'total.radioM', 0);
  const radioY = _.get(avgCostPerTonList, 'total.radioY', 0);
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title={`${titleMap[activeTab]}`} queryData={queryData} />
      {activeTab === 'food' ? (
        <div className={styles.feedLeftTopWarpNodata}>敬请期待</div>
      ) : (
        <>
          <div className={styles.transportationCostTitle}>
            <div>
              <span>{titleMap[activeTab]}：</span>
              <span className={styles.transportationCostValue}>
                {_.get(avgCostPerTonList, 'total.unitprice', 0)}
              </span>
            </div>
            <div className={styles.cardBottom}>
              <div>
                <span className={styles.bottomLabel}>环比 </span>
                <span className={styles.numberNormal}>
                  {_.get(avgCostPerTonList, 'total.unitpriceM', 0)}
                </span>
                <span className={radioM > 0 ? styles.numberUp : styles.numberDown}>
                  {radioM > 0 ? '+' : ''}
                  {radioM}
                  {radioM > 0 ? <ArrowUpOutlined /> : radioM < 0 ? <ArrowDownOutlined /> : ''}
                </span>
              </div>
              <div>
                <span className={styles.bottomLabel}>同比 </span>
                <span className={styles.numberNormal}>
                  {_.get(avgCostPerTonList, 'total.unitpriceY', 0)}
                </span>
                <span className={radioY ? styles.numberUp : styles.numberDown}>
                  {radioY > 0 ? '+' : ''}
                  {radioY}
                  {radioY > 0 ? <ArrowUpOutlined /> : radioY < 0 ? <ArrowDownOutlined /> : ''}
                </span>
              </div>
            </div>
          </div>
          {loading ? (
            <div className={styles.transportationCostContent}>
              <Loading show={loading} tip="加载中" />
            </div>
          ) : (
            <div className={styles.transportationCostContent} ref={transportationCostRef}></div>
          )}
        </>
      )}
    </div>
  );
}
