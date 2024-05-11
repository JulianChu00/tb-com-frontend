/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-05-11 14:54:03
 */
import React, { useEffect, useRef, useState } from 'react';
import china from './China.json';
import factory from './factory.json';
import * as echarts from 'echarts'; //全局引入 ，可按需引入
import 'echarts/extension/bmap/bmap';
import { IMAGE_PATH } from '@/utils/common';
import { provinceTooltip, vehicleTooltip, trackTooltip, mapParams } from './common';
import moment from 'moment';
import styles from './index.less';
import TopCard from './components/TopCard';
import CarNodeData from './CarNodeData';
import { useSubscribe, useUnsubscribe, usePublish } from '@/utils/pubsubHook';
import { message } from 'antd';
import { getRegionData, getCenterTop, getFeedFactoryList } from '@/services/Screen';
import AmapCharts from './AmapCharts';
import classNames from 'classnames';

const geoCoordMap = {
  安徽: [117.2461, 32.0361],
  浙江: [120.498, 29.0918],
  江西: [116.0156, 27.29],
};
const convertData = (data) => {
  var res = [];
  for (var i = 0; i < data.length; i++) {
    var geoCoord = geoCoordMap[data[i].name];
    if (geoCoord) {
      res.push({
        name: data[i].name,
        value: geoCoord.concat(data[i].value),
      });
    }
  }
  return res;
};
let changeMapCharts: any = null;
// const topNumber = 10000;

