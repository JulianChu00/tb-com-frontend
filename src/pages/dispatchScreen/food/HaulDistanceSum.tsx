/*
 * @fileTile:
 * @Description: 食品-总运距
 * @Autor: zsf
 * @Date: 2024-05-07 14:13:53
 * @LastEditTime: 2024-05-07 14:30:51
 */
import React, { useEffect, useRef } from 'react';
import styles from '../feed/index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Space } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';

export default function HaulDistanceSum() {
  const haulDistanceSumRef = useRef(null);
  const chartInstance = useRef(null);
  var dataAll = [389, 259, 262, 324, 232, 176, 196, 214, 133, 370];
  var yAxisData = ['顺丰物流', '圆通物流', '中通物流', '申通物流', '韵达物流', 'EMS', '邮政快递'];
  const initCharts = () => {
    chartInstance.current = echarts.init(haulDistanceSumRef.current);
    const option = {
      tooltip: {
        formatter: '{b} ({c})',
      },
      grid: {
        top: '8%',
        right: '3%',
        left: '20%',
        bottom: 10,
      },
      xAxis: [
        {
          gridIndex: 0,
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: { show: false },
          axisLine: { show: false },
        },
      ],
      yAxis: [
        {
          gridIndex: 0,
          interval: 0,
          data: yAxisData.reverse(),
          axisTick: { show: false },
          axisLabel: { show: true, color: '#fff' },
          splitLine: { show: false },
          axisLine: { show: false, lineStyle: { color: '#6173a3' } },
        },
      ],
      series: [
        {
          name: '总运距',
          type: 'bar',
          xAxisIndex: 0,
          yAxisIndex: 0,
          barWidth: 12,
          itemStyle: {
            normal: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 1,
                y2: 0,
                colorStops: [
                  {
                    offset: 0,
                    color: '#0054D1', // 0% 处的颜色
                  },

                  {
                    offset: 1,
                    color: '#00DDFF', // 100% 处的颜色
                  },
                ],
                global: false, // 缺省为 false
              },
            },
          },
          label: { normal: { show: true, position: 'right', textStyle: { color: '#00B7FF' } } },
          data: dataAll.sort(),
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
      <BoxHeader title="总运距" />
      <div className={styles.transportationCostTitle}>
        <div>
          <span>总运距：</span>
          <span className={styles.transportationCostValue}>3434</span>
        </div>
        <div className={styles.cardBottom}>
          <div>
            <span className={styles.bottomLabel}>环比 </span>
            <span className={styles.numberNormal}>1234.34</span>
            <span className={styles.numberUp}>
              +12%
              <ArrowUpOutlined />
            </span>
          </div>
          <div>
            <span className={styles.bottomLabel}>同比 </span>
            <span className={styles.numberNormal}>3456.23</span>
            <span className={styles.numberDown}>
              -12%
              <ArrowDownOutlined />
            </span>
          </div>
        </div>
      </div>
      <div className={styles.transportationCostContent} ref={haulDistanceSumRef}></div>
    </div>
  );
}
