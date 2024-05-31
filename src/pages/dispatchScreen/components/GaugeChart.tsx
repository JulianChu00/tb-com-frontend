/*
 * @fileTile:
 * @Description: 仪表盘
 * @Autor: zsf
 * @Date: 2024-05-07 10:48:46
 * @LastEditTime: 2024-05-30 17:26:05
 */
import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import styles from '../feed/index.less';
import { Progress } from 'antd';
export default function GaugeChart(props: any) {
  const { data,fromColor,toColor,color } = props;
  const gaugeChartRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    chartInstance.current = echarts.init(gaugeChartRef.current);
    const option = {
      series: [
        {
          type: 'gauge',
          center: ['50%', '50%'],
          startAngle: 200,
          endAngle: -20,
          min: 0,
          max: 60,
          radius: '100%',
          splitNumber: 12,
          itemStyle: {
            color: 'red',
          },
          progress: {
            show: true,
            width: 8,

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
                    color:toColor, // 0% 处的颜色
                  },
                  {
                    offset: 0.8,
                    color: fromColor, // 100% 处的颜色
                  },
                  {
                    offset: 1,
                    color: 'rgba(255, 255, 255, 1)', // 100% 处的颜色
                  },
                ],
                global: false, // 缺省为 false
              },
            },
          },
          pointer: {
            show: false,
          },
          axisLine: {
            lineStyle: {
              width: 8,
              color: [[1, 'rgba(255,255,255,0.1)']],
            },
          },
          axisTick: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          anchor: {
            show: false,
          },

          detail: {
            valueAnimation: true,
            width: '60%',
            lineHeight: 40,
            borderRadius: 8,
            offsetCenter: [0, '-15%'],
            fontSize: 14,
            fontFamily: 'Impact',
            formatter: '{value} %',
            color:color,
          },
          title: {
            show: true,
            color: '#fff',
            offsetCenter: ['0', '70%'],
            fontSize: 12,
          },
          data: [data],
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
  }, [data]);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  return <div ref={gaugeChartRef} className={styles.gaugeChart}></div>;
}
