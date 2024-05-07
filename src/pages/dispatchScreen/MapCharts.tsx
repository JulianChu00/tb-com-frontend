/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-23 18:40:08
 * @LastEditTime: 2024-05-07 16:58:31
 */
import React, { useEffect, useRef, useState } from 'react';
import china from './China.json';
import * as echarts from 'echarts'; //全局引入 ，可按需引入
import { IMAGE_PATH } from '@/utils/common';
import { provinceTooltip, vehicleTooltip, trackTooltip } from './common';
import moment from 'moment';
import styles from './index.less';
import TopCard from './components/TopCard';
import CarNodeData from './CarNodeData';
import { useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
import { Col, Row, Select, message } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { getRegionData, getCenterTop } from '@/services/Screen';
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
  const { setAddressModalVisible, dateRange, isOpenDatePanel } = props;
  const [cardData, setCardData] = useState({
    cnt: 0, //总运单
    weight: 0, //总货重
    mileage: 0, //总里程
  });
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
            // value: it.onlineVehicle, //调试时车辆没数据 先用在线车辆数渲染地图
          };
        });
        const topNumber = Math.max(...dataList.map((item) => item.value));
        setCarNum(dataList, topNumber);
      } else {
        const dataList: any = [];
        setCarNum(dataList, topNumber);
      }
    });
    queryTopCard();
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
        type: 'scatter', //可以用来添加车辆、猪只坐标点
        coordinateSystem: 'geo',
        symbol: `image://${IMAGE_PATH}/screen/local.png`, // 自定义散点样式
        symbolSize: [50, 70], // 散点大小
        hoverAnimation: true,
        zlevel: 1,
        label: {
          normal: {
            formatter: '{b}',
            position: 'inside',
            show: true,
            color: '#fff',
          },
          emphasis: {
            show: true,
          },
        },
        itemStyle: {
          normal: {
            color: '#fff',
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
        const { name } = params;
        const { features } = china;
        const provice = features.find((item) => {
          return item.properties.name === name;
        });
        if (provice) {
          handleChange(provice.properties.cp, myChart);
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
          let series = setCarRoute([]);
          new_option.series = series;
          option = new_option;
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
        }
        if (result.type === 'route') {
          series = setCarRoute(result.data);
          // 找出数组中间那个对象
          const centerPoint = result.data[Math.floor(result.data.length / 2)];
          zoom = 10;
          center = centerPoint.coords[0];
        }
        if (result.type === 'carPoint') {
          series = setCarPoint(result.data);
        }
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
        // setOption(new_option);
        myChart?.setOption({
          ...new_option,
        }); //绘图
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
        formatter: function (params) {
          const { componentSubType } = params;

          let tipHtml = provinceTooltip(params);

          if (componentSubType === 'scatter') {
            // 经过标记点
            tipHtml = vehicleTooltip(params);
          } else if (componentSubType === 'lines') {
            if (params.seriesName === '车辆轨迹') {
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
        max: 10000,
        left: '3%',
        bottom: '5%',
        calculable: true,
        seriesIndex: [0],
        inRange: {
          // color: ['#24CFF4', '#2E98CA', '#F4E925'],
          color: ['#11E292', '#FF910A', '#FF4D4F'],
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
              areaColor: '#2D67C1',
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
          type: 'scatter', //猪场
          coordinateSystem: 'geo',
          symbol: `image://${IMAGE_PATH}/screen/zhuchang.png`, // 自定义散点样式
          symbolSize: [25, 25], // 散点大小
          hoverAnimation: true,
          zlevel: 1,
          label: {
            show: false,
          },
          data: [
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [120.0586, 32.915],
            },
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [121.0586, 32.115],
            },
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [118.3008, 25.9277],
            },
          ],
        },
        {
          type: 'scatter', //饲料厂
          coordinateSystem: 'geo',
          symbol: `image://${IMAGE_PATH}/screen/siliaochang.png`, // 自定义散点样式
          symbolSize: [25, 25], // 散点大小
          hoverAnimation: true,
          zlevel: 1,
          label: {
            show: false,
          },
          data: [
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [121.0586, 30.915],
            },
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [121.9586, 28.915],
            },
            {
              name: '蚌埠天邦饲料科技有限公司',
              value: [117.3008, 26.9277],
            },
          ],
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
              value: data[0].coords[0],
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
              value: data[data.length - 1].coords[0],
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
  return (
    <div className={styles.screenContentCenter}>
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
      {/* 饲料厂选择 */}
      <Row
        className={styles.factorySelect}
        onClick={() => {
          setAddressModalVisible(true);
        }}
      >
        <Col span={22}>蚌埠饲料一场</Col>
        <Col span={2}>
          <DownOutlined />
        </Col>
      </Row>
      {/* 图例 */}
      <div className={styles.mapLegendWarp}>
        <div className={styles.legendRow}>
          <img src={`${IMAGE_PATH}/screen/zhuchang.png`} />
          <span>猪场</span>
        </div>
        <div className={styles.legendRow}>
          <img src={`${IMAGE_PATH}/screen/siliaochang.png`} />
          <span>饲料厂</span>
        </div>
        <div className={styles.legendRow}>
          <img src={`${IMAGE_PATH}/screen/cheliang.png`} />
          <span>车辆</span>
        </div>
      </div>
      {/* 车辆数量图例 */}
      {/* <div className={styles.carLegendWarp}>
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
      </div> */}
      {/* 底部节点车辆数据 */}
      <CarNodeData dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
    </div>
  );
}
