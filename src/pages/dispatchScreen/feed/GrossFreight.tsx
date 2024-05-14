/*
 * @fileTile:
 * @Description: 运费总金额
 * @Autor: zsf
 * @Date: 2024-05-06 13:43:24
 * @LastEditTime: 2024-05-07 08:49:07
 */
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';

const dataList = [
  { value: 40, name: 'rose 1' },
  { value: 33, name: 'rose 2' },
  { value: 28, name: 'rose 3' },
  { value: 22, name: 'rose 4' },
  { value: 20, name: 'rose 5' },
  { value: 15, name: 'rose 6' },
  { value: 12, name: 'rose 7' },
  { value: 10, name: 'rose 8' },
];
export default function GrossFreight() {
  const grossFreightRef = useRef(null);
  const chartInstance = useRef(null);
  const showNumber = (name: string) => {
    const data = dataList.find((it) => it.name === name);
    return data.value;
  };
  const initCharts = () => {

    chartInstance.current = echarts.init(grossFreightRef.current);

    const option = {
      color: [
        '#FDB103',
        '#19CEB3',
        '#5B8FF9',
        '#17C6FD',
        '#9972F7',
        '#6FE7FF',
        '#FFA514',
        '#0095FF',
        '#CA6DFF',
        '#00FFBF',
      ],
      title: {
        text: `总金额：${134523}`,
        textStyle: {
          color: '#07EEFF',
          fontSize: 20,
          align: 'center',
        },
        bottom: '10',
        left: '10%',
      },
      tooltip: {
        show: true,
        // trigger: 'item',
        // formatter: '{a} <br/>{b} : {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        right: 50,
        top: 30,
        itemWidth: 6,
        itemHeight: 6,
        itemStyle: {
          borderRadius: 3,
        },
        textStyle: {
          color: '#fff',
          fontSize: 14,
        },
        icon: 'circle',
        formatter: (name) => {
          if (dataList.length) {
            const item = dataList.filter((item) => item.name === name)[0];
            return `${name}：${item.value}`;
          }
        },
      },
      toolbox: {
        show: false,
      },
      series: [
        {
          name: 'Radius Mode',
          type: 'pie',
          radius: [20, 100],
          center: ['25%', '50%'],
          roseType: 'radius',
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
            },
          },
          labelLine: {
            show: false,
            length: 0,
            length2: 0,
          },
          data: dataList,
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
      <BoxHeader title="运费总金额(元)" />
      <div className={styles.feedLeftTopWarp} ref={grossFreightRef}></div>
    </div>
  );
}
