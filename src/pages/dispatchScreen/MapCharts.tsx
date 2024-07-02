/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-07-02 15:05:07
 */
import React, { useEffect, useRef, useState } from 'react';
import { connect } from 'dva';
import china from './China.json';
import province from './Province.json';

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
  plateNumberObj,
} from './common';
import moment from 'moment';
import styles from './index.less';
import TopCard from './components/TopCard';
import TopCardPig from './components/TopCardPig';
import CarNodeData from './CarNodeData';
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
} from '@/services/Screen';
import AmapCharts from './AmapCharts';
import classNames from 'classnames';
import WarnTable from './components/WarnTable';
import { DownOutlined } from '@ant-design/icons';
import AddressModal from './components/AddressModal';
import AbnormalWarnModal from './components/AbnormalWarnModal';
const Name_Space = 'globalDva';
const ZOOM_LEVEL = 6;
const DEFAULT_CENTER = [112.2461, 32.0361];
const visiualRight = '4%';
const visiualBottom = '35%';

let changeMapCharts: any = null;
// const topNumber = 10000;

let option = {};
let myChart: any = null;
function MapCharts(props: any) {
  const { globalDva, dispatch } = props;
  const { anbormalCarList, filterBiztype, initAnbormalCarList } = globalDva;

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
    isManager,
  } = props;
  const [cardData, setCardData] = useState({
    cnt: 0, //总运单
    weight: 0, //总货重
    mileage: 0, //总里程
  });
  const [amapRouteSeries, setAmapRouteSeries] = useState([]); //amap图车辆轨迹数据
  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择大区
  const [amapCarSeries, setAmapCarSeries] = useState([]); //amap图车辆实时点数据
  const [feedFactory, setFeedFactory] = useState([]); //饲料厂数据
  const [pigFactory, setPigFactory] = useState([]); //养殖场数据
  const [carList, setCarList] = useState([]); //地图车辆
  const [isChinaMap, setIsChinaMap] = useState(false);
  const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常告警弹窗
  const [alarmList, setAlarmList] = useState([]); //异常告警数据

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
    queryCarLocationList();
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
  const setFeedFactoryPoint = (dataList: any) => {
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
  const setPigFactoryPoint = (dataList: any) => {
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
  const setAbnormalCarPoint = (dataList: any) => {
    const carSeries = option.series.filter((it) => it.name === 'cheliang');
    let new_option = [];
    if (carSeries.length) {
      new_option = {
        ...option,
        series: option.series.map((item) => {
          if (item.name === 'cheliang') {
            return {
              ...item,
              data: dataList,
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
            zlevel: 51,//高于plateNumberCircle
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
            data: dataList,
          },
        ],
      };
    }

    option = new_option;
    myChart.setOption(option); //绘图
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
    var zoomLevel = myChart.getOption().geo[0].zoom;

    const plateNumberIndex = option.series.findIndex((item: any) => item.name === 'plateNumber');
    const plateCircleIndex = option.series.findIndex(
      (item: any) => item.name === 'plateNumberCircle',
    );
    const proviceIndex = option.series.findIndex((item: any) => item.name === '省份标记');
    // zoomLevel小于ZOOM_LEVEL  展示数字
    if (zoomLevel < ZOOM_LEVEL) {
      if (plateCircleIndex > -1) {
        // 删除索引为plateNumberIndex的数据
        option.series[plateCircleIndex].data = new_carListData;
        if (proviceIndex > -1) {
          option.series[proviceIndex].label.normal.show = false;
        }
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
      } else {
        if (plateNumberIndex > -1) {
          option.series[plateNumberIndex].data = [];
        }
        if (proviceIndex > -1) {
          option.series[proviceIndex].label.normal.show = false;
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
        if (proviceIndex > -1) {
          option.series[proviceIndex].label.normal.show = true;
        }
      } else {
        if (plateCircleIndex > -1) {
          option.series[plateCircleIndex].data = [];
        }
        if (proviceIndex > -1) {
          option.series[proviceIndex].label.normal.show = true;
        }

        option.series.push({
          name: 'plateNumber',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          hoverAnimation: true,
          data: dataList,
          ...plateNumberObj,
        });
      }
    }
    myChart?.setOption({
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
      myChart = echarts.init(chartRef.current);
      const mapData = isChinaMap ? china : province;
      echarts.registerMap('china', mapData);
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
        setAmapCarSeries(carData.data);
        setIsAmapVisible(true);
        setIsShowMask(false);
      });
    }
  }, [dateRange, isOpenDatePanel]);

  useEffect(() => {
    const new_option = {
      ...option,
      visualMap: {
        ...option.visualMap,
        right: isManager ? visiualRight : '26%',
        bottom: isFullscreen ? '8%' : isManager ? visiualBottom : '25%',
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
    setAbnormalCarPoint(anbormalCarList);
  }, [anbormalCarList]);
  useEffect(() => {
    myChart.on('geoRoam', function (params) {
      var zoomLevel = myChart.getOption().geo[0].zoom;
      var center = myChart.getOption().geo[0].center;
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
      myChart?.setOption({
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

    if (['车辆数据'].includes(seriesName)) {
      tipHtml = provinceTooltip(params);
    }
    if (['siliaochang', 'cheliang', 'plateNumber'].includes(seriesName)) {
      tipHtml = `<div style="padding:5px">${params.name}</div>`;
    }
    if (['plateNumberCircle'].includes(seriesName)) {
      tipHtml = `<div style="padding:5px">${params.data.name}车辆：${params.data.number}</div>`;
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
        show: true,
        min: 0,
        max: 1370,
        right: isManager ? visiualRight : '26%',
        bottom: isManager ? visiualBottom : '25%',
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
  const handleClickAbnormalCar=(data:any)=>{
    setAlarmList(data);
    setAbnormalModalVisible(true);
  }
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
          feedFactory={feedFactory}
          pigFactory={pigFactory}
          dateRange={dateRange}
          carList={carList}
          handleClickAbnormalCar={handleClickAbnormalCar}
        />
      ) : (
        ''
      )}

      <div className={styles.mapChartsContainer} ref={chartRef}></div>
      <div className={isManager ? styles.contentTop2 : styles.contentTop}>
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
        {isManager ? (
          <>
            <TopCardPig icon="zts.png" color="#EFB440" number={1234} />
            <TopCard
              isManager={isManager}
              title="总货量_饲料(吨)"
              number={cardData.weight || 0}
              icon="icon03_zhl.png"
              color="#EFB440"
            />
          </>
        ) : (
          <TopCard
            isManager={isManager}
            title="总货量(吨)"
            number={cardData.weight || 0}
            icon="icon03_zhl.png"
            color="#FF7647"
          />
        )}
      </div>

      {/* 图例 */}
      <div
        className={classNames({
          [styles.mapLegendWarp]: true,
          [styles.mapLegendWarp1]: isShowLeft,
          [styles.mapLegendWarp2]: !isShowLeft,
          [styles.mapLegendWarp3]: !isShowBottom,
          [styles.mapLegendWarp4]: isManager,
        })}
        style={{ color: isAmapVisible ? '#000' : '#fff' }}
      >
        <div className={styles.legendRow}>
          <div className={styles.legendIcon1}>
            <div></div>
          </div>
          {/* <img src={`${IMAGE_PATH}/screen/zhuchang.png`} /> */}
          <span>猪场({pigFactory.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div className={styles.legendIcon2}>
            <div></div>
          </div>
          {/* <img src={`${IMAGE_PATH}/screen/siliaochang.png`} /> */}
          <span>饲料厂({feedFactory.length})</span>
        </div>
        <div className={styles.legendRow}>
          <div className={styles.legendIcon3}>
            <div></div>
          </div>
          {/* <img src={`${IMAGE_PATH}/screen/cheliang.png`} /> */}
          <span>异常车辆({anbormalCarList.length})</span>
        </div>
      </div>
      {/* 地图猪场 饲料厂 车辆图例  */}
      {isManager ? (
        ''
      ) : (
        <div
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
        </div>
      )}
      {isManager ? (
        <WarnTable />
      ) : (
        <CarNodeData
          isShowBottom={isShowBottom}
          dateRange={dateRange}
          onCloseBottom={onCloseBottom}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
        />
      )}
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
