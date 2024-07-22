/*
 * @fileTile:
 * @Description:车辆运行情况
 * @Autor: zsf
 * @Date: 2024-04-19 10:46:08
 * @LastEditTime: 2024-07-22 10:56:36
 */
import React, { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';

import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { getVehicleTransportStatistics } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';

export default function VehicleOperationBarchart(props: any) {
  const { dateRange, isOpenDatePanel, onCloseLeft, refreshFlag, deptNoStr } = props;
  const [loading, setLoading] = useState(true); //
  const VehicleOperationBarchartRef = useRef(null);
  const chartInstance = useRef(null);
  const findLongestElement = (array) => {
    const lengths = array.map((element) => element.length);
    const longestLength = Math.max(...lengths);
    return array.find((element) => element.length === longestLength);
  };
  const queryData = () => {
    setLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getVehicleTransportStatistics(params).then((res: any) => {
      if (res.code === 200) {
        const data = res.data;
        if (!data.length) {
          setLoading(false);
          return;
        }
        //  取出所有数据中的类型
        const maxData = data.map((it) => it.data) || [];
        // 取出newData中最长的元素（最完整的横坐标）
        const newData = findLongestElement(maxData);
        const arr = newData
          .filter((it) => it.orderTypeDesc !== '物流货车')
          .map((it: any) => it.orderTypeDesc);
        // const new_dataList = data.map((item: any) => {
        //   const new_data = item.data.filter((it) => it.orderTypeDesc !== '物流货车').reverse();
        //   return {
        //     ...item,
        //     data: new_data.map((it: any) => {
        //       return {
        //         ...it,
        //         name: it.orderTypeDesc,
        //         value: it.cnt,
        //       };
        //     }),
        //     type: 'bar',
        //     stack: 'total',
        //     label: {
        //       show: false,
        //     },
        //     barWidth: 10,
        //     itemStyle: {
        //       borderRadius: 50,
        //     },
        //   };
        // });
        const new_dataList = data.map((item: any) => {
          const new_data = item.data.filter((it) => it.orderTypeDesc !== '物流货车');
          return {
            name: item.name,
            type: 'bar',
            barWidth: 20,
            data: arr.map((item) => {
              return {
                name: item,
                value: new_data.find((it) => it.orderTypeDesc === item)?.cnt || 0,
                radioM: new_data.find((it) => it.orderTypeDesc === item)?.radioM || 0,
                radioY: new_data.find((it) => it.orderTypeDesc === item)?.radioY || 0,
                label: {
                  show: new_data.find((it) => it.orderTypeDesc === item)?.cnt ? true : false,
                  position: 'top',
                  color: '#fff',
                },
              };
            }),
            // data: new_data.map((it) => {
            //   return {
            //     ...it,
            //     name: it.orderTypeDesc,
            //     value: it.cnt,
            //     label: {
            //       show: it.cnt ? true : false,
            //       position: 'top',
            //       color: '#fff',
            //     },
            //   };
            // }),
          };
        });
        // 将arr和new_dataList颠倒
        setLoading(false);
        initCharts(arr, new_dataList);
      }
    });
  };
  const initCharts = (yAxisData: any, dataList: any) => {
    if (!VehicleOperationBarchartRef.current) return;
    chartInstance.current = echarts.init(VehicleOperationBarchartRef.current);

    const option = {
      color: ['#CA6DFF', '#FFA514', '#0095FF', '#00FFBF'],
      tooltip: {
        show: true,
        backgroundColor: 'rgba(10, 50 ,120,0.9)',
        borderColor: '#0062BF',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
          fontSize: 16,
        },
        formatter: function (p) {
          const html = `${p.seriesName}：${
            p.value
          }<br><span style="font-size:12px">环比：</span><span style="font-family: PingFang SC;font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${p.data.radioM > 0 ? '+' : ''}${
            p.data.radioM
          }</span><span style="margin-left:5px;font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${
            p.data.radioM > 0 ? '↑' : '↓'
          }</span><br><span style="font-size:12px">同比：</span><span style="font-size:12px;color:${
            p.data.radioM > 0 ? '#00FF55' : '#FF2C2C'
          }">${p.data.radioY > 0 ? '+' : ''}${
            p.data.radioY
          }</span><span style="margin-left:5px;font-size:12px;color:${
            p.data.radioY > 0 ? '#00FF55' : '#FF2C2C'
          }">${p.data.radioY > 0 ? '↑' : '↓'}</span>`;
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
        bottom: '7%',
        top: 60,
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: yAxisData,
          axisPointer: {
            type: 'shadow',
          },
          axisLabel: {
            color: '#fff',
          },
          axisLine: {
            show: false,
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          min: 1,
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: '#fff',
          },
          splitLine: {
            show: false,
          },
        },
      ],
      series: dataList,
      // series: [
      //   {
      //     name: 'Evaporation',
      //     type: 'bar',
      //     tooltip: {
      //       valueFormatter: function (value) {
      //         return value + ' ml';
      //       },
      //     },
      //     data: [2.0, 4.9, 7.0, 23.2, 25.6, 76.7, 135.6, 162.2, 32.6, 20.0, 6.4, 3.3],
      //   },
      //   {
      //     name: 'Precipitation',
      //     type: 'bar',
      //     tooltip: {
      //       valueFormatter: function (value) {
      //         return value + ' ml';
      //       },
      //     },
      //     data: [2.6, 5.9, 9.0, 26.4, 28.7, 70.7, 175.6, 182.2, 48.7, 18.8, 6.0, 2.3],
      //   },
      // ],
      // xAxis: {
      //   type: 'value',
      //   show: false,
      // },
      // yAxis: {
      //   type: 'category',
      //   data: yAxisData,
      //   axisLine: {
      //     show: false,
      //   },
      //   axisTick: {
      //     show: false,
      //   },
      //   axisLabel: {
      //     color: '#fff',
      //   },
      // },
      // series: dataList,
    };

    option && chartInstance.current.setOption(option);
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryData();
    }
  }, [isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData();
    }
  }, [refreshFlag]);

  useEffect(() => {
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
    <div className={styles.vehicleOperationBarchartWarp}>
      <BoxHeader title="车辆运行情况" onClose={onCloseLeft} />
      {loading ? (
        <div className={styles.barChartContent} ref={VehicleOperationBarchartRef}>
          <Loading tip="加载中" show={loading} />
        </div>
      ) : (
        <div className={styles.barChartContent} ref={VehicleOperationBarchartRef}></div>
      )}
    </div>
  );
}
