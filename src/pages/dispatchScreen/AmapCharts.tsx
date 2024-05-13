import React, { useRef, useEffect } from 'react';
import * as echarts from 'echarts'; //全局引入 ，可按需引入

import 'echarts-extension-amap';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import factory from './factory.json';
import { trackTooltip, vehicleTooltip } from './common';
import { getWayBillByFeedFactory } from '@/services/Screen';
import moment from 'moment';

let option = {};
export default function AmapCharts(props: any) {
  const { amapRouteSeries, amapCarSeries, AMapParams, feedFactory, dateRange } = props;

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
  //地图中心点
  const showCenter = () => {
    let defaultCenter = [117.2461, 32.0361];
    if (Array.isArray(amapRouteSeries) && amapRouteSeries.length) {
      const centerPoint =
        Array.isArray(amapRouteSeries) && amapRouteSeries.length
          ? amapRouteSeries[Math.floor(amapRouteSeries.length / 2)]
          : '';
      // 路线中心点
      defaultCenter = centerPoint ? centerPoint.coords[0] : [117.2461, 32.0361];
    } else if (Array.isArray(amapCarSeries) && amapCarSeries.length) {
      // 车辆位置
      defaultCenter = amapCarSeries[0].value;
    } else if (AMapParams.name) {
      defaultCenter = AMapParams.center;
    }
    return defaultCenter;
  };
  // 饲料厂点渲染
  const showFeedFactroy = () => {
    let defaultData = feedFactory;
    if (AMapParams.name) {
      defaultData = feedFactory.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }
    return defaultData;
  };
  const showProviceData = () => {
    let proviceData = [];
    if (Array.isArray(AMapParams.coordinates) && AMapParams.coordinates.length) {
      // 把一维数组分割成二维数组，并且二维数组中第一个元素等于
      var new_pl = [];
      for (var i = 0; i < AMapParams.coordinates[0].length - 1; i++) {
        new_pl.push([AMapParams.coordinates[0][i], AMapParams.coordinates[0][i + 1]]);
      }
      proviceData = new_pl.map((it) => {
        return {
          coords: it,
        };
      });
    }
    return proviceData;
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

    option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        padding: 0,
        enterable: true,
        transitionDuration: 1,
        backgroundColor: 'rgba(0, 25, 52, 0.5)',
        borderColor: '#0071D1',
        borderWidth: 0,
        textStyle: {
          color: '#fff',
        },
        formatter: function (params) {
          const { componentSubType, seriesName } = params;
          let tipHtml = '';
          if (seriesName === 'zhuchang') {
            tipHtml = `<div style="padding:5px">${params.name}</div>`;
          }
          if (componentSubType === 'scatter' && seriesName === '车辆实时点') {
            // 经过标记点
            // tipHtml = vehicleTooltip(params);
            tipHtml = '';
          } else if (componentSubType === 'lines') {
            if (seriesName === '车辆轨迹') {
              // 鼠标经过车辆轨迹线
              tipHtml = trackTooltip(params);
            }
          }
          return tipHtml;
        },
      },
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
          data: showFeedFactroy(),
        },
        {
          name: '车辆轨迹',
          type: 'lines',
          coordinateSystem: 'amap',
          zlevel: 6,
          polyline: true,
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
        {
          name: '省份',
          type: 'lines',
          coordinateSystem: 'amap',
          zlevel: 6,
          lineStyle: {
            type: 'dashed',
            width: 3,
            opacity: 1,
            curveness: 0,
            orient: 'horizontal',
            color: '#0071D1',
          },
          show: true,
          data: showProviceData(),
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

    chartInstance.current.on('click', (params) => {
      if (params.seriesName === 'siliaochang') {
        getWayBillByFeedFactory({
          startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
          endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
          limitSize: 3,
          factoryName: params.name,
        }).then((res: any) => {
          const new_option = {
            ...option,
            tooltip: {
              ...option.tooltip,
              formatter: function () {
                let tipHtml = vehicleTooltip(res.data);
                return tipHtml;
              },
            },
            // series: [
            //   ...option.series,
            //   {
            //     name: '航线',
            //     type: 'lines',
            //     zlevel: 2,
            //     effect: {
            //       show: true,
            //       period: 6, //箭头指向速度，值越小速度越快
            //       trailLength: 0, //特效尾迹长度[0,1]值越大，尾迹越长重
            //       symbol: 'arrow', //箭头图标
            //       symbolSize: 8, //图标大小
            //       color: '#ffa022',
            //     },
            //     lineStyle: {
            //       normal: {
            //         color: '#ffa022',
            //         width: 2, //尾迹线条宽度
            //         opacity: 1, //尾迹线条透明度
            //         curveness: 0.2, //尾迹线条曲直度
            //       },
            //     },
            //     data: [
            //       {
            //         fromName: '黑龙江',
            //         toName: '珠海',
            //         coords: [
            //           [120.0586, 32.915],
            //           [120.498, 29.0918],
            //         ],
            //       },
            //       {
            //         fromName: '黑龙江',
            //         toName: '舒兰',
            //         coords: [
            //           [120.0586, 32.915],
            //           [118.7402, 36.4307],
            //         ],
            //       },
            //     ],
            //   },
            // ],
          };
          option = new_option;
          chartInstance.current?.setOption({
            ...new_option,
          });
        });
      }
    });

    // 离开地图 清除tooltip
    chartInstance.current.on('mouseout', () => {
      var zoomLevel = chartInstance.current.getOption().amap[0].zoom;
      var center = chartInstance.current.getOption().amap[0].center;
      const new_option = {
        ...option,
        amap: {
          ...option.amap,
          zoom: zoomLevel,
          center: center,
        },
        tooltip: {
          ...option.tooltip,
          formatter: function (params) {
            const { componentSubType, seriesName } = params;
            let tipHtml = '';
            if (seriesName === 'zhuchang') {
              tipHtml = `<div style="padding:5px">${params.name}</div>`;
            }
            if (componentSubType === 'scatter' && seriesName === '车辆') {
              // 经过标记点
              // tipHtml = vehicleTooltip(params);
              tipHtml = '';
            } else if (componentSubType === 'lines') {
              if (seriesName === '车辆轨迹') {
                // 鼠标经过车辆轨迹线
                tipHtml = trackTooltip(params);
              }
            }
            return tipHtml;
          },
        },
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
    });
  };

  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };

  return <div ref={amapChartRef} className={styles.AmapChartsContainer} id="amapCharts"></div>;
}
