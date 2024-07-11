/*
 * @fileTile:
 * @Description: 月度各大区发运数据明细
 * @Autor: zsf
 * @Date: 2024-07-11 11:24:13
 * @LastEditTime: 2024-07-11 14:03:14
 */
import React, { useRef, useEffect } from 'react';
import styles from '../dataSummary.less';
import * as echarts from 'echarts';

export default function RegionDetail() {
  const RegionDetailRef = useRef(null);
  const chartInstance = useRef(null);
  useEffect(() => {
    initCharts();
  }, []);

  const initCharts = () => {
    chartInstance.current = echarts.init(RegionDetailRef.current);

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      color: ['#00FFBF', '#0095FF', '#FFA514', '#CA6DFF', '#003BFF'],

      legend: {
        data: ['车型4.2米', '车型6.8/7.6米', '车型8.6/9.6米', '车型13/15米'],
        itemWidth: 12,
        itemHeight: 10,
        textStyle: {
          color: '#fff',
          fontSize: 12,
        },
        borderRadius:0,
        top: 20,
      },
      xAxis: [
        {
          type: 'category',
          data: ['皖南大区', '皖北大区', '江苏大区', '上海大区', '浙江大区', '食品大区'],
          axisPointer: {
            type: 'line',
          },
          color: '#59588D',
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
            color: '#E8E8E8',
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
          name: '车型4.2米',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value + ' ml';
            },
          },
          barWidth: 16,
          itemStyle: {
            color: '#00FFBF',
            borderRadius: 2,
          },
          data: [2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3],
        },
        {
          name: '车型6.8/7.6米',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value + ' ml';
            },
          },
          barWidth: 16,
          itemStyle: {
            color: '#0095FF',
            borderRadius: 2,
          },
          data: [2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3],
        },
      ],
    };
    option && chartInstance.current.setOption(option);
  };
  return (
    <div className={styles.regionDetailWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区发运数据明细</div>
      </div>
      <div className={styles.regionDetailContent} ref={RegionDetailRef}></div>
    </div>
  );
}
