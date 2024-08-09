/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-08-08 10:32:43
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { connect } from 'dva';
import china from './China.json';
import province from './Province.json';
import _ from 'lodash';
import {
  getWayBillMileageWeigh,
  getDrivingRoutePlanning,
  getFoodFactoryLocation,
  getFoodCustomerLocation,
  getRegionData,
  getCenterTop,
  getFeedFactoryList,
  getWayBillByFeedFactory,
  getBreedingUnitLocation,
  getWayBillByBreedingUnit,
  getCarLocationList,
  getWayBillFoodByFactory,
  getWayBillFoodByCustomer,
} from '@/services/Screen';

import * as echarts from 'echarts'; //全局引入 ，可按需引入
import 'echarts/extension/bmap/bmap';
import { IMAGE_PATH } from '@/utils/common';
import {
  provinceTooltip,
  vehicleTooltip,
  mapParams,
  getLineData,
  setLinesData,
  feedTooltip,
  mapLegendMap,
  getPlateNumberObj,
  throttleTime,
  isFoodRole,
} from './common';
import moment from 'moment';
import styles from './index.less';
import TopCard from './components/TopCard';
import CarNodeData from './CarNodeData';
import { useSubscribe, useUnsubscribe, usePublish } from '@/utils/pubsubHook';
import { message } from 'antd';

import AmapCharts from './AmapCharts';
import classNames from 'classnames';

import AddressModal from './components/AddressModal';
import AbnormalWarnModal from './components/AbnormalWarnModal';
import { queryRouterPath } from '@/services/Common';
const Name_Space = 'globalDva';
const ZOOM_LEVEL = 6;
const DEFAULT_CENTER = [112.2461, 32.0361];
const visiualRight = '4%';
const visiualBottom = '35%';

let changeMapCharts: any = null;
// const topNumber = 10000;

