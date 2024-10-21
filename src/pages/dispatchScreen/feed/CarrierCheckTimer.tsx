/*
 * @Author: zsf
 * @Date: 2024-10-18 11:06:12
 * @fileName:
 * @LastEditTime: 2024-10-18 14:27:10
 * @Description:
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import { getFeedAvgAuditTimes, getFeedAuditCount } from '@/services/Screen';

export default function CarrierCheckTimer(props: any) {
  const { deptNoStr } = props;
  const [dateType, setDateType] = useState('1');
  const signTimerRef = useRef(null);

  const chartInstance = useRef(null);
  const queryData = (type?: string) => {
    setDateType(type || '1');
  };

  const initCharts = () => {
    if (!signTimerRef.current) return;
    chartInstance.current = echarts.init(signTimerRef.current);
    chartInstance.current.clear();
    const option = {
      grid: {
        top: '10%',
        right: '3%',
        left: '8%',
        bottom: '16%',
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
          return `<div style="color: #FFFFFF;font-family: PingFang SC;padding: 10px;background: rgba(10, 50, 120, 0.9);border-radius: 4px;border: 1px solid #0062BF;">
          <div style="font-size: 14px;">江西大区：23小时</div>
          <div style="font-size: 12px;">
          <span>同比</span>
          <span style="color:#FF2C2C">+15%↑</span>
          </div>
          </div>`;
        },
      },
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          data: [11, 22, 33, 44],
          axisPointer: {
            type: 'line',
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
          axisLabel: {
            color: '#fff',
            interval: 0,
            textStyle: {
              fontSize: 9,
            },
            lineHeight: 10,
            formatter: function (value: string) {
              // 用\n替换-
              const new_value = value.replace('-', '\n');
              return new_value.split(' ').join('\n');
            },
          },
        },
      ],
      yAxis: [
        {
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
          name: 'Evaporation',
          type: 'bar',
          data: [11, 22, 33, 44],
          barWidth: '20px',
          itemStyle: {
            normal: {
              color: '#00FFB7',
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 16,
            color: '#fff',
          },
        },
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    // if (loading) return;
    // initCharts();
    initTimesCharts();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, []);
  const initTimesCharts = () => {
    if (!signTimerRef.current) return;
    chartInstance.current = echarts.init(signTimerRef.current);
    chartInstance.current.clear();
    const option = {
      grid: {
        top: '10%',
        right: '3%',
        left: '8%',
        bottom: '20%',
      },
      legend: {
        bottom: 0,
        itemWidth: 12,
        itemHeight: 10,

        textStyle: {
          color: '#FFFFFF',
          fontSize: 12,
        },
        data: [
          {
            name: '运单总数',
            itemStyle: {
              color: '#0067F0',
            },
          },
          {
            name: '完成初审',
            itemStyle: {
              color: '#26FFE2',
            },
          },
        ],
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
          return `<div style="color: #FFFFFF;font-family: PingFang SC;padding: 10px;background: rgba(10, 50, 120, 0.9);border-radius: 4px;border: 1px solid #0062BF;">
          <div style="font-size: 14px;">2024-03-05</div>
          <div style="font-size: 12px;">运单总数：222</div>
          <div style="font-size: 12px;">完成初审：222</div>
          </div>`;
        },
      },
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          data: [11, 22, 33, 44],
          axisPointer: {
            type: 'line',
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(255,255,255,0.1)',
              type: 'dashed',
            },
          },
          axisLabel: {
            color: '#fff',
            interval: 0,
            textStyle: {
              fontSize: 9,
            },
            lineHeight: 10,
            formatter: function (value: string) {
              // 用\n替换-
              const new_value = value.replace('-', '\n');
              return new_value.split(' ').join('\n');
            },
          },
        },
      ],
      yAxis: [
        {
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
          name: '运单总数',
          type: 'bar',
          data: [11, 22, 33, 44],
          barWidth: '20px',
          itemStyle: {
            normal: {
              color: '#0067F0',
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 16,
            color: '#fff',
          },
        },
        {
          name: '完成初审',
          type: 'bar',
          data: [34, 23, 4, 656],
          barWidth: '20px',
          itemStyle: {
            normal: {
              color: '#26FFE2',
            },
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 16,
            color: '#fff',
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
  return (
    <div className={styles.feedRightBox}>
      <BoxHeader
        title={deptNoStr ? '承运商初审完成情况' : '承运商初审时效'}
        queryData={queryData}
      />
      <div className={styles.feedLeftTopWarp} ref={signTimerRef}></div>
    </div>
  );
}
