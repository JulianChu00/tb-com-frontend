/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-06-19 14:08:51
 */
import React, { useEffect, useRef, useState } from 'react';
import { connect } from 'dva';
import china from '../China.json';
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
  plateNumberObj,
} from '../common';
import moment from 'moment';
import styles from './index.less';
import TopCard from '../components/TopCard';
import TopCardPig from '../components/TopCardPig';
import { useSubscribe, useUnsubscribe, usePublish } from '@/utils/pubsubHook';
import { Col, Row, message } from 'antd';
import {
  getRegionData,
  getCenterTop,
  getFeedFactoryList,
  getWayBillByFeedFactory,
  getBreedingUnitLocation,
  getWayBillByBreedingUnit,
  getCarLocationList,
  getTopStatistics,
} from '@/services/Screen';
import AmapCharts from '../AmapCharts';
import classNames from 'classnames';
import WarnTable from './WarnTable';
import { CloseCircleOutlined, DownOutlined } from '@ant-design/icons';
import AddressModal from '../components/AddressModal';
import CarFilterTag from './CarFilterTag';
import CarTree from './CarTree';
const Name_Space = 'globalDva';

const geoCoordMap = {
  安徽: [117.2461, 32.0361],
  浙江: [120.498, 29.0918],
  江西: [116.0156, 27.29],
};
const visiualRight = '4%';
const visiualBottom = '35%';

let searchCarRoute: any = null;
// const topNumber = 10000;

