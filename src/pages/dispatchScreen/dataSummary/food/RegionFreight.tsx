/*
 * @fileTile:
 * @Description: 月度各大区吨均运费和装载率
 * @Autor: zsf
 * @Date: 2024-07-11 11:31:50
 * @LastEditTime: 2024-07-11 14:31:19
 */

import React, { useEffect, useRef } from 'react';
import styles from '../dataSummary.less';
import * as echarts from 'echarts';

export default function RegionFreight() {
  const RegionFreightRef = useRef(null);
  const chartInstance = useRef(null);
  useEffect(() => {
    initCharts();
  }, []);
  const initCharts = () => {
    chartInstance.current = echarts.init(RegionFreightRef.current);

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
      legend: {
        data: ['配送吨均运费', '装载率'],
        itemWidth: 12,
        itemHeight: 10,
        textStyle: {
          color: '#fff',
          fontSize: 12,
        },
        borderRadius: 0,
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
          type: 'value',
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
        {
          type: 'value',
          axisLabel: {
            color: '#E8E8E8',
            formatter: '{value} %',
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
          name: '配送吨均运费',
          type: 'bar',
          tooltip: {
            valueFormatter: function (value) {
              return value + ' ml';
            },
          },
          barWidth: 25,
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {
                  offset: 0,
                  color: ' #00F6FF', // 0% 处的颜色
                },
                {
                  offset: 1,
                  color: '#0066FF', // 100% 处的颜色
                },
              ],
              global: false, // 缺省为 false
            },
            borderRadius: 2,
          },
          data: [2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3],
        },

        {
          name: '装载率',
          type: 'line',
          symbol: 'circle',
          symbolSize: 8,
          yAxisIndex: 1,
          itemStyle: {
            color: '#00FFBF',
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + ' °C';
            },
          },
          data: [2.0, 2.2, 3.3, 4.5, 6.3, 10.2, 20.3, 23.4, 23.0, 16.5, 12.0, 6.2],
        },
      ],
    };
    option && chartInstance.current.setOption(option);
  };
  return (
    <div className={`${styles.regionDetailWarp} ${styles.mrT}`}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区吨均运费和装载率</div>
      </div>
      <div className={styles.regionDetailContent} ref={RegionFreightRef}></div>
    </div>
  );
}
