/*
 * @fileTile:
 * @Description:车辆运行情况
 * @Autor: zsf
 * @Date: 2024-04-19 10:46:08
 * @LastEditTime: 2024-04-25 10:42:50
 */
import React, { useEffect } from 'react';
import * as echarts from 'echarts';

import BoxHeader from './components/BoxHeader';
import styles from './index.less';

export default function VehicleOperationBarchart(props: any) {
  const { dateRange, isOpenDatePanel } = props;
  const queryData = () => {
    console.log('dateRange', dateRange);
    initCharts();
  };
  const initCharts = () => {
    const chartDom = document.getElementById('VehicleOperationBarchart');
    const myChart = echarts.init(chartDom);
    const option = {
      color: ['#6FE7FF', '#FFA514', '#0095FF', '#CA6DFF', '#00FFBF'],
      tooltip: {
        show: true,
        backgroundColor: '#0A3278',
        borderColor: '#0062BF',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
          fontSize: 16,
        },
        formatter: function (p) {
          return (
            p.seriesName + ':' + 1234 + '<br>' + '环比：' + '+15%' + '<br>' + '同比：' + '-10' + '%'
          );
        },
        extraCssText: 'box-shadow: 0 0 5px rgba(0, 0, 0, 0.1)',
      },
      legend: {
        itemWidth: 12,
        itemHeight: 10,
        borderRadius: 0,
        top: 10,
        textStyle: {
          color: '#fff',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '1%',
        top: 60,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        show: false,
      },
      yAxis: {
        type: 'category',
        data: ['物流货车', '冷链', '饲料', '拉猪'],
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: '#fff',
        },
      },
      series: [
        {
          name: '待派车',
          type: 'bar',
          stack: 'total',
          label: {
            show: false,
          },
          barWidth: 8,
          itemStyle: {
            borderRadius: 50,
          },

          data: [320, 302, 301, 334, 390, 330, 320],
        },
        {
          name: '已派未到',
          type: 'bar',
          stack: 'total',

          label: {
            show: false,
          },
          barWidth: 8,
          itemStyle: {
            borderRadius: 50,
          },

          data: [120, 132, 101, 134, 90, 230, 210],
        },
        {
          name: '装货中',
          type: 'bar',
          stack: 'total',
          label: {
            show: false,
          },
          barWidth: 10,
          itemStyle: {
            borderRadius: 50,
          },

          data: [220, 182, 191, 234, 290, 330, 310],
        },
        {
          name: '运输中',
          type: 'bar',
          stack: 'total',
          label: {
            show: false,
          },
          barWidth: 8,
          itemStyle: {
            borderRadius: 50,
          },

          data: [150, 212, 201, 154, 190, 330, 410],
        },
        {
          name: '已完成',
          type: 'bar',
          stack: 'total',
          label: {
            show: false,
          },
          barWidth: 8,
          itemStyle: {
            borderRadius: 50,
          },
          data: [820, 832, 901, 934, 1290, 1330, 1320],
        },
      ],
    };

    option && myChart.setOption(option);
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData();
    }
  }, [dateRange, isOpenDatePanel]);

  return (
    <div className={styles.vehicleOperationBarchartWarp}>
      <BoxHeader title="车辆运行情况" />
      <div className={styles.barChartContent} id="VehicleOperationBarchart"></div>
    </div>
  );
}
