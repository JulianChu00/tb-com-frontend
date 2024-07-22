/*
 * @fileTile:
 * @Description: 分类柱状图
 * @Autor: zsf
 * @Date: 2024-05-07 09:48:45
 * @LastEditTime: 2024-07-22 13:23:34
 */
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { commonTooltip } from '../common';
import { formatNumber, money2Thousandth } from '@/utils/utils';

export default function ClassificationBarChart(props: any) {
  const { dataList, type } = props;

  const classificationBarChartRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    const xAxisData = dataList.map((item: any) => item.name);
    const normalData = dataList.map((item: any) => item.value);
    const abnormalData = dataList.map((item: any) => item.death);
    chartInstance.current = echarts.init(classificationBarChartRef.current);

  
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
          textStyle: {
            color: '#fff',
          },
        },
      },
      grid: {
        top: '10%',
        right: '3%',
        left: '15%',
        bottom: '20%',
      },
      legend: {
        bottom: 0,
        itemWidth: 12,
        itemHeight: 10,
        textStyle: {
          color: '#fff',
        },
      },

      calculable: true,
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          axisLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
          axisTick: {
            show: false,
          },
          splitArea: {
            show: false,
          },
          axisLabel: {
            interval: 0,
            color: '#fff',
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
          data: xAxisData,
        },
      ],
      yAxis: [
        {
          type: 'value',
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
          axisLine: {
            lineStyle: {
              color: '#fff',
            },
          },
          axisTick: {
            show: false,
          },
          axisLabel: {
            interval: 0,
          },
          splitArea: {
            show: false,
          },
        },
      ],

      series: [
        {
          name: type === 'temp' ? '正常' : '正常猪只',
          type: 'bar',
          stack: '总量',
          barMaxWidth: 35,
          barGap: '10%',
          itemStyle: {
            normal: {
              color: '#00FFD5',
              label: {
                show: true,
                textStyle: {
                  color: '#fff',
                },
                position: 'inside',
                formatter: function (p) {
                  return p.value > 0 ? p.value : '';
                },
              },
            },
          },
          data: normalData,
        },

        {
          name: type === 'temp' ? '异常' : '途亡猪只',
          type: 'bar',
          stack: '总量',
          itemStyle: {
            normal: {
              color: '#FF6B6B',
              barBorderRadius: 0,
              label: {
                show: true,
                textStyle: {
                  color: '#fff',
                },
                position: 'inside',
                formatter: function (p) {
                  return p.value > 0 ? p.value : '';
                },
              },
            },
          },
          data: abnormalData,
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList]);

  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  return <div ref={classificationBarChartRef} style={{ width: '100%', height: '100%' }}></div>;
}
