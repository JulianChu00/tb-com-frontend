import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
var salvProName = [
  '安徽省',
  '河南省',
  '浙江省',
  '湖北省',
  '贵州省',
  '江西省',
  '江苏省',
  '四川省',
  '云南省',
  '湖南省',
];
var salvProValue = [239, 181, 154, 144, 135, 117, 74, 72, 67, 55];
var salvProMax = []; //背景按最大值
for (let i = 0; i < salvProValue.length; i++) {
  salvProMax.push(salvProValue[0]);
}
export default function HeavyVehicles() {
  const heavyVehiclesRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    chartInstance.current = echarts.init(heavyVehiclesRef.current);
    // const chartDom = document.getElementById('heavyVehicles');
    // const myChart = echarts.init(chartDom);
    const option = {
      grid: {
        left: '2%',
        right: '2%',
        bottom: 0,
        top: '2%',
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'none',
        },
        formatter: function (params) {
          return params[0].name + ' : ' + params[0].value;
        },
      },
      xAxis: {
        show: false,
        type: 'value',
      },
      yAxis: [
        {
          type: 'category',
          inverse: true,
          axisLabel: {
            show: true,
            textStyle: {
              color: '#fff',
            },
          },
          splitLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          axisLine: {
            show: false,
          },
          data: salvProName,
        },
        {
          type: 'category',
          inverse: true,
          axisTick: 'none',
          axisLine: 'none',
          show: true,
          axisLabel: {
            textStyle: {
              color: '#00B7FF',
              fontSize: '12',
            },
          },
          data: salvProValue,
        },
      ],
      series: [
        {
          name: '值',
          type: 'bar',
          zlevel: 1,
          itemStyle: {
            normal: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                {
                  offset: 0,
                  color: '#0054D1',
                },
                {
                  offset: 1,
                  color: '#00DDFF',
                },
              ]),
            },
          },
          data: salvProValue,
        },
        {
          name: '背景',
          type: 'bar',

          barGap: '-100%',
          data: salvProMax,
          itemStyle: {
            normal: {
              color: 'rgba(255,255,255,0.15)',
            },
          },
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  useEffect(() => {
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, []);

  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="重车平均运距(KM)" />
      <div className={styles.heavyVehiclesTitle}>
        <span>重车平均运距：</span>
        <span className={styles.heavyVehiclesValue}>3434</span>
      </div>
      <div className={styles.heavyVehiclesContent}  ref={heavyVehiclesRef}></div>
    </div>
  );
}
