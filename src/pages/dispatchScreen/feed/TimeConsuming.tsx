import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Loading } from '@/components/Loading';
import { commonTooltip } from '../common';
import NoData from '../components/NoData';
export default function TimeConsuming(props: any) {
  const { avgTimePerOrderList, loading } = props;
  const dataList = avgTimePerOrderList?.list || [];
  const yAxisData = dataList.map((item: any) => item.name);
  let data1 = dataList.map((item: any) => item.value);
  let data1Max = Math.max.apply(Math, data1);
  let data2 = [];
  for (let i = 0; i < data1.length; i++) {
    data2.push(data1Max);
  }

  const timeConsumingRef = useRef(null);
  const chartInstance = useRef(null);
  const convertMinutesToHours = (minutes: number | string) => {
    // 使用除法将分钟转换为小时
    const hours = Number(minutes) / 60;
    return `${hours.toFixed(1)}小时`;
  };
  const initCharts = () => {
    if (!timeConsumingRef.current) return;
    chartInstance.current = echarts.init(timeConsumingRef.current);
    chartInstance.current.clear();
    const option = {
      grid: {
        left: '5%',
        bottom: 0,
        top: '2%',
        right: 65,
        containLabel: true,
      },
      tooltip: {
        show: true,
        padding: 0,
        backgroundColor: 'rgba(0, 25, 52, 0.5)',
        borderColor: '#0071D1',
        borderWidth: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          if (params.seriesName === '最大值') {
            return '';
          }
          const newParams = {
            data: {
              name: params.name,
              value: params.value,
            },
            seriesName: params.seriesName,
          };
          return commonTooltip(newParams);
        },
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
          fontSize: 12,
        },
        data: yAxisData,
      },
      series: [
        {
          name: '每单平均耗时(分钟)',
          // 分隔
          type: 'pictorialBar',
          itemStyle: {
            normal: {
              color: '#00C8FF',
            },
          },
          barMaxWidth: 12,
          symbolRepeat: 'fixed',
          symbolMargin: 2,
          symbol: 'rect',
          symbolClip: true,
          symbolSize: [6, 12],
          symbolPosition: 'start',
          symbolOffset: [0, 0],
          zlevel: 1,
          data: data1,
          z: 2,
        },
        {
          name: '最大值',
          type: 'bar',
          barGap: '-100%',

          barMaxWidth: 12,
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
          data: data2,
          z: 0,
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    if (loading) return;
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList, loading]);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="每单平均耗时(分钟)" />
      {avgTimePerOrderList?.total ? (
        <div className={styles.heavyVehiclesTitle}>
          <span>每单平均耗时：</span>
          <span className={styles.heavyVehiclesValue}>
            {money2Thousandth(avgTimePerOrderList?.total?.toFixed(2) || 0)}
          </span>
          <span className={styles.convertValue}>
            ≈{convertMinutesToHours(avgTimePerOrderList?.total?.toFixed(2) || 0)}
          </span>
        </div>
      ) : (
        ''
      )}

      {loading ? (
        <div className={styles.heavyVehiclesContent}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : avgTimePerOrderList?.total ? (
        <div className={styles.heavyVehiclesContent} ref={timeConsumingRef}></div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
