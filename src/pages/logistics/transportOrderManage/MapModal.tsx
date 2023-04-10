import React, { useEffect, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Spin, Select, Row, Col, Button } from 'antd';
import styles from './transportOrderStyle.less';
import { getTruckRoutePlanning, getTruckDistanceOnline } from '@/services/Common';
import { IMAGE_PATH } from '@/utils/common';
import { message } from 'antd';
import { useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
const { Option } = Select;
var map;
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

  const initMap = useSubscribe('initMap', function (msg: any, data: MapData) {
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

  // 切记切记，这步很重要， 要清除更新组件重复订阅的副作用
  useEffect(
    () => () => {
      unsubscribe(initMap);
    },
    [initMap],
  );

  // 选择导航策略
  const handleChange = (e: string) => {
    setSelectPolicy(e);
    queryDriving(filterParams, e);
  };
  // 关闭弹窗 卸载地图
  const handleCancel = () => {
    setMapVisible(false);
    map && map.destroy();
    map = null;
  };

  const queryDriving = (data: any, policy: string, type?: string) => {
    setLoading(true);
    let callback = getTruckRoutePlanning;
    if (!type) {
      callback = getTruckDistanceOnline;
    }
    console.log(policy, 'policy');
    callback({
      ...data,
      trunkRoutePolicy: policy,
    }).then((res: any) => {
      if (res.code === 200) {
        setMapData(res.data);
        setDistance(res.data.distance);
        setDuration(res.data.duration);
        setRoutesSteps(JSON.parse(res.data.steps));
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
    setMarker(startPoint, endPoint);
    // setMarkerText(startPoint, endPoint);
    setMapCenter(startPoint, endPoint);
    // map && map.fitBounds();
    setLoading(false);
  };
  // 标记起点、终点名称
  const setMarkerText = (from: any, to: any) => {
    // 初始化label
    var label = new TMap.MultiLabel({
      id: 'label-layer',
      map: map,
      styles: {
        label: new TMap.LabelStyle({
          color: '#3777FF', // 颜色属性
          size: 20, // 文字大小属性
          offset: { x: 0, y: 0 }, // 文字偏移属性单位为像素
          angle: 0, // 文字旋转属性
          alignment: 'center', // 文字水平对齐属性
          verticalAlignment: 'middle', // 文字垂直对齐属性
        }),
      },
      geometries: [
        {
          id: 'from', // 点图形数据的标志信息
          styleId: 'label', // 样式id
          position: new TMap.LatLng(from.lat, from.lng), // 标注点位置
          content: '起点', // 标注文本
          properties: {
            // 标注点的属性数据
            title: 'label',
          },
        },
        {
          id: 'to', // 点图形数据的标志信息
          styleId: 'label', // 样式id
          position: new TMap.LatLng(to.lat, to.lng), // 标注点位置
          content: '终点', // 标注文本
          properties: {
            // 标注点的属性数据
            title: 'label',
          },
        },
      ],
    });
  };
  // 标记起点 终点
  const setMarker = (from: any, to: any) => {
    var marker = new TMap.MultiMarker({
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
  // 画轨迹
  const display_polyline = (pl) => {
    //创建 MultiPolyline显示折线
    var polylineLayer = new TMap.MultiPolyline({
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
    const markerArr = [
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
