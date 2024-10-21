/*
 * @Author: zsf
 * @Date: 2024-10-18 11:06:12
 * @fileName:
 * @LastEditTime: 2024-10-21 09:49:12
 * @Description:
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import { getFeedAvgSignTimes, getFeedSignCount } from '@/services/Screen';
import moment from 'moment';

export default function SignTimer(props: any) {
  const { deptNoStr, currentMonth } = props;
  const [dateType, setDateType] = useState('1');
  const signTimerRef = useRef(null);

  const chartInstance = useRef(null);

  // 签收时效
  const queryFeedAvgSignTimes = () => {
    const params = {
      startMonth: moment(currentMonth).format('YYYY-MM'),
    };
    getFeedAvgSignTimes({ ...params }).then((res: any) => {
      if (res.code === 200) {
        const newData = res.data.map((it) => {
          return {
            ...it,
            value: it.avg_times,
            label: it.dept_name,
          };
        });
        initCharts(newData);
      }
    });
  };
  // 签收次数
  const queryFeedSignCount = (type?: string) => {
    const queryType = type || dateType;
    const lastDaysNum = queryType == '1' ? 7 : 15;
    const params = {
      // moment获取前15天
      startDate: moment(currentMonth).subtract(lastDaysNum, 'days').format('YYYY-MM-DD'),
      endDate: moment(currentMonth).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getFeedSignCount({ ...params }).then((res: any) => {
      if (res.code === 200) {
        // const newData = res.data.map((it) => {
        //   return {
        //     ...it,
        //     value: it.avg_times,
        //     name: it.dept_name,
        //   };
        // });
        console.log(res.data, ' res.data');
        initTimesCharts(res.data);
      }
    });
  };
  const initCharts = (chartsData: any) => {
    console.log(chartsData, 'chartsData');
    if (!chartsData || !chartsData.length) return;

    if (!signTimerRef.current) return;
    chartInstance.current = echarts.init(signTimerRef.current);
    chartInstance.current.clear();
    const xAxisData = chartsData.map((item: any) => item.label);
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
          console.log(params, 'sdsdss');
          const name = params.data.label;
          const value = params.data.value;
          return `<div style="color: #FFFFFF;font-family: PingFang SC;padding: 10px;background: rgba(10, 50, 120, 0.9);border-radius: 4px;border: 1px solid #0062BF;">
          <div style="font-size: 14px;">${name}：${value}小时</div>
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
          data: xAxisData,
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
          name: '签收时效',
          type: 'bar',
          data: chartsData,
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
      ],
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    // if (loading) return;
    if (deptNoStr && deptNoStr.length) {
      queryFeedSignCount();
    } else {
      queryFeedAvgSignTimes();
    }
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [deptNoStr, currentMonth]);
  const initTimesCharts = (chartsData: any) => {
    if (!chartsData || !chartsData.length) return;

    if (!signTimerRef.current) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(signTimerRef.current);
      chartInstance.current.clear();
    }
    const xAxisData = chartsData.map((item: any) => item.date_value);
    const seriesTotal = chartsData.map((item: any) => item.total);
    const seriesCnt = chartsData.map((item: any) => item.cnt);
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
            name: '已签收数',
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
          console.log(params, 'ssss');
          return `<div style="color: #FFFFFF;font-family: PingFang SC;padding: 10px;background: rgba(10, 50, 120, 0.9);border-radius: 4px;border: 1px solid #0062BF;">
          <div style="font-size: 14px;">2024-03-05</div>
          <div style="font-size: 12px;">运单总数：222</div>
          <div style="font-size: 12px;">已签收数：222</div>
          </div>`;
        },
      },
      xAxis: [
        {
          type: 'category',
          color: '#59588D',
          data: xAxisData,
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
          data: seriesTotal,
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
          name: '已签收数',
          type: 'bar',
          data: seriesCnt,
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
      <BoxHeader title={deptNoStr ? '签收完成情况' : '签收时效'} queryData={queryFeedSignCount} />
      <div className={styles.feedLeftTopWarp} ref={signTimerRef}></div>
    </div>
  );
}
