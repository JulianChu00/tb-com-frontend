import React, { useEffect, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Spin, Select, Row, Col, Button } from 'antd';
import styles from './transportOrderStyle.less';
import { getTruckRoutePlanning, getTruckDistanceOnline } from '@/services/Common';
import { IMAGE_PATH } from '@/utils/common';
import { message } from 'antd';

import { useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
const { Option } = Select;
var map, marker, polylineLayer, markerArr, car;
let initMap: any = null;
interface MapData {
  plateNumber: string;
  startPoint: string;
  endPoint: string;
  name: string;
  trunkRoutePolicy: Array<Object>;
}
function toHoursAndMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}小时${minutes > 0 ? ` ${minutes}分钟` : ''}`;
}
function getSpeed(dis: number, time: number) {
  // km/h换算成m/s
  const speed = ((dis / time) * 360) / 1000;

  return speed;
}
const MapContainer = (props: any) => {
  const { mapVisible, setMapVisible, updateData, detailInfo } = props;
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const orderInfo = detailInfo?.orderInfo || {};
  const { orderType } = orderInfo;
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单
  const [filterParams, setFilterParams] = useState({}); //查询参数
  const [trunkRoutePolicyData, setTrunkRoutePolicy] = useState<Array<Object>>([]); //导航策略
  const [filedName, setFiledName] = useState(''); //需要更新的字段名称
  const [distance, setDistance] = useState(0); //查询距离
  const [selectPolicy, setSelectPolicy] = useState(isPigOrder ? '9' : '2');
  const [duration, setDuration] = useState(0); //时间
  const [routesSteps, setRoutesSteps] = useState([]); //路线

  const [loading, setLoading] = useState(false); //地图轨迹加载
  // 取出装货场、卸货场
  const unsubscribe = useUnsubscribe();

  useEffect(() => {
    unsubscribe(initMap);
    initMap = useSubscribe('initMap', function (msg: any, data: MapData) {
      // 查询全程导航里程
      if (!map) {
        map = new TMap.Map(document.getElementById('container'), {
          viewMode: '2D',
        });
      }
      const { name, trunkRoutePolicy, ...rest } = data;
      setFilterParams(rest);
      setTrunkRoutePolicy(trunkRoutePolicy);
      setFiledName(name);
      queryDriving(rest, isPigOrder ? '9' : '2', 'init');
    });
  }, [mapVisible]);
  // 选择导航策略
  const handleChange = (e: string) => {
    setSelectPolicy(e);
    queryDriving(filterParams, e);
  };
  // 关闭弹窗 卸载地图
  const handleCancel = () => {
    setMapVisible(false);
    map && map.destroy();
    marker && clearOverlays();
    car && clearOverlays();
    // map = null;
    // marker = null;
    // polylineLayer = null;
    // markerArr = null;
    setRoutesSteps([]);
    setDuration(0);
    setDistance(0);
  };
  //清除覆盖层
  const clearOverlays = () => {
    if (marker) {
      marker.remove('marker-layer');

      marker.setMap(null);
      marker = null;
    }
    if (car) {
      car.remove('car-layer');

      car.setMap(null);
      car = null;
    }
    if (polylineLayer) {
      polylineLayer.setMap(null);
      polylineLayer.remove('polyline-layer');

      polylineLayer = null;
    }
    map = null;
  };

  const queryDriving = (data: any, policy: string, type?: string) => {
    setSelectPolicy(policy);
    setLoading(true);
    let callback = getTruckRoutePlanning;
    if (!type) {
      callback = getTruckDistanceOnline;
    }
    callback({
      ...data,
      trunkRoutePolicy: policy,
    }).then((res: any) => {
      if (res.code === 200) {
        setMapData(res.data);
        setDistance(res.data.distance);
        setDuration(res.data.duration);
        setRoutesSteps(JSON.parse(res.data.steps));
        setSelectPolicy(res.data.trunkRoutePolicy);
      } else {
        setLoading(false);
        message.error(res.msg);
      }
    });
  };
  // 同步mileageAndFeeInfo
  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };
  // 点击自动填入里程
  const setMillage = (distance: number, name: string) => {
    const neData = Number((distance / 1000).toFixed(2));
    inputOnChange(neData, journeyInfo, name);
    handleCancel();
  };
  const setMapData = (ret: any) => {
    var coords = JSON.parse(ret.polyline),
      steps = JSON.parse(ret.steps),
      pl = [];

    // steps.forEach((step, index) => {
    //   document.getElementById('panel').innerHTML += `<p>${index + 1}. ${step.instruction}</p>`;
    //   // 展示路线引导
    // });

    //坐标解压（返回的点串坐标，通过前向差分进行压缩）
    var kr = 1000000;
    for (var i = 2; i < coords.length; i++) {
      coords[i] = Number(coords[i - 2]) + Number(coords[i]) / kr;
    }
    //将解压后的坐标放入点串数组pl中
    for (var i = 0; i < coords.length; i += 2) {
      pl.push(new TMap.LatLng(coords[i], coords[i + 1]));
    }

    display_polyline(pl); //显示路线
    const startPoint = JSON.parse(ret.startPointLocation);
    const endPoint = JSON.parse(ret.endPointLocation);
    setMarker(startPoint, endPoint, pl);
    moveCar(startPoint, pl, ret.distance);

    // setMarkerText(startPoint, endPoint);
    setMapCenter(startPoint, endPoint);
    // map && map.fitBounds();
    setLoading(false);
  };

  // 标记起点 终点
  const setMarker = (from: any, to: any, path: any) => {
    if (marker) return;
    marker = new TMap.MultiMarker({
      id: 'marker-layer',
      map: map,
      styles: {
        start: new TMap.MarkerStyle({
          width: 25,
          height: 35,
          anchor: { x: 16, y: 32 },
          src: `${IMAGE_PATH}/start.png`,
        }),
        end: new TMap.MarkerStyle({
          width: 25,
          height: 35,
          anchor: { x: 16, y: 32 },
          src: `${IMAGE_PATH}/end.png`,
        }),
      },
      geometries: [
        {
          id: 'start',
          styleId: 'start',
          position: new TMap.LatLng(from.lat, from.lng),
        },
        {
          id: 'end',
          styleId: 'end',
          position: new TMap.LatLng(to.lat, to.lng),
        },
      ],
    });
  };
  const moveCar = (from: any, path: any, dis: number) => {
    console.log(getSpeed(dis, 20), ' getSpeed(dis, 20)');
    //创建mareker（小车）
    if (car) return;
    car = new TMap.MultiMarker({
      id: 'car-layer',
      map: map,
      styles: {
        //样式设置
        'car-down': new TMap.MarkerStyle({
          anchor: {
            //图片中心的像素位置（小车会保持车头朝前，会以中心位置进行转向）
            x: 16,
            y: 32,
          },
          faceTo: 'map', //取’map’让小车贴于地面，faceTo取值说明请见下文图示
          // rotate: 180, //初始小车朝向（正北0度，顺时针一周为360度，180为正南）
          src: `${IMAGE_PATH}/car.png`, //小车图片（图中小车车头向上，即正北0度）
        }),
      },
      geometries: [
        {
          //小车marker的位置信息
          id: 'car', //因MultiMarker支持包含多个点标记，因此要给小车一个id
          styleId: 'car-down', //绑定样式
          position: new TMap.LatLng(from.lat, from.lng), //初始坐标位置
        },
      ],
    });

    // //调用moveAlong，实现小车移动
    car.moveAlong(
      {
        car: {
          //设置让"car"沿"path"移动，速度70公里/小时
          path,
          speed: getSpeed(dis, 20),
        },
      },
      {
        autoRotation: true, //车头始终向前（沿路线自动旋转）
      },
    );
  };
  // 画轨迹
  const display_polyline = (pl) => {
    if (polylineLayer) return;
    //创建 MultiPolyline显示折线
    polylineLayer = new TMap.MultiPolyline({
      id: 'polyline-layer', //图层唯一标识
      map: map, //绘制到目标地图
      //折线样式定义
      styles: {
        style_blue: new TMap.PolylineStyle({
          color: '#3777FF', //线填充色
          width: 8, //折线宽度
          borderWidth: 5, //边线宽度
          borderColor: '#FFF', //边线颜色
          lineCap: 'round', //线端头方式
        }),
      },
      //折线数据定义
      geometries: [
        {
          id: 'pl_1', //折线唯一标识，删除时使用
          styleId: 'style_blue', //绑定样式名
          paths: pl,
        },
      ],
    });
  };
  // 自适应视图
  const setMapCenter = (from: any, to: any) => {
    markerArr = [
      {
        id: 'start',
        styleId: 'start',
        position: new TMap.LatLng(from.lat, from.lng),
        properties: {
          title: 'marker1',
        },
      },
      {
        id: 'end',
        styleId: 'end',
        position: new TMap.LatLng(to.lat, to.lng),
        properties: {
          title: 'marker2',
        },
      },
    ];
    let bounds = new TMap.LatLngBounds();
    markerArr.forEach((item) => {
      if (bounds.isEmpty() || !bounds.contains(item.position)) {
        bounds.extend(item.position);
      }
    });
    //   设置地图可是范围
    map.fitBounds(bounds, {
      padding: 100, //自适应边距
    });
  };
  return (
    <div className={styles['map-modal-mask']} style={{ zIndex: mapVisible ? '100' : '-1' }}>
      <div className={styles['map-modal-warp']} id="area">
        <Row className={styles['map-modal-icon']}>
          <Col span={3} className={styles['modal-title']}>
            货车导航路线
          </Col>
          <Col
            span={14}
            className={styles.address}
            title={`起点：${filterParams?.startPoint}——终点：${filterParams?.endPoint}`}
          >
            起点：{filterParams?.startPoint}——终点：{filterParams?.endPoint}
          </Col>
          <Col span={6}>
            导航路线：
            <Select
              style={{ width: '70%' }}
              onChange={handleChange}
              value={selectPolicy}
              getPopupContainer={() => document.getElementById('area')}
            >
              {trunkRoutePolicyData.map((item: any) => {
                return (
                  <Option value={item.dictValue} key={item.dictValue}>
                    {item.dictLabel}
                  </Option>
                );
              })}
            </Select>
          </Col>
          <Col span={1}>
            <CloseOutlined onClick={handleCancel} />
          </Col>
        </Row>

        {loading ? (
          <div className={styles['map-spin']}>
            <Spin tip="加载中..." />
          </div>
        ) : (
          ''
        )}
        <div className={styles['map-modal-container']}>
          <div id="container" className={styles['map-modal-content']}></div>
          <div className={styles['map-panel']} id="panel">
            <p className={styles.routesMsg}>
              {toHoursAndMinutes(Number(duration))}({Number((distance / 1000).toFixed(2))}公里)
            </p>
            {routesSteps.map((item: any, index: number) => {
              return (
                <p className={styles.stepItem} key={index}>
                  {index + 1}、{item.instruction}
                </p>
              );
            })}
          </div>
        </div>
        <div className={styles['map-slider']}>
          <div className={styles['slider-content']}></div>
        </div>
        <div className={styles['map-bottom-btn']}>
          <Button
            type="primary"
            onClick={() => {
              setMillage(distance, filedName);
            }}
          >
            自动填入里程
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MapContainer;
