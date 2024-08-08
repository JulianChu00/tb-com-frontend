import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Loading } from '@/components/Loading';
import { commonTooltip } from '../common';
import NoData from '../components/NoData';

export default function HeavyVehicles(props: any) {
  const { avgMileageList, loading } = props;
  const dataList = avgMileageList?.list || [];
  const yData = dataList.map((item) => item.name);
  let salvProValue = dataList.map((item) => item.value);
  let salvProMax = []; //背景按最大值
  for (let i = 0; i < salvProValue.length; i++) {
    salvProMax.push(salvProValue[0]);
  }

  const heavyVehiclesRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    if (!heavyVehiclesRef.current) return;
    chartInstance.current = echarts.init(heavyVehiclesRef.current);
    chartInstance.current.clear();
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
          data: yData,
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
          name: '重车平均运距(KM)',
          type: 'bar',
          zlevel: 1,
          barMaxWidth: 10,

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
          name: '最大值',
          type: 'bar',
          barMaxWidth: 10,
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
    if (loading) return;
    initCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [dataList, loading]);

  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="重车平均运距(KM)" />
      {avgMileageList?.total ? (
        <div className={styles.heavyVehiclesTitle}>
          <span>重车平均运距：</span>
          <span className={styles.heavyVehiclesValue}>
            {money2Thousandth(avgMileageList?.total.toFixed(2) || 0)}
          </span>
        </div>
      ) : (
        ''
      )}

      {loading ? (
        <div className={styles.heavyVehiclesContent}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : avgMileageList?.total ? (
        <div className={styles.heavyVehiclesContent} ref={heavyVehiclesRef}></div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
