import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts'; //全局引入 ，可按需引入

import 'echarts-extension-amap';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import factory from './factory.json';

export default function AmapCharts(props: any) {
  const { amapRouteSeries, amapCarSeries, AMapParams, feedFactory } = props;

  const orderTypeDesc =
    Array.isArray(amapRouteSeries) && amapRouteSeries.length
      ? amapRouteSeries[0].orderTypeDesc
      : '饲料';

  const amapChartRef = useRef(null);
  const chartInstance = useRef(null);
  useEffect(() => {
    initMap();
    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [amapRouteSeries]);
  //
  const showCenter = () => {
    let defaultCenter = [117.2461, 32.0361];
    if (Array.isArray(amapRouteSeries) && amapRouteSeries.length) {
      const centerPoint =
        Array.isArray(amapRouteSeries) && amapRouteSeries.length
          ? amapRouteSeries[Math.floor(amapRouteSeries.length / 2)]
          : '';
      // 路线中心点
      defaultCenter = centerPoint ? centerPoint.coords[0] : [117.2461, 32.0361];
    } else {
      if (Array.isArray(amapCarSeries) && amapCarSeries.length) {
        // 车辆位置
        defaultCenter = amapCarSeries[0].value;
      }
    }
    return defaultCenter;
  };

  const initMap = () => {
    chartInstance.current = echarts.init(amapChartRef.current);
    const newFactory = factory.filter((it) => it['精度'] && it['纬度']);
    const pigFactory = newFactory.map((item) => {
      return {
        name: item['场名'],
        value: [item['精度'], item['纬度']],
      };
    });

    // 把一维数组分割成二维数组，并且二维数组中第一个元素等于
    // var new_pl = [];
    // for (var i = 0; i < AMapParams.coordinates[0].length - 1; i++) {
    //   new_pl.push([AMapParams.coordinates[0][i], AMapParams.coordinates[0][i + 1]]);
    // }
    // const proviceData = new_pl.map((it) => {
    //   return {
    //     coords: it,
    //   };
    // });

    const option = {
      backgroundColor: 'transparent',
      //amap地图配置
      amap: {
        center: showCenter(),
        mapStyle: 'amap://styles/macaron', //地图样式白色
        roam: true,
        zoom: orderTypeDesc === '食品' ? 7 : AMapParams.zoom ? AMapParams.zoom : 9, //缩放
      },
      animation: true,
      series: [
        {
          name: 'zhuchang',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          symbolSize: 10,
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            color: '#00ffbf',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(0 ,255 ,191,0.3)',
            borderWidth: 8,
          },
          label: {
            show: false,
          },
          data: pigFactory,
        },
        {
          name: 'siliaochang',
          type: 'scatter', //饲料厂
          coordinateSystem: 'amap',
          symbolSize: 10,
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            color: '#FFCD00',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(255,205, 0,0.3)',
            borderWidth: 8,
          },
          label: {
            show: false,
          },
          data: feedFactory,
        },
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
            color: '#3777FF',
          },
          show: true,
          data: amapRouteSeries,
        },
        // {
        //   name: '省份',
        //   type: 'lines',
        //   coordinateSystem: 'amap',
        //   zlevel: 6,
        //   lineStyle: {
        //     type: 'dashed',
        //     width: 3,
        //     opacity: 1,
        //     curveness: 0,
        //     orient: 'horizontal',
        //     color: '#0071D1',
        //   },
        //   show: true,
        //   data: proviceData,
        // },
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
            color: '#1E66FF',
            fontSize: 18,
          },
          data:
            Array.isArray(amapRouteSeries) && amapRouteSeries.length
              ? [
                  {
                    name: '起点',
                    value: amapRouteSeries[0].coords[0],
                  },
                ]
              : [],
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
            color: '#1E66FF',
            fontSize: 18,
          },
          data:
            Array.isArray(amapRouteSeries) && amapRouteSeries.length
              ? [
                  {
                    name: '终点',
                    value: amapRouteSeries[amapRouteSeries.length - 1].coords[0],
                  },
                ]
              : [],
        },
        {
          name: '车辆实时点',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/cheliang.png`, // 自定义散点样式
          symbolSize: [30, 30], // 散点大小
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: false,
          },
          data: amapCarSeries,
        },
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
