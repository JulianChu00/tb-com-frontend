/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 16:53:43
 * @LastEditTime: 2023-06-13 14:51:23
 */

import React, { useEffect, useState } from 'react';
import { Button, message } from 'antd';
import styles from './mapdetail.less';
import LeftPanle from './LeftPanle';
import FooterPanel from './FooterPanel';
import { mapData } from './data';
import { history } from 'umi';
import { IMAGE_PATH } from '@/utils/common';
import { useCallbackState, toHoursAndMinutes } from '@/utils/utils';
import { queryRouterPath } from '@/services/Common';
import { getGpsParams, setGpsParams } from '@/utils/session';
import moment from 'moment';
import { Loading } from '@/components/Loading';

var map, marker, polylineLayer, markerArr, car, parkPoint, parkText;
let markersArray = [];
let infoWindowArr = [];
function getSpeed(dis: number, time: number) {
  // km/h换算成m/s
  const speed = ((dis / time) * 3600) / 1000;
  return speed;
}
export default function GPSDetail(props: any) {
  const [playTime, setPlayTime] = useState(20); //播放速度 默认20s播放完毕
  const [playState, setPlayState] = useState(''); //播放状态
  const [mapDetail, setMapDetail] = useState(); //地图数据
  const [loading, setLoading] = useState(false);

  const [queryParams, setQueryParams] = useCallbackState({
    carNo: '',
    carColor: '',
    travelTime: [], //行程时间
    parkMins: '5',
    startPoint: '',
    endPoint: '',
  }); //查询参数
  const initMap = () => {
    console.log(map, 'map');
    if (!map) {
      map = new TMap.Map(document.getElementById('container'), {
        viewMode: '2D',
      });
    }
    const gpsParams = getGpsParams();
    const { travelTime } = gpsParams;
    setQueryParams(
      {
        ...queryParams,
        ...gpsParams,
        travelTime: [
          travelTime[0] ? moment(travelTime[0]) : '',
          travelTime[1] ? moment(travelTime[1]) : '',
        ],
      },
      (data: any) => {
        queryMapDta(data);
      },
    );
  };

  const queryMapDta = (params: any) => {
    // console.log(mapData, 'mapData');
    // const data = mapData?.rows[0] || null;
    // setMapData(data);
    // setMapDetail(data);
    // return;
    const { travelTime, type, ...restParams } = params;
    if (!travelTime[0]) {
      message.warning('时间不能为空');
      return;
    }
    setLoading(true);
    clearOverlays();
    queryRouterPath({
      ...restParams,
      startTime:
        travelTime && travelTime[0] ? moment(travelTime[0]).format('YYYY-MM-DD HH:mm:ss') : '',
      endTime:
        travelTime && travelTime[1] ? moment(travelTime[1]).format('YYYY-MM-DD HH:mm:ss') : '',
    }).then((res) => {
      if (res.code === 200) {
        const data = res?.rows[0] || null;
        setMapData(data);
        setMapDetail(data);
      } else {
        message.error(res.msg || '查询失败');
      }
    });
    // if (mapData.code == 200) {
    //   console.log(mapData, 'mapData');
    //   setMapData(mapData);
    //   setMapDetail(mapData.data);
    // }
  };
  useEffect(() => {
    initMap();
    return () => {
      clearOverlays();
      map = null;
    };
  }, []);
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
    if (parkPoint) {
      parkPoint.remove('park-layer');
      parkPoint.setMap(null);
      parkPoint = null;
    }
    if (parkText) {
      parkText.remove('text-layer');
      parkText.setMap(null);
      parkText = null;
    }
  };
  // 设置地图相关
  const setMapData = (data: any) => {
    const { trackList } = data;
    const new_trackArray = trackList
      .map((it) => {
        return {
          ...it,
          point: new TMap.LatLng(it.lat, it.lon),
        };
      })
      .map((it) => it.point);

    var path = new_trackArray;
    const startPoint = new_trackArray[0];
    const endPoint = new_trackArray[new_trackArray.length - 1];
    setMarker(startPoint, endPoint);
    // setMapCenter(startPoint, endPoint);
    display_polyline(path);
    setMapCenter(path);
  };
  const moveCar = (type: string) => {
    const { trackList, mileage } = mapDetail;
    const new_trackArray = trackList
      .map((it) => {
        return {
          ...it,
          point: new TMap.LatLng(it.lat, it.lon),
        };
      })
      .map((it) => it.point);

    var path = new_trackArray;
    const dis = Number(mileage) * 1000; //公里换算成米
    const startPoint = new_trackArray[0];
    //创建mareker（小车）
    if (car) {
      handleCarPlay(car, type, path, dis);
      return;
    }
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
          width: 32,
          height: 32,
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
          position: startPoint, //初始坐标位置
        },
      ],
    });
    handleCarPlay(car, type, path, dis);
  };
  const handleCarPlay = (car: any, type: string, path: any, dis: number) => {
    if (type === 'start') {
      // //调用moveAlong，实现小车移动
      car.moveAlong(
        {
          car: {
            //设置让"car"沿"path"移动，速度70公里/小时
            path,
            speed: getSpeed(dis, playTime),
          },
        },
        {
          autoRotation: true, //车头始终向前（沿路线自动旋转）
        },
      );
    } else if (type === 'stop') {
      car.pauseMove();
    } else if (type === 'continue') {
      car.resumeMove();
    }
  };
  // 标记起点 终点
  const setMarker = (from: any, to: any) => {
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
          position: from,
        },
        {
          id: 'end',
          styleId: 'end',
          position: to,
        },
      ],
    });
  };
  // 添加停车点
  const setParkPoint = () => {
    const { parkList } = mapDetail;
    const new_parkArray = parkList
      .map((it) => {
        return {
          ...it,
          point: new TMap.LatLng(Number(it.parkLat), Number(it.parkLon)),
        };
      })
      .map((it) => it.point);
    for (let key = 0; key < parkList.length; key++) {
      const it = parkList[key];
      var marker_ = 'marker_' + key;
      //初始marker
      parkPoint = new TMap.MultiMarker({
        id: 'marker-layer_' + key,
        map: map,
        styles: {
          park: new TMap.MarkerStyle({
            width: 28,
            height: 32,
            anchor: { x: 16, y: 32 },
            src: `${IMAGE_PATH}/park.png`,
          }),
        },
        geometries: [
          {
            id: 'demo_' + key,
            styleId: 'park',
            position: new TMap.LatLng(Number(it.parkLat), Number(it.parkLon)),
          },
        ],
      });
      //初始化infoWindow
      var infoWindow = 'infoWindow_' + key;
      infoWindow = new TMap.InfoWindow({
        map: map,
        // position: new TMap.LatLng(39.984104, 116.307503),
        position: new TMap.LatLng(Number(it.parkLat), Number(it.parkLon)),
        offset: { x: 0, y: -32 }, //设置信息窗相对position偏移像素，为了使其显示在Marker的上方
      });
      infoWindow.close(key); //初始关闭信息窗关闭
      //监听标注点击事件
      parkPoint.on('mouseover', function (evt) {
        //设置infoWindow
        infoWindow.open(key); //打开信息窗
        infoWindow.setPosition(evt.geometry.position); //设置信息窗位置
        infoWindow.setContent('<div class="mapwin">' + it.parkAdr + '</div>'); //设置信息窗内容
      });
      parkPoint.on('mouseout', function (evt) {
        //设置infoWindow
        infoWindow.close(key); //打开信息窗
      });
      markersArray.push(parkPoint);
      infoWindowArr.push(infoWindow);
    }

    setParkText(parkList);
  };
  // 设置停车点文本标记
  const setParkText = (parkArr: any) => {
    //初始化label
    const geometries = parkArr.map((it, index) => {
      return {
        id: index,
        styleId: 'text',
        position: new TMap.LatLng(Number(it.parkLat), Number(it.parkLon)),
        content: toHoursAndMinutes(it.parkMins), //标注文本
      };
    });
    if (parkText) return;
    parkText = new TMap.MultiLabel({
      id: 'text-layer',
      map: map, //设置折线图层显示到哪个地图实例中
      //文字标记样式
      styles: {
        text: new TMap.LabelStyle({
          color: '#000', //颜色属性
          size: 14, //文字大小属性
          width: 50,
          offset: { x: 0, y: -40 }, //文字偏移属性单位为像素
          angle: 0, //文字旋转属性
          alignment: 'center', //文字水平对齐属性
          verticalAlignment: 'middle', //文字垂直对齐属性
          backgroundColor: '#000',
          height: '15px',
          maxWidth: '120px',
        }),
      },
      //文字标记数据
      geometries: geometries,
    });
  };
  const display_polyline = (pl) => {
    if (polylineLayer) return;
    // //创建 MultiPolyline显示折线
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
  const setMapCenter = (path: any) => {
    markerArr = path.map((it, index) => {
      return {
        id: index,
        styleId: 'start',
        position: it,
        properties: {
          title: `marker${index}`,
        },
      };
    });
    // markerArr = [
    //   {
    //     id: 'start',
    //     styleId: 'start',
    //     position: from,
    //     properties: {
    //       title: 'marker1',
    //     },
    //   },
    //   {
    //     id: 'end',
    //     styleId: 'end',
    //     position: to,
    //     properties: {
    //       title: 'marker2',
    //     },
    //   },
    // ];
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
    setLoading(false);
  };
  // 移除停车点
  const removePark = () => {
    if (markersArray) {
      for (let i in markersArray) {
        markersArray[i].setMap(null);
      }
    }
    if (infoWindowArr) {
      for (let i in infoWindowArr) {
        infoWindowArr[i].setMap(null);
      }
    }

    if (parkPoint) {
      const { parkList } = mapDetail;
      for (let key = 0; key < parkList.length; key++) {
        parkPoint.remove('marker-layer_' + key);
      }
      parkPoint.setMap(null);
      parkPoint = null;
    }
    if (parkText) {
      parkText.remove('text-layer');
      parkText.setMap(null);
      parkText = null;
    }
  };
  const handlePlay = (val: string) => {
    setPlayState(val);
    moveCar(val);
  };
  const footerProps = {
    setPlayTime,
    handlePlay,
    setParkPoint,
    removePark,
    playState,
    playTime,
    mapDetail,
    queryParams,
  };
  const leftProps = {
    queryParams,
    setQueryParams,
    queryMapDta,
  };
  return (
    <div>
      <div className={styles.map_title}>
        <span>查看GPS运输行程</span>
        <Button
          size="small"
          onClick={() => {
            history.go(-1);
            setGpsParams({});
          }}
        >
          返回
        </Button>
      </div>
      <div className={styles.map_container}>
        <div id="container" className={styles.map_content}></div>
        <LeftPanle {...leftProps} />
        <FooterPanel {...footerProps} />
      </div>
      <Loading show={loading} tip="加载中" />
    </div>
  );
}
