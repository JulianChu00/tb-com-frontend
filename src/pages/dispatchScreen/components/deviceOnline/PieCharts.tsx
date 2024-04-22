import React, { useEffect } from 'react';
import * as echarts from 'echarts';
import styles from '../../index.less';

export default function PieCharts(props: any) {
  const { id } = props;
  const initCharts = () => {
    const chartDom = document.getElementById(`devicePieCharts-${id}`);
    const myChart = echarts.init(chartDom);
    const option = {
      color: [
        '#5f9883',
        {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            {
              offset: 0,
              color: '#15FFA7', // 0% 处的颜色
            },
            {
              offset: 1,
              color: '#69B0E3', // 100% 处的颜色
            },
          ],
          global: false, // 缺省为 false
        },
      ],
      tooltip: {
        trigger: 'item',
      },
      legend: {
        show: false,
      },
      series: [
        {
          name: 'Access From',
          type: 'pie',
          radius: ['70%', '100%'],
          avoidLabelOverlap: false,
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 40,
              fontWeight: 'bold',
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: 1048, name: 'Search Engine' },
            { value: 735, name: 'Direct' },
          ],
        },
      ],
    };

    option && myChart.setOption(option);
  };
  useEffect(() => {
    initCharts();
  }, []);
  return (
    <div id={`devicePieCharts-${id}`} className={styles.devicePieCharts}>
      PieCharts
    </div>
  );
}
