/*
 * @fileTile:
 * @Description: 月度各大区吨均运费和装载率
 * @Autor: zsf
 * @Date: 2024-07-11 11:31:50
 * @LastEditTime: 2024-07-16 11:41:41
 */

import React, { useEffect, useRef } from 'react';
import styles from '../dataSummary.less';
import * as echarts from 'echarts';
import { getFoodMonthDeptFreightAndRadio } from '@/services/Screen';
import moment from 'moment';

export default function RegionFreight(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;

  const RegionFreightRef = useRef(null);
  const chartInstance = useRef(null);
  const queryFoodMonthDeptFreightAndRadio = () => {
    getFoodMonthDeptFreightAndRadio({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code == 200) {
        const data = res.data || [];
        const xAxisData = data.map((item) => item.dept_name);
        // 配送吨均运费
        const barData = data.map((item) => item.amount_avg_ton);
        // 装载率
        const lineData = data.map((item) => item.load_radio);
        initCharts(xAxisData, barData, lineData);
      }
    });
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryFoodMonthDeptFreightAndRadio();
    }
  }, [isOpenDatePanel, deptNoStr, currentMonth]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodMonthDeptFreightAndRadio();
    }
  }, [refreshFlag]);

  const initCharts = (xAxisData: any, barData: any, lineData: any) => {
    chartInstance.current = echarts.init(RegionFreightRef.current);
    chartInstance.current.clear();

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
      grid: {
        top: '20%',
        bottom: '20%',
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
          data: xAxisData,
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
              return value + '元';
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
          data: barData,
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
              return value + '%';
            },
          },
          data: lineData,
        },
      ],
    };
    option && chartInstance.current.setOption(option);
  };
  return (
    <div className={`${styles.regionFreightWarp} ${styles.mrT}`}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区吨均运费和装载率</div>
      </div>
      <div className={styles.regionFreightContent} ref={RegionFreightRef}></div>
    </div>
  );
}