let option = {};
let myChart: any = null;
function MapCharts(props: any) {
  const publish = usePublish();

  const {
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
    carListData,
    showTop,
    carListLoading,
  } = props;
  const [currentAddress, setCurrentAddress] = useState('');

  const [cardData, setCardData] = useState({
    cnt: 0, //总运单
    weightFeed: 0, //总货重-饲料
    weightPig: 0, //总货重-猪只
    mileage: 0, //总里程
    numPig: 0, //总头数
  });
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层

  const [amapRouteSeries, setAmapRouteSeries] = useState([]); //amap图车辆轨迹数据
  const [amapCarSeries, setAmapCarSeries] = useState([]); //amap图车辆实时点数据
  const [feedFactory, setFeedFactory] = useState([]); //饲料厂数据
  const [pigFactory, setPigFactory] = useState([]); //养殖场数据
  const [carList, setCarList] = useState([]); //地图车辆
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
    queryTopCard();
    queryFeedFactory();
    queryBreedingUnitLocation();
  };
  // 查询饲料厂地址
  const queryFeedFactory = () => {
    getFeedFactoryList({}).then((res: any) => {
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
        setFeedFactoryPoint(feedFactory);
      }
    });
  };
  // 猪场点位渲染
  const queryBreedingUnitLocation = () => {
    getBreedingUnitLocation({}).then((res: any) => {
      if (res.code === 200) {
        const pigFactory = res.data.map((item: any) => {
          return {
            ...item,
            name: item.name,
            value: [item.lng, item.lat],
          };
        });
        setPigFactory(pigFactory);
        setPigFactoryPoint(pigFactory);
      }
    });
  };

  const setFeedFactoryPoint = (dataList: any) => {
    const series = option.series;
    // 是否存在siliaochang
    const siliaochangIndex = series.findIndex((item: any) => item.name === 'siliaochang');
    if (siliaochangIndex > -1) {
      option.series[siliaochangIndex].data = dataList;
      console.log(option, 'feed');

      return;
    }
    const new_option = {
      ...option,
      series: [
        ...option.series,
        {
          name: 'siliaochang',
          type: 'scatter', //饲料厂
          coordinateSystem: 'geo',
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
          data: dataList,
        },
      ],
    };
    option = new_option;
  };
  // 设置航线图

  const setPigFactoryPoint = (dataList: any) => {
    const series = option.series;
    // 是否存在siliaochang
    const zhuchangIndex = series.findIndex((item: any) => item.name === 'zhuchang');
    if (zhuchangIndex > -1) {
      option.series[zhuchangIndex].data = dataList;

      return;
    }
    const new_option = {
      ...option,
      series: [
        ...option.series,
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
          data: dataList,
        },
      ],
    };
    option = new_option;
  };
  //地图车辆-车牌号显示
  const setCarListPoint = (type?: string) => {
    const dataList = carListData;
    const new_carListData = dataList.slice(0, 5);
    var zoomLevel = myChart.getOption().geo[0].zoom;
    const plateNumberSeries = option.series.filter((it) => it.name === 'plateNumber');
    const plateCircleSeries = option.series.filter((it) => it.name === 'plateNumberCircle');
    let new_option = [];
    // zoomLevel小于4  展示数字
    if (zoomLevel < 4) {
      const series = option.series.filter((it) => it.name !== 'plateNumber');
      if (plateCircleSeries.length) {
        new_option = {
          ...option,
          series: series.map((item) => {
            if (item.name === 'plateNumberCircle') {
              return {
                ...item,
                zlevel: zoomLevel < 4 ? 6 : -100,
                opacity: zoomLevel < 4 ? 1 : 0,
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
            ...series,
            {
              name: 'plateNumberCircle',
              type: 'scatter', //猪场
              coordinateSystem: 'geo',
              hoverAnimation: true,
              zlevel: zoomLevel < 4 ? 6 : -100,
              opacity: zoomLevel < 4 ? 1 : 0,
              data: new_carListData,
              symbolSize: [100, 100], // 散点大小
              symbolOffset: [0, '-50%'],
              symbol: `image://${IMAGE_PATH}/screen/carNumber.png`, // 自定义散点样式
              label: {
                show: true,
                color: '#fff',
                fontSize: 28,
                position: 'inside',
                fontFamily: 'Impact',
                padding: [3, 5],
                offset: [5, -2],
                formatter: (params: any) => {
                  return 20;
                },
              },
            },
          ],
        };
      }
    } else {
      const series = option.series.filter((it) => it.name !== 'plateNumberCircle');

      if (plateNumberSeries.length) {
        new_option = {
          ...option,
          series: series.map((item) => {
            if (item.name === 'plateNumber') {
              return {
                ...item,
                data: dataList,
                zlevel: zoomLevel > 4 ? 6 : -100,
                opacity: zoomLevel > 4 ? 1 : 0,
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
            ...series,
            {
              name: 'plateNumber',
              type: 'scatter', //猪场
              coordinateSystem: 'geo',
              hoverAnimation: true,
              zlevel: zoomLevel > 4 ? 6 : -100,
              opacity: zoomLevel > 4 ? 1 : 0,
              data: dataList,
              ...plateNumberObj,
            },
          ],
        };
      }
    }
    option = new_option;
    myChart?.setOption({
      ...new_option,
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
    const regionData = data.map((it) => {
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

  useEffect(() => {
    if (!isOpenDatePanel) {
      myChart = echarts.init(chartRef.current);
      echarts.registerMap('china', china);
      initOption();
      myChart.setOption(option); //绘图
      queryData();
      myChart.on('click', (params) => {
        var zoomLevel = myChart.getOption().geo[0].zoom;
        const { name } = params;
        const { features } = china;
        const provice = features.find((item) => {
          return item.properties.name === name;
        });
        if (provice) {
          // setIsShowMask(false); //层级放大 去掉遮罩层
          // setAMapParams({
          //   zoom: 7,
          //   center: provice.properties.cp,
          //   coordinates: provice.geometry.coordinates,
          //   name: provice.properties.name,
          // });
          // setIsAmapVisible(true);
        }
        // 点击饲料厂
        if (params.seriesName === 'siliaochang') {
          getWayBillByFeedFactory({
            startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
            endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
            limitSize: 100,
            factoryName: params.name,
            // startDate: '2024-04-01',
            // endDate: '2024-04-30',
            // limitSize: 100,
            // factoryName: '蚌埠天邦饲料科技有限公司',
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
              geo: [
                {
                  ...option.geo,
                  zoom: 9,
                  center: params.data.value,
                },
              ],
              series: seriesData,
            };
            option = new_option;

            myChart?.setOption({
              ...new_option,
            });
          });
        }
        if (params.seriesName === 'zhuchang') {
          getWayBillByBreedingUnit({
            startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
            endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
            limitSize: 100,
            breedingUnit: params.name,
            breedingUnitCode: params.data.code,
            // startDate: '2024-04-01',
            // endDate: '2024-05-30',
            // limitSize: 100,
            // breedingUnit: '公桥育肥场',
            // breedingUnitCode: '2021122304',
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
              geo: [
                {
                  ...option.geo,
                  zoom: 9,
                  center: params.data.value,
                },
              ],
              series: seriesData,
            };
            option = new_option;
            myChart?.setOption({
              ...new_option,
            });
          });
        }
      });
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

      // myChart.on('geoRoam', function (params) {
      //   var zoomLevel = myChart.getOption().geo[0].zoom;
      //   var center = myChart.getOption().geo[0].center;
      //   if (zoomLevel < 4) {
      //     setCarListPoint();

      //     setIsShowMask(true); //层级缩小 显示遮罩层
      //   } else {
      //     setIsShowMask(false); //层级放大 去掉遮罩层
      //   }
      //   const new_option = {
      //     ...option,
      //     geo: [
      //       {
      //         ...option.geo,
      //         zoom: zoomLevel,
      //         center: center,
      //       },
      //     ],
      //   };
      //   option = new_option;
      //   myChart?.setOption({
      //     ...new_option,
      //   });
      // });

      // 实时运单数据点击后 更新地图事件监听
      unsubscribe(searchCarRoute);
      searchCarRoute = useSubscribe('searchCarRoute', function (msg: any, result: any) {
        const routeData = result.routeData.data;
        const carData = result.carData.data;
        const truckPlanData = result.truckPlanData.data;
        const speedRouteList = result.speedRouteList;
        let defaultCenter = [116.363199, 39.780457];
        if (Array.isArray(routeData) && routeData.length) {
          const centerPoint =
            Array.isArray(routeData) && routeData.length
              ? routeData[Math.floor(routeData.length / 2)]
              : '';
          // 路线中心点
          defaultCenter = centerPoint ? centerPoint.coords[0] : [117.2461, 32.0361];
        } else if (Array.isArray(carData) && carData.length) {
          // 车辆位置
          defaultCenter = carData[0].value;
        }
        const series = option.series;
        const carLineIndex = series.findIndex((item: any) => item.name === '车辆轨迹');
        const startPointIndex = series.findIndex((item: any) => item.name === '起点');
        const endIndex = series.findIndex((item: any) => item.name === '终点');
        const carPointIndex = series.findIndex((item: any) => item.name === '车辆实时点');
        const linesSeries = option.series.filter((item) => item.name === '车辆轨迹');
        let new_option = {};
        console.log(carLineIndex, 'carLineIndex');
        if (carLineIndex > -1) {
          option.geo[0].center = defaultCenter;
          option.series[carLineIndex].data = routeData;
          option.series[startPointIndex].data =
            Array.isArray(routeData) && routeData.length
              ? [
                  {
                    name: '起点',
                    value: routeData[0].coords[0],
                  },
                ]
              : [];
          option.series[endIndex].data =
            Array.isArray(routeData) && routeData.length
              ? [
                  {
                    name: '终点',
                    value: routeData[routeData.length - 1].coords[0],
                  },
                ]
              : [];
          option.series[carPointIndex].data = carData;
          return;
        }
        // 拥堵路段线段
        const congestionLineData = speedRouteList.map((item) => {
          return {
            name: '拥堵路段',
            type: 'lines',
            coordinateSystem: 'geo',
            zlevel: 8,
            polyline: true,
            lineStyle: {
              type: 'solid',
              width: 5,
              opacity: 1,
              curveness: 0,
              orient: 'horizontal',
              color: '#FF0021',
            },
            show: true,
            data: item.data,
          };
        });
        option.geo[0].center = defaultCenter;
        option.series.push(
          ...congestionLineData,
          {
            name: '车辆轨迹',
            type: 'lines',
            coordinateSystem: 'geo',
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
            data: routeData,
          },
          {
            name: '导航路线',
            type: 'lines',
            coordinateSystem: 'geo',
            zlevel: 6,
            polyline: true,
            lineStyle: {
              type: 'solid',
              width: 5,
              opacity: 1,
              curveness: 0,
              orient: 'horizontal',
              color: '#00AEFF',
            },
            show: true,
            data: truckPlanData,
          },
          {
            name: '起点',
            type: 'scatter', //可以用来添加车辆、猪只坐标点
            coordinateSystem: 'geo',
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
                return Array.isArray(routeData) && routeData.length
                  ? `${routeData[0].startPoint}`
                  : '';
              },
              position: 'top',
              color: '#1E66FF',
              fontSize: 18,
            },
            data:
              Array.isArray(routeData) && routeData.length
                ? [
                    {
                      name: '起点',
                      value: routeData[0].coords[0],
                    },
                  ]
                : [],
          },
          {
            name: '终点',
            type: 'scatter', //可以用来添加车辆、猪只坐标点
            coordinateSystem: 'geo',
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
                return routeData.length ? `${routeData[0].endPoint}` : '';
              },
              position: 'top',
              color: '#1E66FF',
              fontSize: 18,
            },
            data:
              Array.isArray(routeData) && routeData.length
                ? [
                    {
                      name: '终点',
                      value: routeData[routeData.length - 1].coords[0],
                    },
                  ]
                : [],
          },
          {
            name: '车辆实时点',
            type: 'scatter', //猪场
            coordinateSystem: 'geo',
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
            data: carData,
          },
        );
        // if (linesSeries.length) {
        //   new_option = {
        //     ...option,
        //     geo: [
        //       {
        //         ...option.geo,
        //         zoom: 9,
        //         center: defaultCenter,
        //       },
        //     ],
        //     series: option.series.map((item) => {
        //       if (item.name === '车辆轨迹') {
        //         return {
        //           ...item,
        //           data: routeData,
        //         };
        //       } else if (item.name === '起点') {
        //         return {
        //           ...item,
        //           data:
        //             Array.isArray(routeData) && routeData.length
        //               ? [
        //                   {
        //                     name: '起点',
        //                     value: routeData[0].coords[0],
        //                   },
        //                 ]
        //               : [],
        //         };
        //       } else if (item.name === '终点') {
        //         return {
        //           ...item,
        //           data:
        //             Array.isArray(routeData) && routeData.length
        //               ? [
        //                   {
        //                     name: '终点',
        //                     value: routeData[routeData.length - 1].coords[0],
        //                   },
        //                 ]
        //               : [],
        //         };
        //       } else if (item.name === '车辆实时点') {
        //         return {
        //           ...item,
        //           data: carData,
        //         };
        //       } else {
        //         return {
        //           ...item,
        //         };
        //       }
        //     }),
        //   };
        // } else {
        //   // 拥堵路段线段
        //   const congestionLineData = speedRouteList.map((item) => {
        //     return {
        //       name: '拥堵路段',
        //       type: 'lines',
        //       coordinateSystem: 'geo',
        //       zlevel: 8,
        //       polyline: true,
        //       lineStyle: {
        //         type: 'solid',
        //         width: 5,
        //         opacity: 1,
        //         curveness: 0,
        //         orient: 'horizontal',
        //         color: '#FF0021',
        //       },
        //       show: true,
        //       data: item.data,
        //     };
        //   });
        //   new_option = {
        //     ...option,
        //     geo: [
        //       {
        //         ...option.geo,
        //         zoom: 9,
        //         center: defaultCenter,
        //       },
        //     ],
        //     series: [
        //       ...option.series,
        //       ...congestionLineData,
        //       {
        //         name: '车辆轨迹',
        //         type: 'lines',
        //         coordinateSystem: 'geo',
        //         zlevel: 6,
        //         polyline: true,
        //         lineStyle: {
        //           type: 'solid',
        //           width: 5,
        //           opacity: 1,
        //           curveness: 0,
        //           orient: 'horizontal',
        //           color: '#3777FF',
        //         },
        //         show: true,
        //         data: routeData,
        //       },
        //       {
        //         name: '导航路线',
        //         type: 'lines',
        //         coordinateSystem: 'geo',
        //         zlevel: 6,
        //         polyline: true,
        //         lineStyle: {
        //           type: 'solid',
        //           width: 5,
        //           opacity: 1,
        //           curveness: 0,
        //           orient: 'horizontal',
        //           color: '#00AEFF',
        //         },
        //         show: true,
        //         data: truckPlanData,
        //       },
        //       {
        //         name: '起点',
        //         type: 'scatter', //可以用来添加车辆、猪只坐标点
        //         coordinateSystem: 'geo',
        //         symbol: `image://${IMAGE_PATH}/screen/track_start.png`, // 自定义散点样式
        //         symbolSize: [30, 35], // 散点大小
        //         symbolOffset: [0, '-50%'],
        //         hoverAnimation: true,
        //         zlevel: 1,
        //         itemStyle: {
        //           opacity: 1, // 设置透明度为1（不透明）
        //         },
        //         label: {
        //           show: true,
        //           formatter: (p) => {
        //             return Array.isArray(routeData) && routeData.length
        //               ? `${routeData[0].startPoint}`
        //               : '';
        //           },
        //           position: 'top',
        //           color: '#1E66FF',
        //           fontSize: 18,
        //         },
        //         data:
        //           Array.isArray(routeData) && routeData.length
        //             ? [
        //                 {
        //                   name: '起点',
        //                   value: routeData[0].coords[0],
        //                 },
        //               ]
        //             : [],
        //       },
        //       {
        //         name: '终点',
        //         type: 'scatter', //可以用来添加车辆、猪只坐标点
        //         coordinateSystem: 'geo',
        //         symbol: `image://${IMAGE_PATH}/screen/track_end.png`, // 自定义散点样式
        //         symbolSize: [30, 35], // 散点大小
        //         symbolOffset: [0, '-50%'],
        //         hoverAnimation: true,
        //         zlevel: 1,
        //         itemStyle: {
        //           opacity: 1, // 设置透明度为1（不透明）
        //         },
        //         label: {
        //           show: true,
        //           formatter: () => {
        //             return routeData.length ? `${routeData[0].endPoint}` : '';
        //           },
        //           position: 'top',
        //           color: '#1E66FF',
        //           fontSize: 18,
        //         },
        //         data:
        //           Array.isArray(routeData) && routeData.length
        //             ? [
        //                 {
        //                   name: '终点',
        //                   value: routeData[routeData.length - 1].coords[0],
        //                 },
        //               ]
        //             : [],
        //       },
        //       {
        //         name: '车辆实时点',
        //         type: 'scatter', //猪场
        //         coordinateSystem: 'geo',
        //         symbol: `image://${IMAGE_PATH}/screen/cheliang.png`, // 自定义散点样式
        //         symbolSize: [30, 30], // 散点大小
        //         hoverAnimation: true,
        //         zlevel: 1,
        //         itemStyle: {
        //           opacity: 1, // 设置透明度为1（不透明）
        //         },
        //         label: {
        //           show: false,
        //         },
        //         data: carData,
        //       },
        //     ],
        //   };
        // }
        // option = new_option;
        console.log(option, 'option');
        myChart?.setOption({
          ...option,
        }); //绘图
      });
    }
  }, [dateRange, isOpenDatePanel]);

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
    return () => {
      myChart.dispose(); // 清理chart实例
    };
  }, []);
  useEffect(() => {
    if (carListLoading) return;
    setCarListPoint('init');
    myChart.on('geoRoam', function (params) {
      var zoomLevel = myChart.getOption().geo[0].zoom;
      var center = myChart.getOption().geo[0].center;
      if (zoomLevel < 4) {
        setCarListPoint();
        setIsShowMask(true); //层级缩小 显示遮罩层
      } else {
        setCarListPoint();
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

    if (['车辆数据'].includes(seriesName)) {
      tipHtml = provinceTooltip(params);
    }
    if (['siliaochang', 'cheliang', 'plateNumber', 'plateNumberSeries'].includes(seriesName)) {
      tipHtml = `<div style="padding:5px">${params.name}</div>`;
    }

    if (['zhuchang'].includes(seriesName)) {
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
          zoom: 2, //视角缩放比例
          center: [98.2461, 33.0361],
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
  };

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
          feedFactory={feedFactory}
          pigFactory={pigFactory}
          dateRange={dateRange}
          carList={carList}
        />
      ) : (
        ''
      )}

      {isShowMask ? <div className={styles.contentMask}></div> : ''}
      <Row
        className={styles.factorySelect}
        onClick={() => {
          setAddressModalVisible(true);
        }}
      >
        <Col span={22}>{currentAddress}</Col>
        <Col span={2}>
          {currentAddress ? <CloseCircleOutlined onClick={handleClear} /> : <DownOutlined />}
        </Col>
      </Row>
      <div className={styles.mapChartsContainer} ref={chartRef}></div>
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

      {/* 图例 */}
      <div
        className={classNames({
          [styles.mapLegendWarp]: true,
          [styles.mapLegendWarp1]: true,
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
        <div className={styles.legendRow}>
          <div className={styles.legendIcon1}>
            <div></div>
          </div>
          <span>猪场({pigFactory.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div className={styles.legendIcon2}>
            <div></div>
          </div>
          <span>饲料厂({feedFactory.length})</span>
        </div>
      </div>

      <WarnTable
        dateRange={dateRange}
        refreshFlag={refreshFlag}
        isOpenDatePanel={isOpenDatePanel}
        onCloseBottom={onCloseBottom}
        isShowBottom={isShowBottom}
      />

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
