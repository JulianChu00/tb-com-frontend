import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts'; //全局引入 ，可按需引入

import 'echarts-extension-amap';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';

export default function AmapCharts(props: any) {
  const { amapRouteSeries, amapCarSeries } = props;
  const centerPoint =
    Array.isArray(amapRouteSeries) && amapRouteSeries.length
      ? amapRouteSeries[Math.floor(amapRouteSeries.length / 2)]
      : '';

  const center = centerPoint ? centerPoint.coords[0] : '';
  const amapChartRef = useRef(null);
  const chartInstance = useRef(null);
  useEffect(() => {
    initMap();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [amapRouteSeries]);

  const initMap = () => {
    chartInstance.current = echarts.init(amapChartRef.current);
    const option = {
      backgroundColor: 'transparent',
      //amap地图配置
      amap: {
        center: amapRouteSeries.length ? center : [117.2461, 32.0361],
        mapStyle: 'amap://styles/macaron', //地图样式白色
        roam: true,
        zoom: 6, //缩放
      },
      animation: true,
      series: [
        {
          name: '车辆轨迹',
          type: 'lines',
          coordinateSystem: 'amap',
          zlevel: 6,
          lineStyle: {
            type: 'solid',
            width: 5,
            opacity: 1,
            curveness: 0,
            orient: 'horizontal',
            color: '#21FF4D',
          },
          show: true,
          data: amapRouteSeries,
        },
        {
          name: '起点',
          type: 'scatter', //可以用来添加车辆、猪只坐标点
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/track_start.png`, // 自定义散点样式
          symbolSize: [30, 35], // 散点大小
          symbolOffset: [0, '-50%'],
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: true,
            formatter: (p) => {
              return Array.isArray(amapRouteSeries) && amapRouteSeries.length
                ? `${amapRouteSeries[0].startPoint}`
                : '';
            },
            position: 'top',
            color: 'rgb(17 ,165,226)',
            // color: 'rgb(17, 226, 226)',
            fontSize: 18,
          },
          data: [
            {
              name: '起点',
              value:
                Array.isArray(amapRouteSeries) && amapRouteSeries.length
                  ? amapRouteSeries[0].coords[0]
                  : [],
            },
          ],
        },
        {
          name: '终点',
          type: 'scatter', //可以用来添加车辆、猪只坐标点
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/track_end.png`, // 自定义散点样式
          symbolSize: [30, 35], // 散点大小
          symbolOffset: [0, '-50%'],
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: true,
            formatter: () => {
              return amapRouteSeries.length ? `${amapRouteSeries[0].endPoint}` : '';
            },
            position: 'top',
            // color: 'rgb(17, 226, 226)',
            color: 'rgb(17 ,165,226)',
            fontSize: 18,
          },
          data: [
            {
              name: '终点',
              value: amapRouteSeries.length
                ? amapRouteSeries[amapRouteSeries.length - 1].coords[0]
                : [],
            },
          ],
        },
        // {
        //   name: '车辆实时点',
        //   type: 'scatter', //猪场
        //   coordinateSystem: 'amap',
        //   symbol: `image://${IMAGE_PATH}/screen/cheliang.png`, // 自定义散点样式
        //   symbolSize: [50, 50], // 散点大小
        //   hoverAnimation: true,
        //   zlevel: 1,
        //   itemStyle: {
        //     opacity: 1, // 设置透明度为1（不透明）
        //   },
        //   label: {
        //     show: false,
        //   },
        //   data: amapCarSeries,
        // },
      ],
    };

    chartInstance.current.setOption(option);
  };

  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };

  return <div ref={amapChartRef} className={styles.AmapChartsContainer} id="amapCharts"></div>;
}