let option = {};
let myChart: any = null;
export default function MapCharts(props: any) {
  const publish = usePublish();

  // 本地猪场、饲料厂数据
  const newFactory = factory.filter((it) => it['精度'] && it['纬度']);
  const pigFactory = newFactory.map((item) => {
    return {
      name: item['场名'],
      value: [item['精度'], item['纬度']],
    };
  });
 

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
  } = props;
  const [cardData, setCardData] = useState({
    cnt: 0, //总运单
    weight: 0, //总货重
    mileage: 0, //总里程
  });
  const [amapRouteSeries, setAmapRouteSeries] = useState([]); //amap图车辆轨迹数据
  const [amapCarSeries, setAmapCarSeries] = useState([]); //amap图车辆实时点数据
  const [feedFactory, setFeedFactory] = useState([]); //饲料厂数据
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
        setFeedFactoryPoint(feedFactory)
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
          data: dataList,
        },
      ],
    };
    option = new_option;
    console.log(new_option, 'new_option');
    // myChart?.setOption({
    //   ...new_option,
    // }); //绘图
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
        symbol: `image://${IMAGE_PATH}/screen/local.png`, // 自定义散点样式
        symbolSize: [42, 60], // 散点大小
        hoverAnimation: true,
        zlevel: 1,
        label: {
          normal: {
            formatter: '{b}',
            position: 'inside',
            show: true,
            offset: [0, -8],
            color: '#fff',
          },
          emphasis: {
            show: true,
          },
        },
        itemStyle: {
          opacity: 1,
          normal: {
            color: '#fff',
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
          setIsShowMask(false); //层级放大 去掉遮罩层
          setAMapParams({
            zoom: 9,
            center: provice.properties.cp,
            coordinates: provice.geometry.coordinates,
          });
          setIsAmapVisible(true);
          // 此地图不要下钻
          // handleChange(provice.properties.cp, myChart);
        }
      });

      myChart.on('geoRoam', function (params) {
        var zoomLevel = myChart.getOption().geo[0].zoom;
        var center = myChart.getOption().geo[0].center;
        let new_option = {
          ...option,
          geo: {
            ...option.geo,
            zoom: zoomLevel,
            center,
          },
        };
        // 层级小于4时清除地图车辆轨迹线、起点、终点
        if (zoomLevel < 4) {
          // let series = setCarRoute([]);
          // new_option.series = series;
          // option = new_option;
          setIsShowMask(true); //层级缩小 显示遮罩层
        } else {
          setIsShowMask(false); //层级放大 去掉遮罩层
        }
        myChart?.setOption({
          ...new_option,
        }); //绘图
      });

      // 实时运单数据点击后 更新地图事件监听
      unsubscribe(changeMapCharts);
      changeMapCharts = useSubscribe('changeMapCharts', function (msg: any, result: any) {
        let series = option.series;
        let zoom = option.geo[0].zoom;
        let center = option.geo[0].center;
        if (result.type === 'line') {
          series = setCityLines(result.data);
          const new_option = {
            ...option,
            geo: {
              ...option.geo,
              zoom,
              center,
            },
            series,
          };
          option = new_option;
          myChart?.setOption({
            ...new_option,
          }); //绘图
        }
        if (result.type === 'route') {
          setAmapRouteSeries(result.data);
          setIsAmapVisible(true);
          setIsShowMask(false);
        }
        if (result.type === 'carPoint') {
          setIsShowMask(false);
          setAmapCarSeries(result.data);
          setIsAmapVisible(true);
        }
      });
    }
  }, [dateRange, isOpenDatePanel]);
  useEffect(() => {
    return () => {
      myChart.dispose(); // 清理chart实例
    };
  }, []);
  const chartRef = useRef(null);
  const unsubscribe = useUnsubscribe();
  // 车辆数据
  const dataList = [
    {
      name: '安徽', //省份名称
      value: 2000, //车辆数量
      carrierNumber: 100, //承运商数量
      availableVehicle: 100, //可用车辆
      onlineVehicle: 100, //在途车辆
      completedTransport: 100, //已完成运单
      totalMileage: 20, //总里程(km)
      totalWarnTimes: 304, //总报警次数
    },
    {
      name: '浙江', //省份名称
      value: 4000, //车辆数量
      carrierNumber: 100, //承运商数量
      availableVehicle: 100, //可用车辆
      onlineVehicle: 100, //在途车辆
      completedTransport: 100, //已完成运单
      totalMileage: 20, //总里程(km)
      totalWarnTimes: 304, //总报警次数
    },
    {
      name: '江西', //省份名称
      value: 6000, //车辆数量
      carrierNumber: 100, //承运商数量
      availableVehicle: 100, //可用车辆
      onlineVehicle: 100, //在途车辆
      completedTransport: 100, //已完成运单
      totalMileage: 20, //总里程(km)
      totalWarnTimes: 304, //总报警次数
    },
  ];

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
        formatter: function (params) {
          const { componentSubType, seriesName } = params;
          let tipHtml = provinceTooltip(params);
          if (seriesName === 'zhuchang' || seriesName === 'siliaochang') {
            tipHtml = `<div style="padding:5px">${params.name}</div>`;
          }
          if (componentSubType === 'scatter' && seriesName === '车辆') {
            // 经过标记点
            tipHtml = vehicleTooltip(params);
          } else if (componentSubType === 'lines') {
            if (seriesName === '车辆轨迹') {
              // 鼠标经过车辆轨迹线
              tipHtml = trackTooltip(params);
            }
          }
          return tipHtml;
        },
      },
      // 左下角热力图例
      visualMap: {
        show: false,
        min: 0,
        max: 1370,
        left: '3%',
        bottom: '5%',
        calculable: true,
        seriesIndex: [0],
        inRange: {
          // color: ['#11E292', '#FF910A', '#FF4D4F'],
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
          center: [117.2461, 32.0361],
          label: {
            normal: {
              show: false,
            },
            emphasis: {
              show: false,
            },
          },
          itemStyle: {
            normal: {
              // areaColor: '#2D67C1',
              areaColor: '#2367D0',
              borderColor: '#093490',
              borderWidth: 3,
              shadowBlur: 5,
              shadowColor: 'rgb(58,115,192)',
              shadowOffsetX: 2,
              shadowOffsetY: 1,
            },
            emphasis: {
              areaColor: '#8dd7fc',
              borderWidth: 1.6,
              shadowBlur: 5,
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
        {
          name: 'zhuchang',
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          // symbol: `image://${IMAGE_PATH}/screen/zhuchang.png`, // 自定义散点样式
          // symbolSize: [25, 25], // 散点大小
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
          name: '散点',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          data: convertData(
            dataList
              .sort(function (a, b) {
                return b.value - a.value;
              })
              .slice(0, 6),
          ),
          rippleEffect: {
            brushType: 'fill',
          },
          itemStyle: {
            normal: {
              color: '#F4E925',
              shadowBlur: 10,
              shadowColor: '#333',
            },
          },

          symbolSize: function (val) {
            return 10;
          },
          showEffectOn: 'render', //加载完毕显示特效
        },
      ],
    };

    myChart.setOption(option);
  };

  // 绘制城市航线图
  const setCityLines = (data: any) => {
    let series = [
      ...option.series,
      {
        name: '航线',
        type: 'lines',
        zlevel: 2,
        effect: {
          show: true,
          period: 4, //箭头指向速度，值越小速度越快
          trailLength: 0.2, //特效尾迹长度[0,1]值越大，尾迹越长重
          symbol: 'arrow', //箭头图标
          symbolSize: 3, //图标大小
        },
        lineStyle: {
          normal: {
            color: '#F4E925',
            width: 2, //尾迹线条宽度
            opacity: 0.5, //尾迹线条透明度
            curveness: 0.3, //尾迹线条曲直度
            type: 'dashed',
          },
        },
        data: data,
      },
    ];
    return series;
  };
  // 绘制车辆轨迹图
  const setCarRoute = (data: any) => {
    // 找到data中最后一个点
    let new_series = option.series;
    // 判断new_series中是否有车辆轨迹
    let hasCarRoute = new_series.filter((it) => it.name === '车辆轨迹').length > 0;
    if (hasCarRoute) {
      new_series = option.series.map((it) => {
        if (it.name === '车辆轨迹') {
          return {
            ...it,
            data: data,
          };
        } else if (it.name === '起点') {
          return {
            ...it,
            data: [
              {
                name: '起点',
                value: data.length ? data[0].coords[0] : [],
              },
            ],
          };
        } else if (it.name === '终点') {
          return {
            ...it,
            data: [
              {
                name: '终点',
                value: data.length ? data[data.length - 1].coords[0] : [],
              },
            ],
          };
        } else {
          return it;
        }
      });
    } else {
      // console.log(data, 'data');
      new_series.push(
        {
          name: '车辆轨迹',
          type: 'lines',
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
          data: data,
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
              return data.length ? `${data[0].startPoint}` : '';
            },
            position: 'top',
            color: '#b3e2f2',
            fontWeight: 'bold',
            fontSize: 18,
          },
          data: [
            {
              name: '起点',
              value: data.length ? data[0].coords[0] : [],
            },
          ],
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
              return `${data[0].endPoint}`;
            },
            position: 'top',
            color: '#b3e2f2',
            fontWeight: 'bold',
            fontSize: 18,
          },
          data: [
            {
              name: '终点',
              value: data.length ? data[data.length - 1].coords[0] : [],
            },
          ],
        },
      );
    }

    return new_series;
  };
  // 车辆实时位置点
  const setCarPoint = (data: any) => {
    let new_series = option.series;
    // 判断new_series中是否有车辆实时点对象
    let hasCarPoint = new_series.filter((it) => it.name === '车辆实时点').length > 0;
    // 有就替换数据 没有就Push
    if (hasCarPoint) {
      new_series = option.series.map((it) => {
        if (it.name === '车辆实时点') {
          return {
            ...it,
            data: data,
          };
        } else {
          return it;
        }
      });
    } else {
      new_series.push({
        name: '车辆实时点',
        type: 'scatter', //猪场
        coordinateSystem: 'geo',
        symbol: `image://${IMAGE_PATH}/screen/cheliang.png`, // 自定义散点样式
        symbolSize: [50, 50], // 散点大小
        hoverAnimation: true,
        zlevel: 1,
        itemStyle: {
          opacity: 1, // 设置透明度为1（不透明）
        },
        label: {
          show: false,
        },
        data: data,
      });
    }
    return new_series;
  };
  // 改变数据 改变地图
  const handleChange = (center: any, chart: any) => {
    const zoom = 9;
    const new_option = {
      ...option,
      geo: {
        ...option.geo,
        zoom: zoom, //视角缩放比例
        center: center,
      },
    };
    // setOption(new_option);
    option = new_option;
    chart.setOption({
      ...new_option,
    }); //绘图
  };

  const handleBack = () => {
    setIsAmapVisible(false);
    setAmapRouteSeries([]);
    setAmapCarSeries([]);
    setIsShowMask(true);
    setAMapParams({
      ...mapParams,
    });
    publish('backMap', true);
  };

  return (
    <div className={styles.screenContentCenter}>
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
        />
      ) : (
        ''
      )}

      <div className={styles.mapChartsContainer} ref={chartRef}></div>
      <div className={styles.contentTop}>
        <TopCard title="总运单" number={cardData.cnt || 0} icon="icon01_zyd.png" color="#EFB440" />
        <TopCard
          title="总里程(KM)"
          number={cardData.mileage || 0}
          icon="icon02_zlc.png"
          color="#11E2E2"
        />
        <TopCard
          title="总货量(吨)"
          number={cardData.weight || 0}
          icon="icon03_zhl.png"
          color="#FF7647"
        />
      </div>
      {/* 饲料厂选择 -5月9日暂时去掉*/}
      {/* <Row
        className={styles.factorySelect}
        onClick={() => {
          setAddressModalVisible(true);
        }}
      >
        <Col span={22}>蚌埠饲料一场</Col>
        <Col span={2}>
          <DownOutlined />
        </Col>
      </Row> */}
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
          <span>异常车辆</span>
        </div>
      </div>
      {/* 车辆数量图例 */}
      <div
        className={classNames({
          [styles.carLegendWarp]: true,
          [styles.carLegendWarp1]: isShowRight,
          [styles.carLegendWarp2]: !isShowRight,
          [styles.carLegendWarp3]: !isShowBottom,
        })}
      >
        <div className={styles.legendRow}>
          <div className={styles.legendItem1}></div>
          <span>车辆分布多</span>
        </div>
        <div className={styles.legendRow}>
          <div className={styles.legendItem2}></div>
          <span>车辆分布中等</span>
        </div>
        <div className={styles.legendRow}>
          <div className={styles.legendItem3}></div>
          <span>车辆分布少</span>
        </div>
      </div>
      <CarNodeData
        isShowBottom={isShowBottom}
        dateRange={dateRange}
        onCloseBottom={onCloseBottom}
        isOpenDatePanel={isOpenDatePanel}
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
