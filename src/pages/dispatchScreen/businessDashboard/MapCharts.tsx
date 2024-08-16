/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-08-09 11:29:35
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { connect } from 'dva';
import china from '../China.json';
import province from '../Province.json';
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
  carTooltip,
  trackTooltip,
  getPlateNumberObj,
  isFoodRole,
  throttleTime,
} from '../common';
import _ from 'lodash';
import moment from 'moment';
import styles from './index.less';
import TopCard from '../components/TopCard';
import TopCardPig from '../components/TopCardPig';
import { useSubscribe, useUnsubscribe, usePublish } from '@/utils/pubsubHook';
import { Col, Row, message } from 'antd';
import CarToolTipBox from './CarToolTipBox';
import ColdCard from './ColdCard';
import {
  getRegionData,
  getFeedFactoryList,
  getWayBillByFeedFactory,
  getBreedingUnitLocation,
  getWayBillByBreedingUnit,
  getTopStatistics,
  getCarrierCarStatistics,
  getFoodFactoryLocation,
  getFoodCustomerLocation,
  getWayBillFoodByFactory,
  getWayBillFoodByCustomer,
} from '@/services/Screen';
import AmapCharts from '../AmapCharts';
import classNames from 'classnames';
import WarnTable from './WarnTable';
import { CloseCircleOutlined, DownOutlined } from '@ant-design/icons';
import AddressModal from '../components/AddressModal';
import CarFilterTag from './CarFilterTag';
import CarTree from './CarTree';

const DEFAULT_CENTER = [107.2461, 33.0361];
const ZOOM = 2;
const ZOOM_LEVEL = 6;
const visiualRight = '4%';
const visiualBottom = '35%';

let searchCarRoute: any = null;
// const topNumber = 10000;

