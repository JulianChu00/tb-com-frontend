import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
var data = [
  {
    name: '中央',
    value: 456,
  },
  {
    name: '自治区',
    value: 231,
  },
  {
    name: '盟市',
    value: 121,
  },
  {
    name: '旗县区',
    value: 45,
  },
  {
    name: '整合资金',
    value: 154,
  },
  {
    name: '其他',
    value: 67,
  },
];
export default function TrainDistribution(props: any) {
  const { trainNumList } = props;
  const dataList = trainNumList?.list || [];
  const trainDistributionRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    chartInstance.current = echarts.init(trainDistributionRef.current);
    const option = {
      color: [
        '#FF6B6B',
        '#FF8943',
        '#02D98A',
        '#28C7FF',
        '#CA6DFF',
        '#0052D9',
        '#6941FF',
        '#4AB5FF',
        '#FFDF38',
      ],
      title: {
        text: money2Thousandth(trainNumList?.total || 0),
        textStyle: {
          color: '#f2f2f2',
          fontSize: 24,
        },

        x: 'center',
        y: 'center',
      },
      grid: {
        bottom: 150,
        left: 100,
        right: '10%',
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}<br/> {c}亿元  ({d}%)',
      },

      series: [
        // 主要展示层的
        {
          radius: ['37%', '60%'],
          center: ['50%', '50%'],
          type: 'pie',
          label: {
            color: 'inherit',
            formatter: '{b}：({c})',
          },
          labelLine: {
            normal: {
              show: true,
              length: 15,
              length2: 30,
            },
            emphasis: {
              show: true,
            },
          },
          data: dataList,
        },
        // 边框的设置
        {
          radius: ['30%', '32%'],
          center: ['50%', '50%'],
          type: 'pie',
          label: {
            normal: {
              show: false,
            },
            emphasis: {
              show: false,
            },
          },
          labelLine: {
            normal: {
              show: false,
            },
            emphasis: {
              show: false,
            },
          },
          animation: false,
          tooltip: {
            show: false,
          },
          data: [
            {
              value: 1,
              itemStyle: {
                color: 'rgba(250,250,250,0.3)',
              },
            },
          ],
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
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="车次分布" />
      <div className={styles.feedLeftTopWarp} ref={trainDistributionRef}></div>
    </div>
  );
}
