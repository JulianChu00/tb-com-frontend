import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as echarts from 'echarts'; //全局引入 ，可按需引入
import china from './China.json';
import { history } from 'umi';

import 'echarts-extension-amap';
import styles from './amapChart.less';
import { IMAGE_PATH } from '@/utils/common';
import {
  getLineData,
  setLinesData,
  trackTooltip,
  vehicleTooltip,
  mapLegendMap,
  feedTooltip,
  getPlateNumberObj,
  throttleTime,
} from './common';
import CarToolTipBox from './businessDashboard/CarToolTipBox';

import {
  getWayBillByBreedingUnit,
  getWayBillByFeedFactory,
  getWayBillFoodByFactory,
  getWayBillFoodByCustomer,
} from '@/services/Screen';
import moment from 'moment';
import { connect } from 'dva';
import _ from 'lodash';
import { useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
const Name_Space = 'globalDva';
const ZOOM_LEVEL = 9;
let searchCarRoute: any = null;

let option = {};
let carListData = [];
function AmapCharts(props: any) {
  const isBusinessPage = history.location.pathname === '/statistics/businessDashboard'; //是否来自业务看板
  const { globalDva, dispatch } = props;
  const { filterBiztype, initAnbormalCarList } = globalDva;
  const {
    amapRouteSeries,
    amapCarSeries,
    AMapParams,
    feedFactory,
    pigFactory,
    anbormalCarList,
    carList,
    dateRange,
    truckPlanData,
    speedRouteList,
    jamRouteList,
    severeJamRouteList,
    stopPointData,
    handleClickAbnormalCar,
    foodFactory,
    foodCustomer,
  } = props;
  const [carToolXY, setCarToolXY] = useState({
    left: 0,
    top: 0,
  });
  const [carTooltipData, setCarTooltipData] = useState({});
  const [isShowPlateNumber, setIsShowPlateNumber] = useState(false); //默认隐藏车牌号
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常告警弹窗
  const [alarmList, setAlarmList] = useState([]); //异常告警数据

  const orderTypeDesc =
    Array.isArray(amapRouteSeries) && amapRouteSeries.length
      ? amapRouteSeries[0].orderTypeDesc
      : '饲料';

  const amapChartRef = useRef(null);
  const chartInstance = useRef(null);
  const unsubscribe = useUnsubscribe();
  useEffect(() => {
    unsubscribe(searchCarRoute);
    searchCarRoute = useSubscribe('searchCarRoute', function (msg: any, result: any) {
      const isClear = result.isClear || false;
      if (isClear) {
        setCarToolXY({ left: 0, top: 0 });
      }
    });
  }, []);

  useEffect(() => {
    initMap();

    window.addEventListener('resize', resizeChart);
    // 清理函数，移除事件监听
    return () => window.removeEventListener('resize', resizeChart);
  }, [
    amapRouteSeries,
    anbormalCarList,
    amapCarSeries,
    truckPlanData,
    speedRouteList,
    jamRouteList,
    severeJamRouteList,
    stopPointData,
  ]);
  // 猪场
  useEffect(() => {
    setPigFactory();
    // 清理函数，移除事件监听
  }, [pigFactory]);

  // 饲料厂
  useEffect(() => {
    setFeedFactory();
    // 清理函数，移除事件监听
  }, [feedFactory]);
  // 客户
  useEffect(() => {
    setFoodCustomer();
    // 清理函数，移除事件监听
  }, [foodCustomer]);
  // 工厂
  useEffect(() => {
    setFoodFactory();
    // 清理函数，移除事件监听
  }, [foodFactory]);
  const setPigFactory = () => {
    const zhuchangIndex = option.series.findIndex((item) => item.name === 'zhuchang');
    const pigOfBillIndex = option.series.findIndex((item) => item.name === 'pigOfBill');
    if (zhuchangIndex > -1) {
      option.series[zhuchangIndex].data = showPigFactroy();
      option.series[pigOfBillIndex].data = showPigFactroyOfBill();
      chartInstance.current?.setOption(option);
      chartInstance.current?.resize();
    } else {
      option.series.push(
        {
          name: 'zhuchang',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          symbolSize: 6,
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            color: '#00ffbf',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(0 ,255 ,191,0.3)',
            borderWidth: 4,
          },
          label: {
            show: false,
          },
          data: showPigFactroy(),
        },
        {
          name: 'pigOfBill', //有单据的猪场
          type: 'effectScatter',
          coordinateSystem: 'amap',
          data: showPigFactroyOfBill(),
          symbolSize: 10,
          showEffectOn: 'render',
          rippleEffect: {
            brushType: 'stroke',
          },
          hoverAnimation: true,
          label: {
            show: false,
          },
          itemStyle: {
            normal: {
              color: '#00ffbf',
              shadowBlur: 10,
              shadowColor: 'rgba(0 ,255 ,191,0.3)',
            },
          },
          zlevel: 3,
        },
      );
    }
  };
  // 饲料厂
  const setFeedFactory = () => {
    const siliaochangIndex = option.series.findIndex((item) => item.name === 'siliaochang');
    const feedOfBillIndex = option.series.findIndex((item) => item.name === 'feedOfBill');

    if (siliaochangIndex > -1) {
      option.series[siliaochangIndex].data = showFeedFactroy();
      option.series[feedOfBillIndex].data = showFeedFactroyOfBill();
      chartInstance.current?.setOption(option);
      chartInstance.current?.resize();
    } else {
      option.series.push(
        {
          name: 'siliaochang',
          type: 'scatter', //饲料厂
          coordinateSystem: 'amap',
          symbolSize: 6,
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            color: '#FFCD00',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(255,205, 0,0.3)',
            borderWidth: 4,
          },
          label: {
            show: false,
          },
          data: showFeedFactroy(),
        },
        {
          name: 'feedOfBill', //有单据的饲料厂
          type: 'effectScatter',
          coordinateSystem: 'amap',
          data: showFeedFactroyOfBill(),
          symbolSize: 10,
          showEffectOn: 'render',
          rippleEffect: {
            brushType: 'stroke',
          },
          hoverAnimation: true,
          label: {
            show: false,
          },
          itemStyle: {
            normal: {
              color: '#FFCD00',
              shadowBlur: 10,
              shadowColor: 'rgba(255,205, 0,0.3)',
            },
          },
          zlevel: 3,
        },
      );
    }
  };
  // 客户
  const setFoodCustomer = () => {
    const foodCustomerIndex = option.series.findIndex((item) => item.name === 'foodCustomer');
    if (foodCustomerIndex > -1) {
      option.series[foodCustomerIndex].data = showFoodCustomer();
      chartInstance.current?.setOption(option);
      chartInstance.current?.resize();
    } else {
      option.series.push({
        name: 'foodCustomer',
        type: 'scatter', //客户
        coordinateSystem: 'amap',
        symbol: `image://${IMAGE_PATH}/screen/customer.png`, // 自定义散点样式
        symbolSize: [15, 15], // 散点大小
        hoverAnimation: true,
        zlevel: 1,
        itemStyle: {
          color: '#FFCD00',
          opacity: 1, // 设置透明度为1（不透明）
          borderColor: 'rgba(255,205, 0,0.3)',
          borderWidth: 4,
        },
        label: {
          show: false,
        },
        data: showFoodCustomer(),
      });
    }
  };
  // 工厂
  const setFoodFactory = () => {
    const foodFactoryIndex = option.series.findIndex((item) => item.name === 'foodFactory');
    if (foodFactoryIndex > -1) {
      option.series[foodFactoryIndex].data = foodFactory;
      chartInstance.current?.setOption(option);
      chartInstance.current?.resize();
    } else {
      option.series.push({
        name: 'foodFactory',
        type: 'scatter',
        coordinateSystem: 'amap',
        symbol: `image://${IMAGE_PATH}/screen/foodFactory.png`, // 自定义散点样式
        symbolSize: [30, 30], // 散点大小
        hoverAnimation: true,
        zlevel: 2,
        itemStyle: {
          color: '#FFCD00',
          opacity: 1, // 设置透明度为1（不透明）
          borderColor: 'rgba(255,205, 0,0.3)',
          borderWidth: 4,
        },
        label: {
          show: false,
        },
        data: foodFactory,
      });
    }
  };
  // 设置路线
  useEffect(() => {
    // 监听echarts中amap层级缩放事件
    chartInstance.current?.on('amaproam', function (params) {
      var zoomLevel = chartInstance.current.getOption().amap[0].zoom;
      if (zoomLevel < ZOOM_LEVEL) {
        debouncedFunction(carListData);
      } else {
        debouncedFunction(carListData);
      }
    });
    carListData = carList;
    setCarListPoint(carList);
    // 清理函数，移除事件监听
  }, [carList]);
  //地图中心点
  const showCenter = () => {
    let defaultCenter = [117.2461, 32.0361];
    // 优先看车
    if (Array.isArray(amapCarSeries) && amapCarSeries.length) {
      defaultCenter = amapCarSeries[0].value;
    } else if (Array.isArray(truckPlanData) && truckPlanData.length) {
      const centerPoint =
        Array.isArray(truckPlanData) && truckPlanData.length
          ? truckPlanData[Math.floor(truckPlanData.length / 2)]
          : '';
      // 路线中心点
      defaultCenter = centerPoint ? centerPoint.coords[0] : [117.2461, 32.0361];
    } else if (AMapParams.name) {
      defaultCenter = AMapParams.center;
    }
    return defaultCenter;
  };
  // 饲料厂点渲染
  const showFeedFactroy = () => {
    const filterData = feedFactory.filter((item) => !item.orderCount);
    let defaultData = filterData;
    if (AMapParams.name) {
      defaultData = filterData.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }
    return defaultData;
  };
  // 有单据的饲料厂
  const showFeedFactroyOfBill = () => {
    const filterData = feedFactory.filter((item) => item.orderCount);
    let defaultData = filterData;
    if (AMapParams.name) {
      defaultData = filterData.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }
    return defaultData;
  };
  // 猪场渲染
  const showPigFactroy = () => {
    const filterData = pigFactory.filter((item) => !item.count);
    let defaultData = filterData;
    if (AMapParams.name) {
      defaultData = filterData.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }
    return defaultData;
  };
  // 猪场渲染--有单据的
  const showPigFactroyOfBill = () => {
    const filterData = pigFactory.filter((item) => item.count);
    let defaultData = filterData;

    if (AMapParams.name) {
      defaultData = filterData.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }

    return defaultData;
  };
  // 客户渲染
  const showFoodCustomer = () => {
    let defaultData = foodCustomer || [];
    if (AMapParams.name && defaultData.length) {
      defaultData = foodCustomer.filter((it: any) => it.province.indexOf(AMapParams.name) > -1);
    }
    return defaultData;
  };
  // 标记省份区域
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
  // 设置统一tooltip
  const setFormatterToolTip = (params) => {
    const { componentSubType, seriesName } = params;
    let tipHtml = '';
    if (
      ['siliaochang', 'feedOfBill', 'plateNumber', 'foodFactory', 'foodCustomer'].includes(
        seriesName,
      )
    ) {
      tipHtml = `<div style="padding:5px">${params.name}</div>`;
    }
    if (['zhuchang', 'pigOfBill'].includes(seriesName)) {
      tipHtml = feedTooltip(params);
    }
    if (componentSubType === 'scatter' && seriesName === '车辆实时点') {
      // 经过标记点
      // tipHtml = vehicleTooltip(params);
      tipHtml = '';
    } else if (componentSubType === 'lines') {
      if (seriesName === '车辆轨迹' || seriesName === '导航路线') {
        // 鼠标经过车辆轨迹线
        tipHtml = trackTooltip(params);
      }
    }
    return tipHtml;
  };
  //地图车辆-车牌号显示
  const setCarListPoint = (dataList: any) => {
    // 将dataList按照region_province分组生成新的数组
    const groupedData = dataList.reduce((acc: any, curr: any) => {
      const region = curr.region_province;
      if (!acc[region]) {
        acc[region] = [];
      }
      acc[region].push(curr);
      return acc;
    }, {});
    let new_carListData = [];
    for (let key in groupedData) {
      if (key) {
        // 找出China.json中properties.name跟key相同的省份cp
        const features = china.features;
        const proviceLocation = features.find((it) => it.properties.name === key)?.properties.cp;
        new_carListData.push({
          name: key,
          number: groupedData[key].length,
          value: proviceLocation,
        });
      }
    }
    var zoomLevel = chartInstance.current.getOption().amap[0].zoom;
    var center = chartInstance.current.getOption().amap[0].center;
    // 饲料车
    const feedCarList = dataList.filter((item) => item.order_type === '饲料');
    // 猪只车
    const pigCarList = dataList.filter((item) => item.order_type === '猪只');
    // 冷链车
    const coldCarList = dataList.filter((item) => item.order_type === '食品');

    const plateNumberPigIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberPig',
    );
    const plateNumberFeedIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberFeed',
    );
    const plateNumberColdIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberCold',
    );
    const plateCircleIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberCircle',
    );
    const plateNumberIndex = option.series.findIndex((item: any) => item.name === 'plateNumber');
    // zoomLevel小于ZOOM_LEVEL  展示数字
    if (zoomLevel < ZOOM_LEVEL) {
      if (plateCircleIndex > -1) {
        // 删除索引为plateNumberIndex的数据
        option.series[plateCircleIndex].data = new_carListData;

        if (plateNumberPigIndex > -1) {
          option.series[plateNumberPigIndex].data = [];
          option.series[plateNumberFeedIndex].data = [];
          option.series[plateNumberColdIndex].data = [];
        }
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
      } else {
        if (plateNumberPigIndex > -1) {
          option.series[plateNumberPigIndex].data = [];
          option.series[plateNumberFeedIndex].data = [];
          option.series[plateNumberColdIndex].data = [];
        }
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
        option.series.push({
          name: 'plateNumberCircle',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          data: new_carListData,
          symbolSize: [100, 100], // 散点大小
          zlevel: 50,
          // symbolOffset: [0, '-50%'],
          symbol: `image://${IMAGE_PATH}/screen/carNumber.png`, // 自定义散点样式
          label: {
            show: true,
            color: '#0FC2FF',
            fontSize: 28,
            position: 'inside',
            fontFamily: 'Impact',
            padding: [3, 5],
            offset: [5, 0],
            formatter: (params: any) => {
              return params.data.number;
            },
          },
        });
      }
    } else {
      if (plateNumberPigIndex > -1) {
        option.series[plateNumberPigIndex].data = pigCarList;
        option.series[plateNumberFeedIndex].data = feedCarList;
        option.series[plateNumberColdIndex].data = coldCarList;
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
        if (plateCircleIndex > -1) {
          option.series[plateCircleIndex].data = [];
        }
      } else {
        if (plateCircleIndex > -1) {
          option.series[plateCircleIndex].data = [];
        }

        option.series.push(
          {
            name: 'plateNumberPig',
            type: 'scatter', //猪场
            coordinateSystem: 'amap',
            hoverAnimation: true,
            data: pigCarList,
            ...getPlateNumberObj(),
            label: {
              ...getPlateNumberObj().label,
              show: isShowPlateNumber,
            },
          },
          {
            name: 'plateNumberFeed',
            type: 'scatter', //猪场
            coordinateSystem: 'amap',
            hoverAnimation: true,
            data: feedCarList,
            ...getPlateNumberObj('icon05_slc.png'),
            label: {
              ...getPlateNumberObj('icon05_slc.png').label,
              show: isShowPlateNumber,
            },
          },
          {
            name: 'plateNumberCold',
            type: 'scatter', //猪场
            coordinateSystem: 'amap',
            hoverAnimation: true,
            data: coldCarList,
            ...getPlateNumberObj('icon_ll.png'),
            label: {
              ...getPlateNumberObj('icon_ll.png').label,
              show: isShowPlateNumber,
            },
          },
        );
        if (!isBusinessPage) {
          option.series.push({
            name: 'plateNumber',
            type: 'scatter', //猪场
            coordinateSystem: 'amap',
            hoverAnimation: true,
            data: carList,
            ...getPlateNumberObj(),
            label: {
              ...getPlateNumberObj().label,
              show: isShowPlateNumber,
            },
          });
        }
      }
    }
    option.amap.zoom = zoomLevel;
    option.amap.center = center;
    chartInstance.current?.setOption({
      ...option,
    }); //绘图
  };
  // 获取起点
  const getStartPoint = () => {
    let startPoint = '';
    let startPointCoords = [];
    if (Array.isArray(truckPlanData) && truckPlanData.length) {
      startPoint = truckPlanData[0].loadingFarm;
      startPointCoords = [
        {
          name: '起点',
          value: truckPlanData[0].coords[0],
        },
      ];
    } else if (Array.isArray(amapRouteSeries) && amapRouteSeries.length) {
      startPoint = amapRouteSeries[0].loadingFarm;
      startPointCoords = [
        {
          name: '起点',
          value: amapRouteSeries[0].coords[0],
        },
      ];
    }
    return {
      startPoint,
      startPointCoords,
    };
  };
  // 获取终点
  const getEndPoint = () => {
    let endPoint = '';
    let endPointCoords = [];
    if (Array.isArray(truckPlanData) && truckPlanData.length) {
      endPoint = truckPlanData[0].unloadingFarm;
      endPointCoords = [
        {
          name: '起点',
          value: truckPlanData[truckPlanData.length - 1].coords[0],
        },
      ];
    } else if (Array.isArray(amapRouteSeries) && amapRouteSeries.length) {
      endPoint = amapRouteSeries[0].unloadingFarm;
      endPointCoords = [
        {
          name: '起点',
          value: amapRouteSeries[amapRouteSeries.length - 1].coords[0],
        },
      ];
    }
    return {
      endPoint,
      endPointCoords,
    };
  };
  // 点击食品工厂 查询进出场数据
  const handleFoodFactoryData = (factoryData: any) => {
    const { factory } = factoryData;
    getWayBillFoodByFactory({
      startDate: moment(dateRange.current[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange.current[1]).format('YYYY-MM-DD'),

      limitSize: 100,
      factoryName: factory,
    }).then((res: any) => {
      if (res.code !== 200) return;
      const { fromList, toList } = res.data;
      // 过滤掉经纬度为Null或者0的数据
      const fromLineData = getLineData(fromList);
      const toLineData = getLineData(toList);
      const seriesData = setLinesData(option, fromLineData, toLineData);
      const new_option = {
        ...option,
        tooltip: {
          ...option.tooltip,
          formatter: function () {
            let tipHtml = vehicleTooltip({
              ...res.data,
              orderType: '食品',
            });
            return tipHtml;
          },
        },
        series: seriesData.map((item: any) => {
          return {
            ...item,
            coordinateSystem: 'amap',
          };
        }),
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
    });
  };
  // 点击食品客户 查询进出场数据
  const handleFoodCustomerData = (factoryData: any) => {
    const { customer_name, customer_code, delivery_location } = factoryData;
    getWayBillFoodByCustomer({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      customerCode: customer_code,
      customerName: customer_name,
      // startDate: '2024-04-01',
      // endDate: '2024-04-30',
      // customerCode: '6000013491',
      // customerName: '合肥森友食品有限公司',
      limitSize: 100,
    }).then((res: any) => {
      if (res.code !== 200) return;
      const { fromList, toList } = res.data;
      // 过滤掉经纬度为Null或者0的数据
      const fromLineData = getLineData(fromList);
      const new_toList = toList.map((item: any) => {
        return {
          ...item,
          unloading_location: delivery_location,
        };
      });
      const toLineData = getLineData(new_toList);
      const seriesData = setLinesData(option, fromLineData, toLineData);

      const new_option = {
        ...option,
        tooltip: {
          ...option.tooltip,
          formatter: function () {
            let tipHtml = vehicleTooltip(res.data);
            return tipHtml;
          },
        },
        series: seriesData.map((item: any) => {
          return {
            ...item,
            coordinateSystem: 'amap',
          };
        }),
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
    });
  };
  const initMap = () => {
    if (!chartInstance.current) {
      chartInstance.current = echarts.init(amapChartRef.current);
    }

    // 饲料车
    const feedCarList = carList.filter((item) => item.order_type === '饲料');
    // 猪只车
    const pigCarList = carList.filter((item) => item.order_type === '猪只');
    // 冷链车
    const coldCarList = carList.filter((item) => item.order_type === '冷链');
    // 缓行路段
    const congestionLineData =
      Array.isArray(speedRouteList) && speedRouteList.length
        ? speedRouteList.map((item: any, index: number) => {
            const distance = item.distance || 0; //米
            // distance换算成公里
            const distanceInKilometers = (Number(distance) / 1000).toFixed(2);
            const speed = item.speed || 0; //速度千米/时

            return {
              name: `缓行路段${index}`,
              type: 'lines',
              coordinateSystem: 'amap',
              zlevel: 8,
              polyline: true,
              lineStyle: {
                type: 'solid',
                width: 5,
                opacity: 1,
                curveness: 0,
                orient: 'horizontal',
                color: '#FF7300',
              },
              show: true,
              data: item.data,
            };
          })
        : [];

    // 拥堵路段
    const jamLineData =
      Array.isArray(jamRouteList) && jamRouteList.length
        ? jamRouteList.map((item: any) => {
            return {
              name: '拥堵路段',
              type: 'lines',
              coordinateSystem: 'amap',
              zlevel: 8,
              polyline: true,
              lineStyle: {
                type: 'solid',
                width: 5,
                opacity: 1,
                curveness: 0,
                orient: 'horizontal',
                color: '#FF0000',
              },
              show: true,
              data: item.data,
            };
          })
        : [];
    // 严重拥堵路段
    const severeJamLineData =
      Array.isArray(severeJamRouteList) && severeJamRouteList.length
        ? severeJamRouteList.map((item: any) => {
            return {
              name: '严重拥堵路段',
              type: 'lines',
              coordinateSystem: 'amap',
              zlevel: 8,
              polyline: true,
              lineStyle: {
                type: 'solid',
                width: 5,
                opacity: 1,
                curveness: 0,
                orient: 'horizontal',
                color: '#780101',
              },
              show: true,
              data: item.data,
            };
          })
        : [];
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
        className: 'tooltipWarp',
        formatter: function (params) {
          setFormatterToolTip(params);
        },
      },
      //amap地图配置
      amap: {
        center: showCenter(),
        // mapStyle: 'amap://styles/macaron', //地图样式白色
        mapStyle: 'amap://styles/normal', //地图样式白色
        roam: true,
        zoom: orderTypeDesc === '食品' ? 8 : 10, //缩放
      },
      animation: true,
      series: [
        {
          name: 'cheliang',
          type: 'scatter', //异常车辆
          coordinateSystem: 'amap',
          symbolSize: 6,
          hoverAnimation: true,
          zlevel: 1,
          itemStyle: {
            color: '#FF6B6B',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(255, 107, 107, 0.3)',
            borderWidth: 4,
          },
          label: {
            show: true,
            color: '#fff',
            fontSize: 14,
            borderWidth: 0,
            backgroundColor: 'rgba(0, 25, 52, 0.8)',
            borderRadius: 2,
            padding: [4, 5],
            offset: [45, 0],
            formatter: (params: any) => {
              return params.name;
            },
          },
          data: anbormalCarList,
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
          name: '车辆轨迹',
          type: 'lines',
          coordinateSystem: 'amap',
          zlevel: 8,
          polyline: true,
          lineStyle: {
            type: 'solid',
            width: 5,
            opacity: 1,
            curveness: 0,
            orient: 'horizontal',
            color: '#52FF86',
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
          zlevel: 101,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: true,
            formatter: (p) => {
              return getStartPoint().startPoint;
            },
            position: 'top',
            color: '#1E66FF',
            fontSize: 18,
          },
          data: getStartPoint().startPointCoords,
        },
        {
          name: '终点',
          type: 'scatter', //可以用来添加车辆、猪只坐标点
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/track_end.png`, // 自定义散点样式
          symbolSize: [30, 35], // 散点大小
          symbolOffset: [0, '-50%'],
          hoverAnimation: true,
          zlevel: 101,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: true,
            formatter: () => {
              return getEndPoint().endPoint;
            },
            position: 'top',
            color: '#1E66FF',
            fontSize: 18,
          },
          data: getEndPoint().endPointCoords,
        },
        {
          name: '车辆实时点',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/cheliang.png`, // 自定义散点样式
          // symbol: `image://${IMAGE_PATH}/screen/aaa.gif`, // 自定义散点样式
          symbolSize: [40, 40], // 散点大小
          hoverAnimation: true,
          zlevel: 100,
          itemStyle: {
            color: '#fff',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: '#003A6A',
            borderWidth: 4,
          },
          data:
            Array.isArray(amapCarSeries) && amapCarSeries.length
              ? amapCarSeries.map((item) => {
                  const distance = item.distance || 0; //米
                  const duration = item.duration || 0; //分钟
                  const status = item.status || ''; //分钟
                  return {
                    ...item,
                    value: item.value,
                    label: {
                      show: true,
                      formatter: (params) => {
                        if (status == '4' || !duration) return '';
                        // 换算成公里
                        const distanceInKilometers = (Number(distance) / 1000).toFixed(2);
                        return ` 距离终点${distanceInKilometers}公里\n预计${duration}分钟 `;
                      },
                      backgroundColor: '003A6A',
                      borderRadius: 2,
                      padding: distance ? [4, 5] : [0, 0],
                      offset: [0, -35],
                      color: '#fff',
                      fontSize: 14,
                    },
                  };
                })
              : [],
        },
        {
          name: '导航路线',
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
            color: '#0084ff',
          },
          show: true,
          data: Array.isArray(truckPlanData) ? truckPlanData : [],
        },
        {
          name: '车辆停车点',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          symbol: `image://${IMAGE_PATH}/screen/marker.png`, // 自定义散点样式
          symbolSize: [30, 30], // 散点大小
          hoverAnimation: true,
          zlevel: 9,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          label: {
            show: true,
            color: '#fff',
            fontSize: 14,
            backgroundColor: '#001AFF',
            borderRadius: 2,
            padding: [3, 5],
            offset: [0, -23],
            formatter: (params: any) => {
              let cost_time = params.data.cost_time || 0;
              return `停 ${cost_time}分钟`;
            },
          },
          data: Array.isArray(stopPointData) ? stopPointData : [],
        },
        {
          name: 'plateNumberPig',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          data: pigCarList,
          ...getPlateNumberObj(),
          label: {
            ...getPlateNumberObj().label,
            show: isShowPlateNumber,
          },
        },
        {
          name: 'plateNumberFeed',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          data: feedCarList,
          ...getPlateNumberObj('icon05_slc.png'),
          label: {
            ...getPlateNumberObj('icon05_slc.png').label,
            show: isShowPlateNumber,
          },
        },
        {
          name: 'plateNumberCold',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          data: coldCarList,
          ...getPlateNumberObj('icon_ll.png'),
          label: {
            ...getPlateNumberObj('icon_ll.png').label,
            show: isShowPlateNumber,
          },
        },
        {
          name: '堵车点-缓行',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          zlevel: 9,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },
          data: Array.isArray(speedRouteList)
            ? speedRouteList.map((item, index) => {
                const distance = item.distance || 0; //米
                // distance换算成公里
                const distanceInKilometers = (Number(distance) / 1000).toFixed(2);
                const speed = item.speed || 0; //速度千米/时
                return {
                  name: `堵车点${index}`,
                  value: item.data[0].coords[0],
                  speed: speed,
                  distance: distance,
                  label: {
                    show: item.isMax ? true : false,
                    color: '#fff',
                    fontSize: 14,
                    backgroundColor: 'rgba(255,115, 0,0.66)',
                    borderRadius: 2,
                    padding: [3, 5],
                    offset: [0, -23],
                    formatter: (params: any) => {
                      // 把speed从km/h换算成m/s
                      const speedInMetersPerMinute = (speed * 1000) / 60;
                      // 计算堵车时间单位是分钟 向上取整
                      const time = speedInMetersPerMinute
                        ? (distance / speedInMetersPerMinute).toFixed(2)
                        : 0;

                      return `缓行 ${distanceInKilometers}公里\n${time}分钟`;
                    },
                  },
                };
              })
            : [],
        },
        {
          name: '堵车点-拥堵',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          zlevel: 9,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },

          data: Array.isArray(jamRouteList)
            ? jamRouteList.map((item, index) => {
                return {
                  name: `堵车点${index}`,
                  value: item.data[0].coords[0],
                  speed: item.speed,
                  distance: item.distance,
                  label: {
                    show: item.isMax ? true : false,
                    color: '#fff',
                    fontSize: 14,
                    backgroundColor: 'rgba(255, 0, 0, 0.66)',
                    borderRadius: 2,
                    padding: [3, 5],
                    offset: [0, -23],
                    formatter: (params: any) => {
                      const distance = params.data.distance || 0; //米
                      // distance换算成公里
                      const distanceInKilometers = (Number(distance) / 1000).toFixed(2);
                      const speed = params.data.speed || 0; //速度千米/时
                      // 把speed从km/h换算成m/s
                      const speedInMetersPerMinute = (speed * 1000) / 60;
                      // 计算堵车时间单位是分钟 向上取整
                      const time = speedInMetersPerMinute
                        ? (distance / speedInMetersPerMinute).toFixed(2)
                        : 0;
                      return `堵 ${distanceInKilometers}公里\n${time}分钟`;
                    },
                  },
                };
              })
            : [],
        },
        {
          name: '堵车点-严重拥堵',
          type: 'scatter', //猪场
          coordinateSystem: 'amap',
          hoverAnimation: true,
          zlevel: 9,
          itemStyle: {
            opacity: 1, // 设置透明度为1（不透明）
          },

          data: Array.isArray(severeJamRouteList)
            ? severeJamRouteList.map((item, index) => {
                return {
                  name: `堵车点${index}`,
                  value: item.data[0].coords[0],
                  speed: item.speed,
                  distance: item.distance,
                  label: {
                    show: item.isMax ? true : false,
                    color: '#fff',
                    fontSize: 14,
                    backgroundColor: 'rgba(120 ,1 ,1 ,0.66)',
                    borderRadius: 2,
                    padding: [3, 5],
                    offset: [0, -23],
                    formatter: (params: any) => {
                      const distance = params.data.distance || 0; //米
                      // distance换算成公里
                      const distanceInKilometers = (Number(distance) / 1000).toFixed(2);

                      const speed = params.data.speed || 0; //速度千米/时
                      // 把speed从km/h换算成m/s
                      const speedInMetersPerMinute = (speed * 1000) / 60;
                      // 计算堵车时间单位是分钟 向上取整
                      const time = speedInMetersPerMinute
                        ? (distance / speedInMetersPerMinute).toFixed(2)
                        : 0;

                      return `堵 ${distanceInKilometers}公里\n${time}分钟`;
                    },
                  },
                };
              })
            : [],
        },
        ...congestionLineData,
        ...jamLineData,
        ...severeJamLineData,
      ],
    };
    if (!isBusinessPage) {
      option.series.push({
        name: 'plateNumber',
        type: 'scatter', //猪场
        coordinateSystem: 'amap',
        hoverAnimation: true,
        data: carList,
        ...getPlateNumberObj(),
        label: {
          ...getPlateNumberObj().label,
          show: isShowPlateNumber,
        },
      });
    }
    chartInstance?.current?.setOption(option);
    chartInstance.current.resize();
    chartInstance.current.on('click', (params) => {
      if (params.seriesName === 'cheliang') {
        const alarmList = params?.data?.alarmList || [];
        const driver_name = params?.data?.driver_name || [];
        const plate_number = params?.data?.plate_number || [];
        const new_alarmList = alarmList.map((item) => {
          return {
            ...item,
            driver_name,
            plate_number,
          };
        });
        handleClickAbnormalCar(new_alarmList);
      }
      if (params.seriesName === '车辆实时点') {
        const offsetX = params.event.offsetX + 20;
        const offsetY = params.event.offsetY - 200;
        setCarToolXY({
          left: offsetX,
          top: offsetY,
        });
        setCarTooltipData(params.data);
      }
      if (['siliaochang', 'zhuchang', 'pigOfBill', 'feedOfBill'].includes(params.seriesName)) {
        const formUrl = ['siliaochang', 'feedOfBill'].includes(params.seriesName)
          ? getWayBillByFeedFactory
          : getWayBillByBreedingUnit;
        let queryParams = ['siliaochang', 'feedOfBill'].includes(params.seriesName)
          ? {
              startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
              endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
              limitSize: 100,
              factoryName: params.name,
            }
          : {
              startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
              endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
              limitSize: 100,
              breedingUnit: params.name,
              breedingUnitCode: params.data.code,
            };
        formUrl({ ...queryParams }).then((res: any) => {
          const { fromList, toList } = res.data;
          const fromLineData = getLineData(fromList);
          const toLineData = getLineData(toList);
          const seriesData = setLinesData(option, fromLineData, toLineData);
          const new_option = {
            ...option,
            tooltip: {
              ...option.tooltip,
              formatter: function () {
                let tipHtml = vehicleTooltip(res.data);
                return tipHtml;
              },
            },
            series: seriesData.map((item: any) => {
              return {
                ...item,
                coordinateSystem: 'amap',
              };
            }),
          };
          option = new_option;
          chartInstance.current?.setOption({
            ...new_option,
          });
        });
      }
      if (params.seriesName === 'foodFactory') {
        handleFoodFactoryData(params.data, params.value);
      }
      if (params.seriesName === 'foodCustomer') {
        handleFoodCustomerData(params.data);
      }
    });

    chartInstance.current.on('mouseover', () => {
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
            if (['feedOfBill', 'siliaochang'].includes(seriesName)) {
              tipHtml = `<div style="padding:5px">${params.name}</div>`;
            }
            if (['zhuchang', 'pigOfBill'].includes(seriesName)) {
              tipHtml = feedTooltip(params);
            }
            if (componentSubType === 'scatter' && seriesName === '车辆实时点') {
              // 经过标记点
              // tipHtml = vehicleTooltip(params);
              tipHtml = '';
            } else if (componentSubType === 'lines') {
              if (seriesName === '车辆轨迹' || seriesName === '导航路线') {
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

  const debouncedFunction = _.debounce((carListData) => {
    setCarListPoint(carListData);
  }, 500);
  const resizeChart = () => {
    if (chartInstance.current) {
      chartInstance.current.resize();
    }
  };
  const upDateFilterBiztype = (type: any) => {
    dispatch({
      type: `${Name_Space}/updateState`,
      payload: {
        filterBiztype: type,
      },
    });
  };

  const upDateCarList = (dataList: any) => {
    dispatch({
      type: `${Name_Space}/updateState`,
      payload: {
        anbormalCarList: dataList,
      },
    });
  };
  // 点击类型过滤异常车辆
  const handleClickLegend = (key: string) => {
    // 点击已经选中的图标
    if (filterBiztype === key) {
      upDateCarList(initAnbormalCarList);
      upDateFilterBiztype('');
    } else {
      upDateFilterBiztype(key);
      const new_anbormalCarList = initAnbormalCarList.filter((it) => it.bizType === key);
      upDateCarList(new_anbormalCarList);
    }
  };
  // 控制是否显示车牌号
  const handleSetPlate = (e: any, data: boolean) => {
    throttledClickHandler(e, !isShowPlateNumber);
  };
  const throttledClickHandler = useCallback(
    _.throttle((e, val) => {
      const plateNumberPigIndex = option.series.findIndex((item) => item.name === 'plateNumberPig');
      const plateNumberFeedIndex = option.series.findIndex(
        (item) => item.name === 'plateNumberFeed',
      );
      const plateNumberColdIndex = option.series.findIndex(
        (item) => item.name === 'plateNumberCold',
      );
      const plateNumberndex = option.series.findIndex((item) => item.name === 'plateNumber');
      if (val) {
        option.series[plateNumberPigIndex].label.show = true;
        option.series[plateNumberFeedIndex].label.show = true;
        option.series[plateNumberColdIndex].label.show = true;
        if (plateNumberndex > -1) {
          option.series[plateNumberndex].label.show = true;
        }
      } else {
        option.series[plateNumberPigIndex].label.show = false;
        option.series[plateNumberFeedIndex].label.show = false;
        option.series[plateNumberColdIndex].label.show = false;
        if (plateNumberndex > -1) {
          option.series[plateNumberndex].label.show = false;
        }
      }
      chartInstance?.current?.setOption(option);
      chartInstance?.current?.resize();
      setIsShowPlateNumber(val);
    }, throttleTime), // 设置节流时间为1000毫秒
    [], // 依赖数组为空，因为这里不需要响应任何React状态或属性的变化
  );
  return (
    <div className={styles.AmapChartsWarp}>
      {carToolXY.left ? (
        <CarToolTipBox
          carTooltipData={carTooltipData}
          carToolXY={carToolXY}
          setCarToolXY={setCarToolXY}
        />
      ) : (
        ''
      )}
      <data
        className={isBusinessPage ? styles.plateNumberWarp : styles.plateNumberWarpCopy}
        onClick={handleSetPlate}
      >
        {isShowPlateNumber ? '隐藏车牌' : '显示车牌'}
      </data>
      <div ref={amapChartRef} className={styles.AmapChartsContainer} id="amapCharts">
        {/* 地图猪场 饲料厂 车辆图例  */}
        <div className={styles.carLegendWarp}>
          {mapLegendMap.map((item) => {
            return (
              <div
                className={styles.legendRow}
                onClick={() => {
                  handleClickLegend(item.key);
                }}
              >
                <img src={item.key === filterBiztype ? item.iconSelect : item.icon} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
export default connect((state) => state)(AmapCharts);
