/*
 * @fileTile:
 * @Description:车辆运行情况
 * @Autor: zsf
 * @Date: 2024-04-19 10:46:08
 * @LastEditTime: 2024-05-07 16:00:38
 */
import React, { useEffect, useState } from 'react';
import * as echarts from 'echarts';

import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { getVehicleTransportStatistics } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';

export default function VehicleOperationBarchart(props: any) {
  const { dateRange, isOpenDatePanel } = props;
  const [loading, setLoading] = useState(true); //
  const queryData = () => {
    setLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
    };
    getVehicleTransportStatistics(params).then((res: any) => {
      if (res.code === 200) {
        const data = res.data;
        if (!data.length) {
          setLoading(false);
          return;
        }
        const newData = data[0].data;
        const arr = newData
          .filter((it) => it.orderTypeDesc !== '物流货车')
          .map((it: any) => it.orderTypeDesc);
        const new_dataList = data.map((item: any) => {
          const new_data = item.data.filter((it) => it.orderTypeDesc !== '物流货车').reverse();
          return {
            ...item,
            data: new_data.map((it: any) => {
              return {
                ...it,
                name: it.orderTypeDesc,
                value: it.cnt,
              };
            }),
            type: 'bar',
            stack: 'total',
            label: {
              show: false,
              // normal: {
              //   distance: 10,
              //   align: 'center',
              //   verticalAlign: 'middle',
              //   show: true,
              //   position: 'top',
              //   color: '#fff',
              // },
            },
            barWidth: 10,
            itemStyle: {
              borderRadius: 50,
            },
          };
        });
        // 将arr和new_dataList颠倒
        setLoading(false);
        initCharts(arr.reverse(), new_dataList);
      }
    });
  };
  const initCharts = (yAxisData: any, dataList: any) => {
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
          const html = `${p.seriesName}：${p.value}<br><span style="font-size:12px">环比：</span><span style="font-family: PingFang SC;font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${p.data.radioM > 0 ? '+' : ''}${p.data.radioM}</span><span style="margin-left:5px;font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${
            p.data.radioM > 0 ? '↑' : '↓'
          }</span><br><span style="font-size:12px">同比：</span><span style="font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${p.data.radioY > 0 ? '+' : ''}${p.data.radioY}</span><span style="margin-left:5px;font-size:12px;color:${
            p.data.radioY > 0 ? '#00FF55' : '#FF2C2C'
          }">${
            p.data.radioY > 0 ? '↑' : '↓'
          }</span>`;
          return html;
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
        top: 50,
        containLabel: true,
      },
      xAxis: {
        type: 'value',
        show: false,
      },
      yAxis: {
        type: 'category',
        // data: ['物流货车', '冷链', '饲料', '拉猪'],
        data: yAxisData,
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
      series: dataList,
      // series: [
      //   {
      //     name: '待接单',
      //     type: 'bar',
      //     stack: 'total',
      //     label: {
      //       show: false,
      //     },
      //     barWidth: 8,
      //     itemStyle: {
      //       borderRadius: 50,
      //     },

      //     data: [320, 302, 301, 334],
      //   },
      //   {
      //     name: '待发车',
      //     type: 'bar',
      //     stack: 'total',

      //     label: {
      //       show: false,
      //     },
      //     barWidth: 8,
      //     itemStyle: {
      //       borderRadius: 50,
      //     },

      //     data: [120, 132, 101, 134],
      //   },
      //   {
      //     name: '进行中',
      //     type: 'bar',
      //     stack: 'total',
      //     label: {
      //       show: false,
      //     },
      //     barWidth: 10,
      //     itemStyle: {
      //       borderRadius: 50,
      //     },

      //     data: [220, 182, 191, 234],
      //   },
      //   {
      //     name: '已完成',
      //     type: 'bar',
      //     stack: 'total',
      //     label: {
      //       show: false,
      //     },
      //     barWidth: 8,
      //     itemStyle: {
      //       borderRadius: 50,
      //     },
      //     data: [150, 212, 201, 154],
      //   },
      // ],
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
      {loading ? (
        <div className={styles.barChartContent}>
          <Loading tip="加载中" show={loading} />
        </div>
      ) : (
        <div className={styles.barChartContent} id="VehicleOperationBarchart"></div>
      )}
    </div>
  );
}
