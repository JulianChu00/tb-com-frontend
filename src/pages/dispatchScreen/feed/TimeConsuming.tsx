import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
var data1 = [266, 126, 523, 385, 211, 168, 190];
var data1Max = Math.max.apply(Math, data1);
var data2 = [];
for (var i = 0; i < data1.length; i++) {
  data2.push(data1Max * 1.2);
}
export default function TimeConsuming() {
  const timeConsumingRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    chartInstance.current = echarts.init(timeConsumingRef.current);

    const option = {
      grid: {
        left: '2%',
        right: '2%',
        bottom: 0,
        top: '2%',
        containLabel: true,
      },
      xAxis: {
        splitLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLine: {
          show: false,
        },
        axisLabel: {
          show: false,
        },
      },
      yAxis: {
        splitLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLine: {
          show: false,
        },
        axisLabel: {
          color: '#fff',
          fontSize: 14,
        },
        data: ['公盈投资', '中力经营', '粮食集团', '建投集团', '铁投集团', '路桥建设', '公用事业'],
      },
      series: [
        {
          // 分隔
          type: 'pictorialBar',
          itemStyle: {
            normal: {
              color: '#00C8FF',
            },
          },
          symbolRepeat: 'fixed',
          symbolMargin: 2,
          symbol: 'rect',
          symbolClip: true,
          symbolSize: [8, 20],
          symbolPosition: 'start',
          symbolOffset: [5, 0.2],
          z: 0,
          zlevel: 1,
          data: data1,
        },
        {
          type: 'bar',
          barGap: '-100%',
          silent: true,
          itemStyle: {
            normal: {
              color: 'rgba(255, 255, 255, 0.1)',
            },
          },
          label: {
            normal: {
              show: true,
              position: 'right',
              fontSize: 14,
              color: '#00B7FF',
              offset: [5, 0],
              formatter: function (params) {
                return data1[params.dataIndex] === 0 ? '-' : data1[params.dataIndex];
              },
            },
          },
          z: -12,
          data: data2,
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
  }, []);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="每单平均耗时(分钟)" />
      <div className={styles.heavyVehiclesTitle}>
        <span>每单平均耗时：</span>
        <span className={styles.heavyVehiclesValue}>123.23</span>
      </div>
      <div className={styles.heavyVehiclesContent} ref={timeConsumingRef}></div>
    </div>
  );
}
