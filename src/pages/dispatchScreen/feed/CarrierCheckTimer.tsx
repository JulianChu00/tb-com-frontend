/*
 * @Author: zsf
 * @Date: 2024-10-18 11:06:12
 * @fileName:
 * @LastEditTime: 2024-10-21 11:16:53
 * @Description:
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import BoxHeader from '../components/BoxHeader';
import { getFeedAvgAuditTimes, getFeedAuditCount } from '@/services/Screen';
import moment from 'moment';
import NoData from '../components/NoData';
import { Loading } from '@/components/Loading';
export default function CarrierCheckTimer(props: any) {
  const { deptNoStr, currentMonth } = props;
  const [dateType, setDateType] = useState('1');
  const [loading, setLoading] = useState(false);
  const [chartsData, setChartsData] = useState([]);
  const carrierCheckRef = useRef(null);

  const chartInstance = useRef(null);
  const queryData = (type?: string) => {
    setDateType(type || '1');
  };
  // 初审时效
  const gqueryFeedAvgAuditTimes = () => {
    setLoading(true);
    const params = {
      startMonth: moment(currentMonth).format('YYYY-MM'),
    };
    getFeedAvgAuditTimes({ ...params }).then((res: any) => {
      if (res.code === 200) {
        const newData = res.data.map((it) => {
          return {
            ...it,
            value: it.avg_times,
            label: it.dept_name,
          };
        });
        setLoading(false);
        setChartsData(newData);
        initCharts(newData);
      } else {
        setLoading(false);
        setChartsData([]);
      }
    });
  };
  // 初审次数
  const queryFeedAuditCount = (type?: string) => {
    const queryType = type || dateType;
    setDateType(queryType);
    const lastDaysNum = queryType == '1' ? 7 : 15;
    setLoading(true);

    const params = {
      // moment获取前15天
      // startDate: moment().subtract(lastDaysNum, 'days').format('YYYY-MM-DD 00:00:00'),
      // endDate: moment().format('YYYY-MM-DD 23:59:59'),
      startDate: '2024-06-15 00:00:00',
      endDate: '2024-10-01 00:00:00',
      deptNoStr: '202',
      // deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getFeedAuditCount({ ...params }).then((res: any) => {
      if (res.code === 200) {
        setLoading(false);
        setChartsData(res.data);
        initTimesCharts(res.data);
      } else {
        setLoading(false);
        setChartsData([]);
      }
    });
  };

  const initCharts = (chartsData: any) => {
    if (!chartsData || !chartsData.length) return;

    if (!carrierCheckRef.current) return;
    chartInstance.current = echarts.init(carrierCheckRef.current);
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
          const name = params.data.label;
          const value = params.data.value;
          const radio = params.data.radio;
          const showRadio = !radio ? '-' : radio > 0 ? `${radio}%↑` : `${radio}%↓`;
          const color = !radio ? '#fff' : radio > 0 ? '#FF2C2C' : '#00FF55';

          return `<div style="color: #FFFFFF;font-family: PingFang SC;padding: 10px;background: rgba(10, 50, 120, 0.9);border-radius: 4px;border: 1px solid #0062BF;">
          <div style="font-size: 14px;">${name}：${value}小时</div>
          <div style="font-size: 12px;">
          <span>同比</span>
          <span style="color:${color}">${showRadio}</span>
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
          name: '初审时效',
          type: 'bar',
          data: chartsData,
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
    if (deptNoStr && deptNoStr.length) {
      queryFeedAuditCount();
    } else {
      gqueryFeedAvgAuditTimes();
    }
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [deptNoStr, currentMonth]);
  const initTimesCharts = (chartsData: any) => {
    if (!chartsData || !chartsData.length) return;

    if (!carrierCheckRef.current) return;
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(carrierCheckRef.current);
      chartInstance.current.clear();
    }

    const xAxisData = chartsData.map((item: any) => item.date_value);
    const seriesTotal = chartsData.map((item: any) => {
      return {
        ...item,
        value: item.total,
        label: item.date_value,
      };
    });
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
          <div style="font-size: 14px;">${params.data.date_value}</div>
          <div style="font-size: 12px;">运单总数：${params.data.total}</div>
          <div style="font-size: 12px;">完成初审：${params.data.cnt}</div>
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
          name: '完成初审',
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
      <BoxHeader
        title={deptNoStr && deptNoStr.length ? '承运商初审完成情况' : '承运商初审时效'}
        queryData={queryFeedAuditCount}
      />
      {loading ? (
        <div className={styles.feedLeftTopWarp}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : chartsData && chartsData.length ? (
        <div className={styles.feedLeftTopWarp} ref={carrierCheckRef}></div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