let option = {};
let myChart: any = null;
let carListData = [];
function MapCharts(props: any) {
  const publish = usePublish();
  // 是否冷链角色
  const isColdChain = isFoodRole();
  const {
    deptNoStr,
    onCloseBottom, //收起底部节点数据模块
    dateRange, //全局日期查询参数
    isOpenDatePanel, //是否关闭日期选择面板
    isShowBottom, //
    isAmapVisible,
    setIsAmapVisible,
    isShowLeft,
    setAMapParams,
    AMapParams,
    refreshFlag,
    isFullscreen,
    isManager,
    addressModalVisible,
    setAddressModalVisible,
    showTop,
    onCloseLeft,
    setShowTop,
  } = props;
  const latestDateRange = useRef(dateRange);

  const [currentAddress, setCurrentAddress] = useState('');
  const [isChinaMap, setIsChinaMap] = useState(false);

  const [carToolXY, setCarToolXY] = useState({
    left: 0,
    top: 0,
  });
  const [carTooltipData, setCarTooltipData] = useState({});

  const [cardData, setCardData] = useState({});
  const [treeData, setTreeData] = useState<any[]>([]); //左侧目录树
  const [AmapCarListData, setAmapCarListData] = useState([]); //Amap地图车辆-展示数据
  const [initCarListData, setInitCarListData] = useState([]); //地图车辆原始数据
  const [carListLoading, setCarListLoading] = useState(true); //地图车辆
  const [treeLoading, setTreeLoading] = useState(true);
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层
  const [carFilterParams, setCarFilterParams] = useState({}); //车辆树查询参数

  const [amapRouteSeries, setAmapRouteSeries] = useState([]); //amap图车辆轨迹数据
  const [amapCarSeries, setAmapCarSeries] = useState([]); //amap图车辆实时点数据
  const [truckPlanData, setAmapTruckPlanSeries] = useState([]); //amap图导航路线
  const [speedRouteList, setAmapSpeedRouteSeries] = useState([]); //amap图堵车路线
  const [jamRouteList, setAmapJamRouteSeries] = useState([]); //amap图堵车路线
  const [severeJamRouteList, setSevereJamRouteSeries] = useState([]); //amap图堵车路线
  const [stopPointData, setAmapStopPointSeries] = useState([]); //amap图停车点

  const [feedFactory, setFeedFactory] = useState([]); //饲料厂数据
  const [pigFactory, setPigFactory] = useState([]); //养殖场数据
  const [foodFactory, setFoodFactory] = useState([]); //食品工厂数据
  const [foodCustomer, setFoodCustomer] = useState([]); //食品客户数据
  const [isPigVisible, setIsPigVisible] = useState(true); //是否显示猪场 默认显示
  const [isFeedVisible, setIsFeedVisible] = useState(true); //是否显示饲料厂 默认显示
  const [isCarVisible, setIsCarVisible] = useState(true); //是否显示异常车辆 默认显示
  const [isCustomerVisible, setIsCustomerVisible] = useState(true); //是否显示客户 默认显示
  const [isFactoryVisible, setIsFactoryVisible] = useState(true); //是否显示工厂 默认显示

  const queryData = () => {
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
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
    // 食品顶部统计
    if (isColdChain) {
      queryFoodTopCard();
      queryFoodFactoryLocation();
      queryFoodCustomerLocation();
    } else {
      queryTopCard();
      // 非冷链的才看猪场、饲料厂
      queryFeedFactory();
      queryBreedingUnitLocation();
    }
    queryCarrierCarStatistics(carFilterParams);
  };

  const queryCarrierCarStatistics = (obj: any) => {
    const new_obj = obj ? { ...obj } : { ...carFilterParams };
    setTreeLoading(true);
    setCarListLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
      bizType: isColdChain ? '食品' : '',
      ...new_obj,
    };
    if (obj) {
      setCarFilterParams(obj);
    }
    getCarrierCarStatistics({
      ...params,
    }).then((res: any) => {
      if (res.code === 200) {
        const carList = res.data?.carList || []; //全部车辆
        const carrierList = res.data?.carrierList || [];
        if (carrierList.length) {
          setTreeData([
            {
              carrier_name: '全部车辆',
              carrier_id: 'all',
              id: 'all',
              number: carList.length,
              isLeaf: false,
              children: carrierList.map((item) => {
                return {
                  ...item,
                  id: item.carrier_id,
                  children: Array.isArray(item.children)
                    ? item.children.map((it) => {
                        return {
                          ...it,
                          id: `${item.carrier_id}_${it.plate_number}`,
                          isLeaf: true,
                        };
                      })
                    : [],
                };
              }),
            },
          ]);
        } else {
          setTreeData([]);
        }
        const new_carList = carList
          .filter((item: any) => item.location)
          .map((it) => {
            const location = JSON.parse(it.location);
            return {
              ...it,
              name: it.plate_number,
              value: [location.lng, location.lat],
            };
          });
        // setCarListData(new_carList);
        carListData = new_carList;
        setInitCarListData(new_carList);
        setAmapCarListData(new_carList);
        setTreeLoading(false);
        setCarListLoading(false);
        setCarListPoint(new_carList);
      } else {
        setTreeData([]);
        // setCarListData([]);
        carListData = [];
        setInitCarListData([]);
        setAmapCarListData([]);

        setTreeLoading(false);
        setCarListLoading(false);
        setCarListPoint([]);
      }
    });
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
  const handleFilterCarList = (type: string, name: string) => {
    if (isAmapVisible) {
      if (type === '全部') {
        setAmapCarListData(initCarListData);
        return;
      }
      const data = initCarListData.filter((item: any) => type.indexOf(item[name]) > -1);
      setAmapCarListData(data);
    } else {
      if (type === '全部') {
        setCarListPoint(initCarListData);
        carListData = initCarListData;
        return;
      }
      const data = initCarListData.filter((item: any) => type.indexOf(item[name]) > -1);
      setCarListPoint(data);
      carListData = data;
    }
  };
  // 饲料厂标记点
  const setFeedFactoryPoint = (dataList: any, type?: string) => {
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

      if (type && type === 'search' && Array.isArray(dataList) && dataList.length) {
        const factoryName = dataList[0].factoryName;
        const factoryValue = dataList[0].value;
        handleFeedData(factoryName, factoryValue);
      }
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
    myChart.setOption(option);
    myChart.resize();
  };
  // 点击饲料厂 查询进出场数据
  const handleFeedData = (name: string, value: any) => {
    getWayBillByFeedFactory({
      startDate: moment(latestDateRange.current[0]).format('YYYY-MM-DD'),
      endDate: moment(latestDateRange.current[1]).format('YYYY-MM-DD'),
      limitSize: 100,
      factoryName: name,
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
        //     center: value,
        //   },
        // ],

        series: seriesData,
      };
      option = new_option;

      myChart?.setOption({
        ...new_option,
      });
      myChart?.resize();
    });
  };
  // 点击猪场 查询数据
  const handleBreedData = (name: string, code: string | number, value: any) => {
    getWayBillByBreedingUnit({
      startDate: moment(latestDateRange.current[0]).format('YYYY-MM-DD'),
      endDate: moment(latestDateRange.current[1]).format('YYYY-MM-DD'),
      limitSize: 100,
      breedingUnit: name,
      breedingUnitCode: code,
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
        series: seriesData,
      };
      option = new_option;
      myChart?.setOption({
        ...new_option,
      });

      myChart?.resize();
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
      myChart?.setOption({
        ...new_option,
      });
      myChart?.resize();
    });
  };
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

      myChart?.setOption({
        ...new_option,
      });
      myChart?.resize();
    });
  };
  // 猪场标记点
  const setPigFactoryPoint = (dataList: any, type?: string) => {
    // 有单据进出的点
    const dataListOfBill = dataList.filter((item) => item.count);
    // 无单据的饲料厂
    const newDataList = dataList.filter((item) => !item.count);
    const zhuchangIndex = option.series.findIndex((item: any) => item.name === 'zhuchang');
    const pigOfBillIndex = option.series.findIndex((item: any) => item.name === 'pigOfBill');
    // 是否存在猪场
    if (zhuchangIndex > -1) {
      option.series[zhuchangIndex].data = newDataList;
      option.series[pigOfBillIndex].data = dataListOfBill;

      if (type && type === 'search' && Array.isArray(dataList) && dataList.length) {
        const name = dataList[0].name;
        const code = dataList[0].code;
        const value = dataList[0].value;
        handleBreedData(name, code, value);
      }
    } else {
      option.series.push(
        {
          name: 'zhuchang',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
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

    myChart.setOption(option);
    myChart.resize();
  };
  // 食品工厂标记点
  const setFoodFactoryPoint = (dataList: any, type?: string) => {
    const series = option.series;
    // 是否存在食品工厂
    const foodFactoryIndex = series.findIndex((item: any) => item.name === 'foodFactory');
    if (foodFactoryIndex > -1) {
      option.series[foodFactoryIndex].data = dataList;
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

    myChart.setOption(option);
    myChart.resize();
  };
  // 食品客户标记点
  const setFoodCustomerPoint = (dataList: any, type?: string) => {
    if (!option.series) return;
    const { features } = province;
    const propertiesName = features.map((it) => it.properties.name);
    // 省份地图时  只显示地图范围内的客户
    const newDataList = isChinaMap
      ? dataList
      : dataList.filter((item) => {
          const province = item.province;
          return propertiesName.includes(province);
        });

    // 是否存在食品工厂
    const foodCustomerIndex = option.series.findIndex((item: any) => item.name === 'foodCustomer');
    if (foodCustomerIndex > -1) {
      option.series[foodCustomerIndex].data = newDataList;
    } else {
      option.series.push({
        name: 'foodCustomer',
        type: 'scatter', //猪场
        coordinateSystem: 'geo',
        symbol: `image://${IMAGE_PATH}/screen/customer.png`, // 自定义散点样式
        symbolSize: [15, 15], // 散点大小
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
        data: newDataList,
      });
    }

    myChart.setOption(option);
    myChart.resize();
  };
  //地图车辆-车牌号显示
  const setCarListPoint = (dataArr: any) => {
    let dataList = dataArr;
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
    // 饲料车
    const feedCarList = dataList.filter((item) => item.order_type === '饲料');
    // 猪只车
    const pigCarList = dataList.filter((item) => item.order_type === '猪只');
    // 冷链车
    const coldCarList = dataList.filter((item) => item.order_type === '食品');
    var zoomLevel = myChart.getOption().geo[0].zoom;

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
      } else {
        if (plateNumberPigIndex > -1) {
          option.series[plateNumberPigIndex].data = [];
          option.series[plateNumberFeedIndex].data = [];
          option.series[plateNumberColdIndex].data = [];
        }

        option.series.push({
          name: 'plateNumberCircle',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          hoverAnimation: true,
          data: new_carListData,
          symbolSize: [100, 100], // 散点大小
          zlevel: 5,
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
      if (plateNumberPigIndex > -1) {
        option.series[plateNumberPigIndex].data = pigCarList;
        option.series[plateNumberFeedIndex].data = feedCarList;
        option.series[plateNumberColdIndex].data = coldCarList;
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
            coordinateSystem: 'geo',
            hoverAnimation: true,
            data: pigCarList,
            ...getPlateNumberObj(),
          },
          {
            name: 'plateNumberFeed',
            type: 'scatter', //饲料车
            coordinateSystem: 'geo',
            hoverAnimation: true,
            data: feedCarList,
            ...getPlateNumberObj('icon05_slc.png'),
          },
          {
            name: 'plateNumberCold',
            type: 'scatter', //冷链车
            coordinateSystem: 'geo',
            hoverAnimation: true,
            data: coldCarList,
            ...getPlateNumberObj('icon_ll.png'),
          },
        );
      }
    }
    myChart?.setOption({
      ...option,
    }); //绘图
    myChart.resize();
  };
  // 车辆数据热力图
  const setCarNum = (dataList: any, topNumber: number) => {
    const hasCarNumData = dataList.filter((it: any) => it.carNum > 0);
    const dataName = hasCarNumData.map((it: any) => it.area);
    // 从china数组对象中找到名称属于dataName里面的数据并且取出properties.cp
    const data = china.features.filter((it: any) => {
      return dataName.includes(it.properties.name);
    });
    // const regionData = data.map((it) => {
    //   return {
    //     name: it.properties.name,
    //     value: it.properties.cp,
    //   };
    // });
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
    myChart?.setOption({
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
    getTopStatistics(params).then((res: any) => {
      if (res.code === 200) {
        const { cnt, numPig, weightFeed, weightPig, mileage } = res.data;
        setCardData({
          cnt,
          numPig: numPig ? numPig.toFixed(2) : 0,
          weightFeed: weightFeed ? weightFeed.toFixed(2) : 0,
          weightPig: weightPig ? weightPig.toFixed(2) : 0,
          mileage: mileage ? mileage.toFixed(2) : 0,
        });
      } else {
        setCardData({
          cnt: 0,
          numPig: 0,
          weightFeed: 0,
          weightPig: 0,
          mileage: 0,
        });
        message.error(res.msg || '获取总数失败');
      }
    });
  };
  // 查询食品顶部卡片总数
  const queryFoodTopCard = () => {
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
      bizType: '食品',
    };
    getTopStatistics(params).then((res: any) => {
      if (res.code === 200) {
        const { cntCar, cntCustomer, cntOrder, weight, mileage } = res.data;
        setCardData({
          cntCar,
          cntCustomer,
          cntOrder,
          weight: weight ? weight.toFixed(2) : 0,
          mileage: mileage ? mileage.toFixed(2) : 0,
        });
      } else {
        setCardData({
          cntCar: 0,
          cntCustomer: 0,
          cntOrder: 0,
          weight: 0,
          mileage: 0,
        });
        message.error(res.msg || '获取总数失败');
      }
    });
  };
  // 切换地图
  const switchMap = (data: boolean) => {
    if (data) {
      echarts.registerMap('china', china);
      myChart.resize();
    } else {
      echarts.registerMap('china', province);
      myChart.resize();
    }
    setIsChinaMap(data);
  };
  useEffect(() => {
    setFoodCustomerPoint(foodCustomer);
  }, [isChinaMap]);
  useEffect(() => {
    myChart = echarts.init(chartRef.current);
    const mapData = isChinaMap ? china : province;
    echarts.registerMap('china', mapData);
    initOption();
    myChart.on('mouseover', (params) => {
      const new_option = {
        ...option,
        tooltip: {
          ...option.tooltip,
          formatter: setFormatterToolTip(params),
        },
      };
      option = new_option;
      myChart?.setOption({
        ...new_option,
      });
    });
    myChart.on('click', (params) => {
      const { name } = params;
      const { features } = china;
      const provice = features.find((item) => {
        return item.properties.name === name;
      });
      if (params.seriesName === '车辆实时点') {
        const offsetX = params.event.offsetX + 20;
        const offsetY = params.event.offsetY - 200;
        setCarToolXY({
          left: offsetX,
          top: offsetY,
        });
        setCarTooltipData(params.data);
        return;
      }
      if (params.seriesName === 'plateNumberCircle') {
        const dataName = params.data.name;
        const proviceData = features.find((item) => {
          return item.properties.name === dataName;
        });
        setIsShowMask(false); //层级放大 去掉遮罩层
        setAMapParams({
          zoom: 7,
          center: proviceData.properties.cp,
          coordinates: proviceData.geometry.coordinates,
          name: proviceData.properties.name,
        });
        setIsAmapVisible(true);
        return;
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
        return;
      }
      // 点击饲料厂
      if (['siliaochang', 'feedOfBill'].includes(params.seriesName)) {
        handleFeedData(params.name, params.data.value);
      }
      if (['pigOfBill', 'zhuchang'].includes(params.seriesName)) {
        handleBreedData(params.name, params.data.code, params.data.value);
      }
      if (params.seriesName === 'foodFactory') {
        handleFoodFactoryData(params.data, params.value);
      }
      // 点击客户
      if (params.seriesName === 'foodCustomer') {
        handleFoodCustomerData(params.data);
      }
    });
    unsubscribe(searchCarRoute);
    searchCarRoute = useSubscribe('searchCarRoute', function (msg: any, result: any) {
      const routeData = result.routeData || [];
      const carData = result.carData || [];
      const truckPlanData = result.truckPlanData || [];
      const speedRouteList = result.speedRouteList || [];
      const jamRouteList = result.jamRouteList || [];
      const severeJamRouteList = result.severeJamRouteList || [];
      const stopPointData = result.stopPointData || []; //停车点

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
      setIsShowMask(false);
      setAMapParams({
        ...AMapParams,
        name: '',
        coordinates: [],
      });
      console.log(routeData, truckPlanData, '111');
    });
    return () => {
      myChart.dispose(); // 清理chart实例
    };
  }, []);
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryData();
      latestDateRange.current = dateRange;
    }
  }, [isOpenDatePanel, deptNoStr, dateRange]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData();
    }
  }, [refreshFlag]);

  useEffect(() => {
    const new_option = {
      ...option,
      visualMap: {
        ...option.visualMap,
      },
    };
    option = new_option;
    myChart?.setOption({
      ...new_option,
    }); //绘图
  }, [isFullscreen]);

  useEffect(() => {
    myChart.on('geoRoam', function (params) {
      var zoomLevel = myChart.getOption().geo[0].zoom;
      var center = myChart.getOption().geo[0].center;
      if (zoomLevel < ZOOM_LEVEL) {
        setCarListPoint(carListData);
        setIsShowMask(true); //层级缩小 显示遮罩层
      } else {
        setCarListPoint(carListData);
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
      myChart?.setOption({
        ...new_option,
      });
    });
  }, [carListLoading]);
  const chartRef = useRef(null);
  const unsubscribe = useUnsubscribe();
  // 设置统一tooltip
  const setFormatterToolTip = (params: any) => {
    const { seriesName } = params;
    if (seriesName === '省份标记') return;
    let tipHtml = '';

    // 2024-08-08版本去掉
    // if (['车辆数据'].includes(seriesName)) {
    //   tipHtml = provinceTooltip(params);
    // }
    if (['plateNumberCircle'].includes(seriesName)) {
      tipHtml = `<div style="padding:5px">${params.data.name}车辆：${params.data.number}</div>`;
    }
    if (
      [
        'siliaochang',
        'feedOfBill',
        'cheliang',
        'plateNumberPig',
        'plateNumberFeed',
        'plateNumberCold',
        'foodFactory',
        'foodCustomer',
        '车辆数据',
      ].includes(seriesName)
    ) {
      tipHtml = `<div style="padding:5px">${params.name}</div>`;
    }

    if (['zhuchang', 'pigOfBill'].includes(seriesName)) {
      tipHtml = feedTooltip(params);
    }
    if (seriesName === '车辆轨迹') {
      // 鼠标经过车辆轨迹线
      tipHtml = trackTooltip(params);
    }
    if (seriesName === '车辆实时点') {
      // 鼠标经过车辆轨迹线
      tipHtml = '点击查看详情';
    }
    if (seriesName === '车辆停车点') {
      // 鼠标经过车辆轨迹线
      tipHtml = `停车${params.data.cost_time}分钟`;
    }
    if (seriesName === '起点' || seriesName === '终点') {
      // 鼠标经过车辆轨迹线
      tipHtml = seriesName;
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
        show: false,
        min: 0,
        max: 1370,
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
          zoom: ZOOM, //视角缩放比例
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

    myChart.setOption(option);
  };
  const handleBack = () => {
    setIsAmapVisible(false);
    setAmapRouteSeries([]);
    setAmapCarSeries([]);
    setAmapTruckPlanSeries([]);
    setAmapSpeedRouteSeries([]);
    setAmapJamRouteSeries([]); //堵车路线
    setSevereJamRouteSeries([]); //堵车路线
    setAmapStopPointSeries([]);
    setIsShowMask(true);
    setAMapParams({
      ...mapParams,
    });
    publish('backMap', {
      isBack: true,
      fromType: AMapParams.name ? 'provice' : 'realtime', //有名称就说明是从省份列表进入的，否则就是实时地图
    });
  };

  const handleClear = (e: any) => {
    // 阻止冒泡
    e.stopPropagation();
    e.preventDefault();
    setFeedFactoryPoint(feedFactory);
    setPigFactoryPoint(pigFactory);
    setCurrentAddress('');
    const seriesData = setLinesData(option, [], []);
    option.series = seriesData;
    myChart?.setOption({
      ...option,
    });
    myChart?.resize();
  };

  // 点击显示、隐藏猪场
  const handleShowPoint = (e: any, visible: boolean, data: any, type: string) => {
    // 阻止冒泡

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

  const addressModalProps = {
    addressModalVisible,
    setAddressModalVisible,
    feedFactory,
    pigFactory,
    setFeedFactoryPoint,
    setPigFactoryPoint,
    setCurrentAddress,
  };
  return (
    <div className={styles.screenContentCenter}>
      {carToolXY.left ? (
        <CarToolTipBox
          carTooltipData={carTooltipData}
          carToolXY={carToolXY}
          setCarToolXY={setCarToolXY}
        />
      ) : (
        ''
      )}
      <CarTree
        onCloseLeft={onCloseLeft}
        isShowLeft={isShowLeft}
        treeData={treeData}
        queryCarrierCarStatistics={queryCarrierCarStatistics}
        treeLoading={treeLoading}
        setShowTop={setShowTop}
      />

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
          dateRange={dateRange}
          carList={AmapCarListData}
          truckPlanData={truckPlanData}
          speedRouteList={speedRouteList}
          jamRouteList={jamRouteList}
          severeJamRouteList={severeJamRouteList}
          stopPointData={stopPointData}
        />
      ) : (
        ''
      )}

      {isShowMask ? <div className={styles.contentMask}></div> : ''}
      <div className={isAmapVisible ? styles.mapActionWarpTop : styles.mapActionWarp}>
        {/* 食品不需要猪场、饲料厂筛选 */}
        {isColdChain ? (
          ''
        ) : (
          <Row
            className={isAmapVisible ? styles.factorySelectAmap : styles.factorySelect}
            onClick={() => {
              setAddressModalVisible(true);
            }}
          >
            <Col span={22}>{currentAddress}</Col>
            <Col span={2}>
              {currentAddress ? <CloseCircleOutlined onClick={handleClear} /> : <DownOutlined />}
            </Col>
          </Row>
        )}

        <CarFilterTag handleFilterCarList={handleFilterCarList} isAmapVisible={isAmapVisible} />
      </div>

      <div className={styles.mapChartsContainer} ref={chartRef}></div>
      {isAmapVisible ? (
        ''
      ) : isColdChain ? (
        <ColdCard showTop={showTop} isManager={isManager} cardData={cardData} />
      ) : (
        <div className={styles.contentTop2} style={{ display: showTop ? 'flex' : 'none' }}>
          <TopCard
            isManager={isManager}
            title="总运单"
            number={cardData.cnt || 0}
            icon="icon01_zyd.png"
            color="#EFB440"
          />
          <TopCard
            isManager={isManager}
            title="总里程(KM)"
            number={cardData.mileage || 0}
            icon="icon02_zlc.png"
            color="#11E2E2"
          />

          <TopCardPig
            icon="zts.png"
            color="#EFB440"
            numPig={cardData.numPig || 0}
            weightPig={cardData.weightPig || 0}
          />
          <TopCard
            isManager={isManager}
            title="总货量_饲料(吨)"
            number={cardData.weightFeed || 0}
            icon="icon03_zhl.png"
            color="#EFB440"
          />
        </div>
      )}

      {/* 图例 */}
      <div
        className={classNames({
          [styles.mapLegendWarp]: true,
          [styles.mapLegendWarp1]: isShowBottom && !isAmapVisible,
          [styles.mapLegendWarpB]: !isShowBottom && !isAmapVisible,
          [styles.mapLegendWarpA]: isAmapVisible,
        })}
        style={{ color: isAmapVisible ? '#000' : '#fff' }}
      >
        <div className={styles.routeRow}>
          <div className={styles.routeRowIcon1}></div>
          <span>行驶路线</span>
        </div>
        <div className={styles.routeRow}>
          <div className={styles.routeRowIcon2}></div>
          <span>导航路线</span>
        </div>
        {/* 食品不需要猪场 */}
        {isColdChain ? (
          <div className={styles.legendRow}>
            <div
              className={styles.legendIconFactory}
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
        ) : (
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
        )}
        {/* 食品不需要饲料厂 */}

        {isColdChain ? (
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
        ) : (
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
        )}
      </div>
      {isAmapVisible ? (
        ''
      ) : (
        <div
          className={classNames({
            [styles.switchMapWarp]: true,
          })}
          onClick={() => {
            switchMap(!isChinaMap);
          }}
        >
          {isChinaMap ? '切换省份' : '切换全国'}
        </div>
      )}

      {isAmapVisible ? (
        ''
      ) : (
        <WarnTable
          dateRange={dateRange}
          refreshFlag={refreshFlag}
          isOpenDatePanel={isOpenDatePanel}
          onCloseBottom={onCloseBottom}
          isShowBottom={isShowBottom}
        />
      )}
    </div>
  );
}
export default connect((state) => state)(MapCharts);