let option = {};
function MapCharts(props: any) {
  const { globalDva, dispatch } = props;
  const { anbormalCarList, filterBiztype, initAnbormalCarList } = globalDva;
  const chartInstance = useRef(null);

  const publish = usePublish();

  const {
    onCloseBottom, //收起底部节点数据模块
    dateRange, //全局日期查询参数
    isOpenDatePanel, //是否关闭日期选择面板
    setIsShowMask, //设置地图遮罩方法
    isShowBottom, //
    isAmapVisible,
    setIsAmapVisible,
    isShowLeft,
    isShowRight,
    setAMapParams,
    AMapParams,
    refreshFlag,
    isFullscreen,
    onSetAllPanel,
    deptNoStr,
  } = props;
  const latestDateRange = useRef(dateRange);
  const isColdChain = isFoodRole(); //是否食品角色

  const [cardData, setCardData] = useState({
    cnt: 0, //总运单
    weight: 0, //总货重
    mileage: 0, //总里程
  });
  const [amapRouteSeries, setAmapRouteSeries] = useState([]); //amap图车辆轨迹数据
  const [amapCarSeries, setAmapCarSeries] = useState([]); //amap图车辆实时点数据
  const [truckPlanData, setAmapTruckPlanSeries] = useState([]); //amap图导航路线
  const [speedRouteList, setAmapSpeedRouteSeries] = useState([]); //amap图堵车路线
  const [stopPointData, setAmapStopPointSeries] = useState([]); //amap图停车点
  const [jamRouteList, setAmapJamRouteSeries] = useState([]); //amap图堵车路线
  const [severeJamRouteList, setSevereJamRouteSeries] = useState([]); //amap图堵车路线

  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择大区
  const [feedFactory, setFeedFactory] = useState([]); //饲料厂数据
  const [pigFactory, setPigFactory] = useState([]); //养殖场数据
  const [carList, setCarList] = useState([]); //地图车辆
  const [foodFactory, setFoodFactory] = useState([]); //食品工厂数据
  const [foodCustomer, setFoodCustomer] = useState([]); //食品客户数据

  const [isChinaMap, setIsChinaMap] = useState(false);
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常告警弹窗
  const [alarmList, setAlarmList] = useState([]); //异常告警数据

  const [isPigVisible, setIsPigVisible] = useState(!isColdChain); //是否显示猪场 默认食品的不显示，汉世伟的显示
  const [isFeedVisible, setIsFeedVisible] = useState(!isColdChain); //是否显示饲料厂 默认同上
  const [isCarVisible, setIsCarVisible] = useState(true); //是否显示异常车辆 默认显示
  const [isCustomerVisible, setIsCustomerVisible] = useState(isColdChain); //是否显示客户 默认食品的显示，汉世伟的不显示
  const [isFactoryVisible, setIsFactoryVisible] = useState(isColdChain); //是否显示工厂 默认同上

  const queryData = () => {
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getRegionData(params).then((res: any) => {
      if (res.code === 200) {
        const dataList = res.data.map((it: any) => {
          return {
            ...it,
            name: it.area,
            value: it.carNum,
          };
        });
        const topNumber = Math.max(...dataList.map((item) => item.value));
        setCarNum(dataList, topNumber);
      } else {
        const dataList: any = [];
        setCarNum(dataList, 0);
      }
    });
    queryFeedFactory(); //饲料厂点位
    queryBreedingUnitLocation(); //猪场点位
    queryCarLocationList(); //车辆数据
    queryFoodFactoryLocation(); //食品工厂
    queryFoodCustomerLocation(); //食品客户
  };
  // 查询饲料厂地址
  const queryFeedFactory = () => {
    getFeedFactoryList({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        const new_feedFactory = res.data.filter((it) => it.location);
        const feedFactory = new_feedFactory.map((item) => {
          const location = JSON.parse(item.location);
          return {
            ...item,
            name: item.factoryName,
            value: [location.lng, location.lat],
          };
        });
        setFeedFactory(feedFactory);
        setFeedFactoryPoint(isFeedVisible ? feedFactory : []);
      }
    });
  };
  // 猪场点位渲染
  const queryBreedingUnitLocation = () => {
    getBreedingUnitLocation({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        const pigFactory = res.data.map((item: any) => {
          return {
            ...item,
            name: item.name,
            value: [item.lng, item.lat],
          };
        });
        setPigFactory(pigFactory);
        setPigFactoryPoint(isPigVisible ? pigFactory : []);
      }
    });
  };

  // 车辆数据
  const queryCarLocationList = () => {
    getCarLocationList({}).then((res: any) => {
      if (res.code === 200) {
        const data = res.data;
        const carData = data.filter((it) => it.location_flag == 0); //有定位的车辆
        const carList = carData.map((item: any) => {
          const location = JSON.parse(item.location);
          return {
            ...item,
            name: item.plate_number,
            value: [location.lng, location.lat],
          };
        });
        setCarList(carList);
        setCarListPoint(carList);
      }
    });
  };
  // 食品工厂
  const queryFoodFactoryLocation = () => {
    getFoodFactoryLocation({}).then((res: any) => {
      if (res.code === 200) {
        // 按照location去重
        let uniqueItems = Array.from(
          new Map(res.data.map((item) => [item.location, item])).values(),
        );
        const foodFactory = uniqueItems.map((item: any) => {
          const location = item.location ? JSON.parse(item.location) : null;
          return {
            ...item,
            name: item.factory,
            value: [location.lng, location.lat],
          };
        });
        setFoodFactory(foodFactory);
        setFoodFactoryPoint(isFactoryVisible ? foodFactory : []);
      }
    });
  };
  // 食品客户
  const queryFoodCustomerLocation = () => {
    getFoodCustomerLocation({}).then((res: any) => {
      if (res.code === 200) {
        const foodCustomer = res.data.map((item: any) => {
          const location = item.delivery_location ? JSON.parse(item.delivery_location) : null;
          return {
            ...item,
            name: item.customer_name,
            value: [location.lng, location.lat],
          };
        });
        setFoodCustomer(foodCustomer);
        // 2024-07-16 跟产品沟通蓝色地图不显示客户（数据量太大，看着也没意义，只显示总数）
        setFoodCustomerPoint(isCustomerVisible ? foodCustomer : []);
      }
    });
  };
  // 食品客户标记点
  const setFoodCustomerPoint = (dataList: any) => {
    const foodFacyoryIndex = option.series.findIndex((item: any) => item.name === 'foodCustomer');

    const { features } = province;
    const propertiesName = features.map((it) => it.properties.name);
    // 省份地图时  只显示地图范围内的客户
    const newDataList = isChinaMap
      ? dataList
      : dataList.filter((item) => {
          const province = item.province;
          return propertiesName.includes(province);
        });

    if (foodFacyoryIndex > -1) {
      option.series[foodFacyoryIndex].data = newDataList;
    } else {
      option.series.push({
        name: 'foodCustomer',
        type: 'scatter', //客户
        coordinateSystem: 'geo',

        symbol: `image://${IMAGE_PATH}/screen/customer.png`, // 自定义散点样式
        symbolSize: [15, 15], // 散点大小
        hoverAnimation: true,
        zlevel: 2,
        label: {
          show: false,
        },
        data: newDataList,
      });
    }
    chartInstance.current.setOption(option); //绘图
    chartInstance.current.resize();
  };
  // 食品工厂标记点
  const setFoodFactoryPoint = (dataList: any) => {
    const foodFacyoryIndex = option.series.findIndex((item: any) => item.name === 'foodFactory');

    if (foodFacyoryIndex > -1) {
      option.series[foodFacyoryIndex].data = dataList;
    } else {
      option.series.push({
        name: 'foodFactory',
        type: 'scatter', //猪场
        coordinateSystem: 'geo',
        symbol: `image://${IMAGE_PATH}/screen/foodFactory.png`, // 自定义散点样式
        symbolSize: [20, 20], // 散点大小
        hoverAnimation: true,
        zlevel: 3,
        itemStyle: {
          color: '#00ffbf',
          opacity: 1, // 设置透明度为1（不透明）
          borderColor: 'rgba(0 ,255 ,191,0.3)',
          borderWidth: 4,
        },
        label: {
          show: false,
        },
        data: dataList,
      });
    }
    chartInstance.current.setOption(option); //绘图
    chartInstance.current.resize();
  };
  const setFeedFactoryPoint = (dataList: any) => {
    // 有单据进出的点
    const dataListOfBill = dataList.filter((item) => item.orderCount);
    // 无单据的饲料厂
    const newDataList = dataList.filter((item) => !item.orderCount);

    const series = option.series;
    // 是否存在siliaochang
    const siliaochangIndex = series.findIndex((item: any) => item.name === 'siliaochang');
    const feedOfBillIndex = series.findIndex((item: any) => item.name === 'feedOfBill');
    if (siliaochangIndex > -1) {
      option.series[siliaochangIndex].data = newDataList;
      option.series[feedOfBillIndex].data = dataListOfBill;
    } else {
      option.series.push(
        {
          name: 'siliaochang',
          type: 'scatter', //饲料厂
          coordinateSystem: 'geo',
          symbolSize: 6,
          hoverAnimation: true,
          zlevel: 3,
          itemStyle: {
            color: '#FFCD00',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(255,205, 0,0.3)',
            borderWidth: 4,
          },
          label: {
            show: false,
          },
          data: newDataList,
        },
        {
          name: 'feedOfBill', //有单据的饲料厂
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: dataListOfBill,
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
    chartInstance.current.setOption(option);
    chartInstance.current.resize();
  };
  // 设置航线图
  // 切换地图
  const switchMap = (data: boolean) => {
    if (data) {
      echarts.registerMap('china', china);
      chartInstance.current.resize();
    } else {
      echarts.registerMap('china', province);
      chartInstance.current.resize();
    }
    setIsChinaMap(data);
  };
  const setPigFactoryPoint = (dataList: any) => {
    // 有单据进出的点
    const dataListOfBill = dataList.filter((item) => item.count);
    // 无单据的饲料厂
    const newDataList = dataList.filter((item) => !item.count);
    const zhuchangIndex = option.series.findIndex((item: any) => item.name === 'zhuchang');
    const pigOfBillIndex = option.series.findIndex((item: any) => item.name === 'pigOfBill');
    if (zhuchangIndex > -1) {
      option.series[zhuchangIndex].data = newDataList;
      option.series[pigOfBillIndex].data = dataListOfBill;
    } else {
      option.series.push(
        {
          name: 'zhuchang',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          symbolSize: 6,
          hoverAnimation: true,
          zlevel: 3,
          itemStyle: {
            color: '#00ffbf',
            opacity: 1, // 设置透明度为1（不透明）
            borderColor: 'rgba(0 ,255 ,191,0.3)',
            borderWidth: 4,
          },
          label: {
            show: false,
          },
          data: newDataList,
        },
        {
          name: 'pigOfBill', //有单据的猪场
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: dataListOfBill,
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
    chartInstance.current.setOption(option); //绘图
    chartInstance.current.resize();
  };
  const setAbnormalCarPoint = (dataList: any) => {
    const { features } = province;
    const propertiesName = features.map((it) => it.properties.name);
    // 用一维数组过滤dataList
    const newDataList = isChinaMap
      ? dataList
      : dataList.filter((item) => {
          const province = item.province;
          return propertiesName.includes(province);
        });
    const carSeriesIndex = option.series.findIndex((it) => it.name === 'cheliang');
    let new_option = [];
    if (carSeriesIndex > -1) {
      new_option = {
        ...option,
        series: option.series.map((item) => {
          if (item.name === 'cheliang') {
            return {
              ...item,
              data: newDataList,
            };
          } else {
            return item;
          }
        }),
      };
    } else {
      new_option = {
        ...option,
        series: [
          ...option.series,
          {
            name: 'cheliang',
            type: 'scatter', //异常车辆
            coordinateSystem: 'geo',
            symbolSize: 6,
            hoverAnimation: true,
            zlevel: 51, //高于plateNumberCircle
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
            itemStyle: {
              color: '#FF6B6B',
              opacity: 1, // 设置透明度为1（不透明）
              borderColor: 'rgba(255, 107, 107, 0.3)',
              borderWidth: 4,
            },
            data: newDataList,
          },
        ],
      };
    }

    option = new_option;
    chartInstance.current.setOption(option); //绘图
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
    const zoom = chartInstance.current.getOption()?.geo || [];
    const zoomLevel = zoom.length ? zoom[0].zoom : 2;

    const plateNumberIndex = option.series.findIndex((item: any) => item.name === 'plateNumber');
    const plateCircleIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberCircle',
    );
    // zoomLevel小于ZOOM_LEVEL  展示数字
    if (zoomLevel < ZOOM_LEVEL) {
      if (plateCircleIndex > -1) {
        // 删除索引为plateNumberIndex的数据
        option.series[plateCircleIndex].data = new_carListData;

        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
      } else {
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }

        option.series.push({
          name: 'plateNumberCircle',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          hoverAnimation: true,
          data: new_carListData,
          symbolSize: [100, 100], // 散点大小
          zlevel: 50,
          // symbolOffset: [0, '-50%'],
          symbol: `image://${IMAGE_PATH}/screen/carNumber.png`, // 自定义散点样式
          label: {
            show: true,
            color: '#fff',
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
      if (plateNumberIndex > -1) {
        option.series[plateNumberIndex].data = dataList;
        if (plateCircleIndex > -1) {
          option.series[plateCircleIndex].data = [];
        }
      } else {
        if (plateCircleIndex > -1) {
          option.series[plateCircleIndex].data = [];
        }

        option.series.push({
          name: 'plateNumber',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          hoverAnimation: true,
          data: dataList,
          zlevel: 100,
          ...getPlateNumberObj(),
        });
      }
    }
    chartInstance.current?.setOption({
      ...option,
    }); //绘图
  };
  // 车辆数据热力图
  const setCarNum = (dataList: any, topNumber: number) => {
    const hasCarNumData = dataList.filter((it: any) => it.carNum > 0);
    const dataName = hasCarNumData.map((it: any) => it.area);
    // 从china数组对象中找到名称属于dataName里面的数据并且取出properties.cp
    const data = china.features.filter((it: any) => {
      return dataName.includes(it.properties.name);
    });
    const regionData = province.features.map((it) => {
      return {
        name: it.properties.name,
        value: it.properties.cp,
      };
    });
    let series = [
      {
        name: '车辆数据',
        type: 'map',
        geoIndex: 0,
        data: dataList, //车辆数据
      },
      {
        name: '省份标记',
        type: 'scatter', //可以用来添加车辆、猪只坐标点
        coordinateSystem: 'geo',
        // symbol:'none',
        // symbol: `image://${IMAGE_PATH}/screen/local.png`, // 自定义散点样式
        // symbolSize: [42, 60], // 散点大小
        hoverAnimation: true,
        zlevel: 5,
        tooltip: {
          show: false,
          trigger: 'none',
        },
        label: {
          normal: {
            formatter: '{b}',
            position: 'inside',
            show: true,
            offset: [0, -8],
            color: '#fff',
            textShadowBlur: 5,
            textShadowColor: 'rgb(58,115,192)',
            textShadowOffsetX: 2,
            textShadowOffsetY: 1,
          },
          emphasis: {
            show: true,
          },
        },
        itemStyle: {
          opacity: 1,
          normal: {
            color: 'transparent',
            opacity: 1,
          },
        },
        data: regionData,
      },
      ...option.series,
    ];
    const new_option = {
      ...option,
      visualMap: {
        ...option.visualMap,
        max: topNumber,
      },
      series,
    };
    option = new_option;
    chartInstance.current?.setOption({
      ...new_option,
    }); //绘图
  };
  // 查询顶部卡片总数
  const queryTopCard = () => {
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getCenterTop(params).then((res: any) => {
      if (res.code === 200) {
        const { cnt, weight, mileage } = res.data;
        setCardData({
          cnt,
          weight: weight ? weight.toFixed(2) : 0,
          mileage: mileage ? mileage.toFixed(2) : 0,
        });
      } else {
        setCardData({
          cnt: 0,
          weight: 0,
          mileage: 0,
        });
        message.error(res.msg || '获取总数失败');
      }
    });
  };

  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData();
      latestDateRange.current = dateRange;

      // 实时运单数据点击后 更新地图事件监听
      unsubscribe(changeMapCharts);
      changeMapCharts = useSubscribe('changeMapCharts', function (msg: any, result: any) {
        const { routeData, carData } = result;
        setAMapParams({
          ...AMapParams,
          name: '',
          coordinates: [],
        });
        setAmapRouteSeries(routeData.data);
        setAmapCarSeries(carData);
        setIsAmapVisible(true);
        onSetAllPanel(false);
        setIsShowMask(false);
      });
    }
  }, [dateRange, isOpenDatePanel]);
  useEffect(() => {
    chartInstance.current = echarts.init(chartRef.current);
    const mapData = isChinaMap ? china : province;
    echarts.registerMap('china', mapData);
    initOption();
    chartInstance.current.on('mouseover', (params) => {
      const new_option = {
        ...option,
        tooltip: {
          ...option.tooltip,
          formatter: setFormatterToolTip(params),
        },
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
    });
    chartInstance.current.on('click', (params) => {
      var zoomLevel = chartInstance.current.getOption().geo[0].zoom;
      const { name } = params;
      const { features } = china;
      const provice = features.find((item) => {
        return item.properties.name === name;
      });
      if (params.seriesName === 'plateNumber') {
        handleChangeMap(params.data);
      }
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
        setAlarmList(new_alarmList);
        setAbnormalModalVisible(true);
      }
      if (params.seriesName === 'plateNumberCircle') {
        const name = params.data.name;
        const proviceData = features.find((item) => {
          return item.properties.name === name;
        });
        setIsShowMask(false); //层级放大 去掉遮罩层
        setAMapParams({
          zoom: 7,
          center: proviceData.properties.cp,
          coordinates: proviceData.geometry.coordinates,
          name: proviceData.properties.name,
        });
        setIsAmapVisible(true);
        onSetAllPanel(false);
      }
      if (provice) {
        setIsShowMask(false); //层级放大 去掉遮罩层
        setAMapParams({
          zoom: 7,
          center: provice.properties.cp,
          coordinates: provice.geometry.coordinates,
          name: provice.properties.name,
        });
        setIsAmapVisible(true);
        onSetAllPanel(false);
      }
      // 点击饲料厂
      if (['siliaochang', 'feedOfBill'].includes(params.seriesName)) {
        getWayBillByFeedFactory({
          startDate: moment(latestDateRange.current[0]).format('YYYY-MM-DD'),
          endDate: moment(latestDateRange.current[1]).format('YYYY-MM-DD'),
          limitSize: 100,
          factoryName: params.name,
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
                let tipHtml = vehicleTooltip(res.data);
                return tipHtml;
              },
            },
            // geo: [
            //   {
            //     ...option.geo,
            //     zoom: 9,
            //     center: params.data.value,
            //   },
            // ],
            series: seriesData,
          };
          option = new_option;

          chartInstance.current?.setOption({
            ...new_option,
          });
        });
      }
      // 点击猪场
      if (['pigOfBill', 'zhuchang'].includes(params.seriesName)) {
        getWayBillByBreedingUnit({
          startDate: moment(latestDateRange.current[0]).format('YYYY-MM-DD'),
          endDate: moment(latestDateRange.current[1]).format('YYYY-MM-DD'),
          limitSize: 100,
          breedingUnit: params.name,
          breedingUnitCode: params.data.code,
        }).then((res: any) => {
          if (res.code !== 200) return;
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
            // geo: [
            //   {
            //     ...option.geo,
            //     zoom: 9,
            //     center: params.data.value,
            //   },
            // ],
            series: seriesData,
          };
          option = new_option;
          chartInstance.current?.setOption({
            ...new_option,
          });
        });
      }
      // 点击食品工厂
      if (params.seriesName === 'foodFactory') {
        handleFoodFactoryData(params.data, params.value);
      }
      // 点击客户
      if (params.seriesName === 'foodCustomer') {
        handleFoodCustomerData(params.data);
      }
    });
  }, []);
  // 点击食品工厂 查询进出场数据
  const handleFoodFactoryData = (factoryData: any, value: any) => {
    const { factory, location } = factoryData;
    getWayBillFoodByFactory({
      startDate: moment(latestDateRange.current[0]).format('YYYY-MM-DD'),
      endDate: moment(latestDateRange.current[1]).format('YYYY-MM-DD'),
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
        // geo: [
        //   {
        //     ...option.geo,
        //     zoom: 9,
        //     center: value,
        //   },
        // ],
        series: seriesData,
      };
      option = new_option;

      chartInstance.current?.setOption({
        ...new_option,
      });
      chartInstance.current?.resize();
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
        series: seriesData,
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
      chartInstance.current?.resize();
    });
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryTopCard();
    }
  }, [isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryTopCard();
    }
  }, [refreshFlag]);
  useEffect(() => {
    const new_option = {
      ...option,
      visualMap: {
        ...option.visualMap,
        right: '26%',
        bottom: isFullscreen ? '8%' : '25%',
      },
    };
    option = new_option;
    chartInstance.current?.setOption({
      ...new_option,
    }); //绘图
  }, [isFullscreen]);
  useEffect(() => {
    return () => {
      chartInstance.current.dispose(); // 清理chart实例
    };
  }, []);
  useEffect(() => {
    setAbnormalCarPoint(isCarVisible ? anbormalCarList : []);
  }, [anbormalCarList, isChinaMap]);
  useEffect(() => {
    setFoodCustomerPoint(foodCustomer);
  }, [isChinaMap]);
  useEffect(() => {
    chartInstance.current.on('geoRoam', function (params) {
      var zoomLevel = chartInstance.current.getOption().geo[0].zoom;
      var center = chartInstance.current.getOption().geo[0].center;
      if (zoomLevel < ZOOM_LEVEL) {
        setCarListPoint(carList);

        setIsShowMask(true); //层级缩小 显示遮罩层
      } else {
        setCarListPoint(carList);

        setIsShowMask(false); //层级放大 去掉遮罩层
      }
      const new_option = {
        ...option,
        geo: [
          {
            ...option.geo,
            zoom: zoomLevel,
            center: center,
          },
        ],
      };
      option = new_option;
      chartInstance.current?.setOption({
        ...new_option,
      });
    });
  }, [carList]);
  const chartRef = useRef(null);
  const unsubscribe = useUnsubscribe();

  // 设置统一tooltip
  const setFormatterToolTip = (params: any) => {
    const { seriesName } = params;
    if (seriesName === '省份标记') return;
    let tipHtml = '';

    // if (['车辆数据'].includes(seriesName)) {
    //   tipHtml = provinceTooltip(params);
    // }
    if (
      [
        'siliaochang',
        'feedOfBill',
        'cheliang',
        'plateNumber',
        'foodFactory',
        'foodCustomer',
        '车辆数据',
      ].includes(seriesName)
    ) {
      tipHtml = `<div style="padding:5px">${params.name}</div>`;
    }
    if (['plateNumberCircle'].includes(seriesName)) {
      tipHtml = `<div style="padding:5px">${params.data.name}车辆：${params.data.number}</div>`;
    }
    if (['zhuchang', 'pigOfBill'].includes(seriesName)) {
      tipHtml = feedTooltip(params);
    }

    return tipHtml;
  };

  // 初始化地图参数
  const initOption = () => {
    option = {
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
        formatter: (params: any) => {
          setFormatterToolTip(params);
        },
      },
      // 左下角热力图例
      visualMap: {
        show: true,
        min: 0,
        max: 1370,
        right: '26%',
        bottom: '25%',
        calculable: true,
        seriesIndex: [0],
        inRange: {
          color: ['#4C8DFF', '#004DFF', '#0041A5'],
        },
        textStyle: {
          color: '#24CFF4',
        },
      },
      geo: [
        {
          map: 'china',
          roam: true, //开启缩放和平移
          zoom: 2, //视角缩放比例
          center: DEFAULT_CENTER,
          label: {
            normal: {
              show: false,
            },
            emphasis: {
              show: false,
            },
          },
          select: {
            label: {
              show: false,
            },
            itemStyle: {
              areaColor: '', //设置为空字符串可使颜色不变
            },
          },
          emphasis: {
            label: {
              show: false,
            },
            itemStyle: {
              areaColor: '', //设置为空字符串可使颜色不变
            },
          },
          itemStyle: {
            normal: {
              areaColor: '#2367D0',
              borderColor: '#093490',
              borderWidth: 3,
              shadowBlur: 5,
              shadowColor: 'rgb(58,115,192)',
              shadowOffsetX: 2,
              shadowOffsetY: 1,
            },
            emphasis: {
              show: false,
              // areaColor: '#8dd7fc',
              // borderWidth: 1.6,
              // shadowBlur: 5,
            },
          },
          regions: [
            {
              // 隐藏南海诸岛
              name: '南海诸岛',
              itemStyle: {
                normal: {
                  opacity: 0, // 为 0 时不绘制该图形
                },
              },
              label: {
                show: false,
              },
            },
          ],
        },
      ],

      series: [
        {
          name: '车辆数据',
          type: 'map',
          geoIndex: 0,
          data: [], //车辆数据
        },
      ],
    };
    chartInstance.current.setOption(option); //绘图
  };
  const handleBack = () => {
    setIsAmapVisible(false);
    onSetAllPanel(true);
    setAmapRouteSeries([]);
    setAmapCarSeries([]);
    setIsShowMask(true);
    setAMapParams({
      ...mapParams,
    });

    publish('backMap', {
      isBack: true,
      fromType: AMapParams.name ? 'provice' : 'realtime', //有名称就说明是从省份列表进入的，否则就是实时地图
    });
  };
  // 组织缓行、拥堵、严重拥堵数据
  const getSpeedRouteData = (speedData: any, initSpeed: any, item: any, new_polyline: any) => {
    let speedRoute = getSpeedData(speedData, new_polyline);
    const newSpeenData = speedRoute.map((route, index) => {
      // 找出speed中polyline_idx与route相同的索引
      const polylineIndex = speedData[index];
      const routeIndex = initSpeed.findIndex(
        (it) => JSON.stringify(it.polyline_idx) === JSON.stringify(polylineIndex),
      );
      return {
        speed: routeIndex > -1 ? initSpeed[routeIndex].speed : 0,
        distance: routeIndex > -1 ? initSpeed[routeIndex].distance : 0,
        data: route.map((it) => {
          return {
            coords: it, //[[经度，纬度],[经度，纬度]]
            plateNumber: item.plate_number,
            startPoint: item.loading_place,
            endPoint: item.unloading_place,
          };
        }),
      };
    });
    const maxValue = newSpeenData.reduce(
      (max, current) => Math.max(max, current.distance),
      -Infinity,
    );
    // 找出距离最长的那一段
    const updatedArr = newSpeenData.map((item) => ({
      ...item,
      isMax: item.distance === maxValue,
    }));
    return updatedArr;
  };
  const getSpeedData = (speedData: any, polyline: any) => {
    let data = [];
    let newSpeedData = [];
    for (let i = 0; i < speedData.length; i++) {
      const item = speedData[i];
      const newArray = polyline.slice(item[0], item[1] + 1);
      if (newArray.length) {
        newSpeedData.push(newArray);
      }
    }
    data = newSpeedData.map((item) => {
      let new_route = [];
      for (var i = 0; i < item.length; i += 2) {
        new_route.push([item[i + 1], item[i]]);
      }
      var new_pl = [];
      for (var i = 0; i < new_route.length - 1; i++) {
        new_pl.push([new_route[i], new_route[i + 1]]);
      }
      return new_pl;
    });
    return data;
  };
  const upDateFilterBiztype = (type: any) => {
    dispatch({
      type: `${Name_Space}/updateState`,
      payload: {
        filterBiztype: type,
      },
    });
  };
  const handleChangeMap = async (item: any) => {
    const { loading_location, unloading_location, loading_place, unloading_place } = item;

    if ((!loading_location && !loading_place) || (!unloading_location && !unloading_place)) {
      message.error({
        content: '起止地点不能为空',
        style: {
          marginTop: '30vh',
        },
      });
      return;
    }
    const startLocation = loading_location ? JSON.parse(loading_location) : null;
    const endLocation = unloading_location ? JSON.parse(unloading_location) : null;

    let resData = await getWayBillMileageWeigh({
      transportOrderNo: item.transport_order_no,
      startPoint: item.loading_place,
      endPoint: item.unloading_place,
      startPointLocation: startLocation ? `${startLocation.lat},${startLocation.lng}` : '',
      endPointLocation: endLocation ? `${endLocation.lat},${endLocation.lng}` : '',
      plateNumber: item.plate_number,
      getSpeed: 1,
    });
    if (resData?.code === 200) {
      const { routes, ...rest } = resData.data;
      // 车辆实时位置（来自邦运通上报）
      const location = rest.location ? JSON.parse(rest.location) : null;
      let carData: any = [];
      if (location) {
        carData = location
          ? [
              {
                name: '车辆',
                value: location ? [Number(location.lng), Number(location.lat)] : [],
                ...rest,
                distance: 0,
                duration: 0,
                plateNumber: item.plate_number,
                startPoint: item.loading_place,
                endPoint: item.unloading_place,
                loadingFarm: item.loading_farm,
                unloadingFarm: item.unloading_farm,
              },
            ]
          : [];
        // 剩余里程
        let remainingData = await getDrivingRoutePlanning({
          startPoint: item.loading_place,
          endPoint: item.unloading_place,
          startPointLocation:
            startLocation && !loading_place ? `${startLocation.lat},${startLocation.lng}` : '',
          endPointLocation:
            endLocation && !unloading_place ? `${endLocation.lat},${endLocation.lng}` : '',
        });
        if (remainingData?.code === 200) {
          const distance = remainingData.data?.distance; //米
          const duration = remainingData.data?.duration; //分钟
          carData = location
            ? [
                {
                  name: '车辆',
                  value: location ? [Number(location.lng), Number(location.lat)] : [],
                  ...rest,
                  distance,
                  duration,
                  plateNumber: item.plate_number,
                  startPoint: item.loading_place,
                  endPoint: item.unloading_place,
                  loadingFarm: item.loading_farm,
                  unloadingFarm: item.unloading_farm,
                },
              ]
            : [];
        }
      }

      // 停车点数据
      const uploadRecordList = resData?.data?.uploadRecordList || [];
      let stopPointData: any =
        Array.isArray(uploadRecordList) && uploadRecordList.length
          ? uploadRecordList.map((item) => {
              const delivery_location = item.delivery_location
                ? JSON.parse(item.delivery_location)
                : {};
              return {
                ...item,
                value: [Number(delivery_location.lng), Number(delivery_location.lat)],
              };
            })
          : [];

      const { polyline, ...rest2 } = routes;
      const speed = routes.speed ? JSON.parse(routes.speed) : [];
      const new_polyline = polyline ? JSON.parse(polyline) : [];
      //坐标解压（返回的点串坐标，通过前向差分进行压缩）
      var kr = 1000000;
      for (var i = 2; i < new_polyline.length; i++) {
        new_polyline[i] = Number(new_polyline[i - 2]) + Number(new_polyline[i]) / kr;
      }
      // 堵车点
      const speedData = speed
        .filter((it) => [4].includes(it.level)) //拥堵
        .map((it) => it.polyline_idx); //[[0,3],[6,11]] 二维数组，数字表示polyline的索引
      //坐标解压（返回的点串坐标，通过前向差分进行压缩）
      let newSpeedData = [];
      for (let i = 0; i < speedData.length; i++) {
        const item = speedData[i];
        const newArray = polyline.slice(item[0], item[1] + 1);
        if (newArray.length) {
          newSpeedData.push(newArray);
        }
      }
      // speedRoute返回二维数组  每个数组中表示一条路线的坐标点
      // 再分割成长度为2的数组 表示起点、终点
      let speedRoute = newSpeedData.map((item) => {
        let new_route = [];
        for (var i = 0; i < item.length; i += 2) {
          new_route.push([item[i + 1], item[i]]);
        }
        var new_pl = [];
        for (var i = 0; i < new_route.length - 1; i++) {
          new_pl.push([new_route[i], new_route[i + 1]]);
        }
        return new_pl;
      });

      const speedData1 = speed
        .filter((it) => [1].includes(it.level)) //缓行
        .map((it) => it.polyline_idx);

      const speedData2 = speed
        .filter((it) => [2].includes(it.level)) //拥堵
        .map((it) => it.polyline_idx);

      const speedData4 = speed
        .filter((it) => [4].includes(it.level)) //严重拥堵
        .map((it) => it.polyline_idx);

      // 拥堵路段
      const speedRouteList = getSpeedRouteData(speedData1, speed, item, new_polyline);

      // 拥堵路段
      const jamRouteList = getSpeedRouteData(speedData2, speed, item, new_polyline);

      // 拥堵路段
      const severeJamRouteList = getSpeedRouteData(speedData4, speed, item, new_polyline);

      let pl = [];

      //将解压后的坐标放入点串数组pl中
      for (var i = 0; i < new_polyline.length; i += 2) {
        pl.push([new_polyline[i + 1], new_polyline[i]]);
      }
      // 把一维数组分割成二维数组，并且二维数组中第一个元素等于
      var new_pl = [];
      for (var i = 0; i < pl.length - 1; i++) {
        new_pl.push([pl[i], pl[i + 1]]);
      }
      const truckPlanData: any = Array.isArray(new_pl)
        ? new_pl.map((it) => {
            return {
              ...rest,
              coords: it,
              routes: { ...rest2 },
              plateNumber: item.plate_number,
              startPoint: item.loading_place,
              endPoint: item.unloading_place,
              loadingFarm: item.loading_farm,
              unloadingFarm: item.unloading_farm,
              naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
            };
          })
        : [];
      let routeDataArr = [];
      for (let i = 0; i < stopPointData.length - 1; i++) {
        routeDataArr.push([stopPointData[i].value, stopPointData[i + 1].value]);
      }
      const routeData: any = routeDataArr.map((it) => {
        return {
          ...rest,
          coords: it,
          routes: { ...rest2 },
          plateNumber: item.plate_number,
          startPoint: item.loading_place,
          endPoint: item.unloading_place,
          loadingFarm: item.loading_farm,
          unloadingFarm: item.unloading_farm,
          naviagtionMileage: routes?.distance ? (routes.distance / 1000).toFixed(2) : 0,
        };
      });
      if (!routeData.length) {
        message.info({
          content: '暂未查询到行驶路线',
          style: {
            marginTop: '20vh',
          },
        });
      }
      if (!truckPlanData.length) {
        message.info({
          content: '暂未查询到导航路线',
          style: {
            marginTop: '20vh',
          },
        });
      }
      if (!carData.length) {
        message.info({
          content: '暂未查询到车辆位置',
          style: {
            marginTop: '20vh',
          },
        });
      }
      setAmapRouteSeries(routeData); //行驶路线
      setAmapCarSeries(carData); //车辆实时点
      setAmapTruckPlanSeries(truckPlanData); //导航路线
      setAmapSpeedRouteSeries(speedRouteList); //堵车路线
      setAmapJamRouteSeries(jamRouteList); //堵车路线
      setSevereJamRouteSeries(severeJamRouteList); //堵车路线
      setAmapStopPointSeries(stopPointData); //停车点
      setIsAmapVisible(true);
      onSetAllPanel(false);
      setIsShowMask(false);
      setAMapParams({
        ...AMapParams,
        name: '',
        coordinates: [],
      });
    }
  };

  const upDateCarList = (dataList: any) => {
    dispatch({
      type: `${Name_Space}/updateState`,
      payload: {
        anbormalCarList: dataList,
      },
    });
  };
  // 点击显示、隐藏猪场\饲料厂
  const handleShowPoint = (e: any, visible: boolean, data: any, type: string) => {
    // 阻止冒泡
    e.stopPropagation();

    throttledClickHandler(e, visible, data, type);
  };
  const throttledClickHandler = useCallback(
    _.throttle((e, visible, pointData, type) => {
      const data = visible ? pointData : [];
      // 处理点击事件，例如发送请求、更新状态等
      switch (type) {
        case 'pigFactory':
          setIsPigVisible(visible); //猪场
          setPigFactoryPoint(data);
          break;
        case 'feedFactory':
          setIsFeedVisible(visible); //饲料厂
          setFeedFactoryPoint(data);
          break;
        case 'anbormalCarList':
          setIsCarVisible(visible); //异常车辆
          setAbnormalCarPoint(data);
          break;
        case 'foodCustomer':
          setIsCustomerVisible(visible); //客户
          setFoodCustomerPoint(data);
          break;
        case 'foodFactory':
          setIsFactoryVisible(visible); //食品工厂
          setFoodFactoryPoint(data);
          break;

        default:
          break;
      }
    }, throttleTime), // 设置节流时间为1000毫秒
    [], // 依赖数组为空，因为这里不需要响应任何React状态或属性的变化
  );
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
  const handleClickAbnormalCar = (data: any) => {
    setAlarmList(data);
    setAbnormalModalVisible(true);
  };
  const addressModalProps = {
    addressModalVisible,
    setAddressModalVisible,
  };
  return (
    <div className={styles.screenContentCenter}>
      {abnormalModalVisible ? (
        <AbnormalWarnModal
          setAbnormalModalVisible={setAbnormalModalVisible}
          alarmList={alarmList}
          from="map"
        />
      ) : (
        ''
      )}
      {addressModalVisible ? <AddressModal {...addressModalProps} /> : ''}
      {isAmapVisible ? (
        <div className={styles.mapBackBtn} onClick={handleBack}>
          返回
        </div>
      ) : (
        ''
      )}

      {isAmapVisible ? (
        <AmapCharts
          amapRouteSeries={amapRouteSeries}
          amapCarSeries={amapCarSeries}
          AMapParams={AMapParams}
          feedFactory={isFeedVisible ? feedFactory : []}
          pigFactory={isPigVisible ? pigFactory : []}
          foodFactory={isFactoryVisible ? foodFactory : []}
          foodCustomer={isCustomerVisible ? foodCustomer : []}
          anbormalCarList={isCarVisible ? anbormalCarList : []}
          dateRange={dateRange}
          carList={carList}
          truckPlanData={truckPlanData}
          speedRouteList={speedRouteList}
          jamRouteList={jamRouteList}
          severeJamRouteList={severeJamRouteList}
          stopPointData={stopPointData}
          handleClickAbnormalCar={handleClickAbnormalCar}
        />
      ) : (
        ''
      )}

      <div className={styles.mapChartsContainer} ref={chartRef}></div>
      <div className={styles.contentTop}>
        <TopCard
          title="总运单"
          number={cardData.cnt || 0}
          icon="icon01_zyd.png"
          color="#EFB440"
          toolTip="查询范围内的所有正常状态运单=汉世伟的运输单+食品MES的装运单"
        />
        <TopCard
          title="总里程(KM)"
          number={cardData.mileage || 0}
          icon="icon02_zlc.png"
          color="#11E2E2"
          toolTip="查询范围内的运单中根据起始点计算的导航里程，包括汉世伟和食品的"
        />
        <TopCard
          title="总货量(吨)"
          number={cardData.weight || 0}
          icon="icon03_zhl.png"
          color="#FF7647"
          toolTip="查询范围内的运单中货物总重的累加=汉世伟猪只（头数*均重）+饲料（吨重）+食品装运单总重"
        />
      </div>

      {/* 图例 */}
      <div
        className={classNames({
          [styles.mapLegendWarp]: true,
          [styles.mapLegendWarp1]: isShowLeft,
          [styles.mapLegendWarp2]: !isShowLeft,
          [styles.mapLegendWarp3]: !isShowBottom,
        })}
        style={{ color: isAmapVisible ? '#000' : '#fff' }}
      >
        <div className={styles.legendRow}>
          <div
            className={styles.legendIconCustomer}
            onClick={(e) => {
              handleShowPoint(e, !isCustomerVisible, foodCustomer, 'foodCustomer');
            }}
          >
            <img
              src={
                isCustomerVisible
                  ? `${IMAGE_PATH}/screen/customer.png`
                  : `${IMAGE_PATH}/screen/customerSelect.png`
              }
              className={styles.legendIconImg}
            />
          </div>
          <span>客户({foodCustomer.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div
            className={styles.legendIconFactory}
            onClick={(e) => {
              handleShowPoint(e, !isFactoryVisible, foodFactory, 'foodFactory');
            }}
          >
            <img
              src={
                isFactoryVisible
                  ? `${IMAGE_PATH}/screen/foodFactory.png`
                  : `${IMAGE_PATH}/screen/foodFactorySelect.png`
              }
              className={styles.legendIconImg}
            />
          </div>
          <span>工厂({foodFactory.length})</span>
        </div>

        <div className={styles.legendRow}>
          <div
            className={styles.legendIcon1}
            onClick={(e) => {
              handleShowPoint(e, !isPigVisible, pigFactory, 'pigFactory');
            }}
          >
            <div style={{ backgroundColor: isPigVisible ? '#00ffbf' : 'transparent' }}></div>
          </div>
          <span>猪场/养户({pigFactory.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div
            className={styles.legendIcon2}
            onClick={(e) => {
              handleShowPoint(e, !isFeedVisible, feedFactory, 'feedFactory');
            }}
          >
            <div style={{ backgroundColor: isFeedVisible ? '#ffcd00' : 'transparent' }}></div>
          </div>
          <span>饲料厂({feedFactory.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div
            className={styles.legendIcon3}
            onClick={(e) => {
              handleShowPoint(e, !isCarVisible, anbormalCarList, 'anbormalCarList');
            }}
          >
            <div style={{ backgroundColor: isCarVisible ? '#ff6b6b' : 'transparent' }}></div>
          </div>
          {/* <img src={`${IMAGE_PATH}/screen/cheliang.png`} /> */}
          <span>异常车辆({anbormalCarList.length})</span>
        </div>
      </div>
      {/* 地图猪场 饲料厂 车辆图例  */}
      {/* 用于筛选异常车辆类型的，但是异常车辆存在无运单的情况，类型即为空，筛选没意义，建议去掉 */}
      {/* <div
        className={classNames({
          [styles.carLegendWarp]: true,
          [styles.carLegendWarp1]: isShowRight,
          [styles.carLegendWarp2]: !isShowRight,
          [styles.carLegendWarp3]: !isShowBottom,
        })}
      >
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
      </div> */}
      <CarNodeData
        isShowBottom={isShowBottom}
        dateRange={dateRange}
        onCloseBottom={onCloseBottom}
        isOpenDatePanel={isOpenDatePanel}
        refreshFlag={refreshFlag}
        deptNoStr={deptNoStr}
      />
      {isAmapVisible ? (
        ''
      ) : (
        <div
          className={classNames({
            [styles.switchMapWarp]: isShowRight,
            [styles.switchMapWarpR]: !isShowRight,
          })}
          onClick={() => {
            switchMap(!isChinaMap);
          }}
        >
          {isChinaMap ? '切换省份' : '切换全国'}
        </div>
      )}
      {/* 底部节点车辆数据 */}
      {isShowBottom ? (
        ''
      ) : (
        <div className={styles.contentBottomIcon}>
          <img src={`${IMAGE_PATH}/screen/fanye02.png`} onClick={onCloseBottom} />
        </div>
      )}
    </div>
  );
}
export default connect((state) => state)(MapCharts);
