/*
 * @fileTile:
 * @Description: 吨均运输成本
 * @Autor: zsf
 * @Date: 2024-05-06 15:25:28
 * @LastEditTime: 2024-05-29 14:53:30
 */
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Space } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';

export default function TransportationCost(props:any) {
  const {activeTab}=props;
  const transportationCostRef = useRef(null);
  const chartInstance = useRef(null);
  const initCharts = () => {
    chartInstance.current = echarts.init(transportationCostRef.current);

    const option = {
      grid: {
        top: '8%',
        right: '3%',
        left: '8%',
        bottom: '20%',
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          data: [
            '学员续费率',
            '试听课转换率',
            '课程消费率',
            '课后评分率',
            '作业完成率',
            '班级满班率',
            '排课上课率',
            '体验课转化率',
          ],
          axisPointer: {
            type: 'line',
          },
          axisLine: {
            lineStyle: {
              color: '#272456',
            },
          },
          axisLabel: {
            color: '#fff',
            rotate: 30,
            textStyle: {
              fontSize: 10,
            },
          },
        },
      ],
      yAxis: [
        {
          min: 0,
          max: 100,
          axisLabel: {
            color: '#fff',
          },
          axisLine: {
            show: false,
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
        },
      ],
      series: [
        {
          type: 'bar',
          data: [100, 90, 10, 90, 90, 20, 56, 89],
          barWidth: '20px',
          itemStyle: {
            normal: {
              color: new echarts.graphic.LinearGradient(
                0,
                0,
                0,
                1,
                [
                  {
                    offset: 0,
                    color: 'rgba(0, 246, 255, 1)', // 0% 处的颜色
                  },
                  {
                    offset: 1,
                    color: 'rgba(0, 246, 255, 0.4)', // 100% 处的颜色
                  },
                ],
                false,
              ),
            },
          },
          label: {
            normal: {
              show: false,
            },
          },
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
  const queryData=()=>{
    
  }
  const titleMap={
    feed:'吨均运输成本(元)',
    pig:'头均运输成本(元)',
    food:'运输成本'
  }
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title={`${titleMap[activeTab]}`} queryData={queryData}/>
      <div className={styles.transportationCostTitle}>
        <div>
          <span>{titleMap[activeTab]}：</span>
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
      <div className={styles.transportationCostContent} ref={transportationCostRef}></div>
    </div>
  );
}
