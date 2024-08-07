import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Loading } from '@/components/Loading';
import { commonTooltip } from '../common';
import { IMAGE_PATH } from '@/utils/common';

export default function TrainDistribution(props: any) {
  const { trainNumList, loading } = props;
  const dataList = trainNumList?.list || [];
  const trainDistributionRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    if (!trainDistributionRef.current) return;
    chartInstance.current = echarts.init(trainDistributionRef.current);
    chartInstance.current.clear();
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
        show: true,
        padding: 0,
        backgroundColor: 'rgba(0, 25, 52, 0.5)',
        borderColor: '#0071D1',
        borderWidth: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: (params: any) => {
          return commonTooltip(params);
        },
      },

      series: [
        // 主要展示层的
        {
          name: '车次分布',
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
              length: 5,
              length2: 15,
            },
            emphasis: {
              show: true,
            },
          },
          data: dataList,
        },
        // 边框的设置
        {
          name: '车次分布',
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
    if (!loading) {
      initCharts();
    }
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
      <BoxHeader title="车次分布" />
      {loading ? (
        <div className={styles.feedLeftTopWarp}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : dataList.length ? (
        <div className={styles.feedLeftTopWarp} ref={trainDistributionRef}></div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
function NoData() {
  return (
    <div className={styles.nodataBox}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
