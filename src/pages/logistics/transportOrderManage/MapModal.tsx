import React, { useEffect } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { CloseOutlined } from '@ant-design/icons';
import styles from './transportOrderStyle.less';
import axios from 'axios';
var map, drivingRoute;
var zoom = 12;
var startIcon = 'http://lbs.tianditu.gov.cn/images/bus/start.png'; //起点图标
var endIcon = 'http://lbs.tianditu.gov.cn/images/bus/end.png'; //终点图标
var infoWin = null;
const MapContainer = (props: any) => {
  const { detailInfo, mapVisible, setMapVisible, updateData } = props;
  const orderInfo = detailInfo?.orderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};

  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};

  // 取出装货场、卸货场
  const { loadingFarm, unloadingFarm } = orderInfo;

  const handleCancel = () => {
    setMapVisible(false);
  };

  useEffect(() => {
    initMap();
  }, []);

  function initMap() {
    map = new window.T.Map('mapDiv');
    map.centerAndZoom(new window.T.LngLat(116.40769, 39.89945), zoom);
    var config = {
      policy: 0, //驾车策略
      onSearchComplete: searchResult, //检索完成后的回调函数
    };
    drivingRoute = new window.T.DrivingRoute(map, config);
    searchDrivingRoute();
  }

  function searchDrivingRoute() {
    map.clearOverLays();
    var startLngLat = new window.T.LngLat(116.26762, 39.8001);
    var endLngLat = new window.T.LngLat(116.60889, 40.02656);
    //驾车路线搜索
    drivingRoute.search(startLngLat, endLngLat);
  }

  function createRoute(lnglats) {
    //创建线对象
    var line = new window.T.Polyline(lnglats, { color: '#2C64A7', weight: 5, opacity: 0.9 });
    //向地图上添加线
    map.addOverLay(line);
  }

  //添加起始点
  function createStartMarker(result) {
    var startMarker = new window.T.Marker(result.getStart(), {
      icon: new window.T.Icon({
        iconUrl: startIcon,
        iconSize: new window.T.Point(44, 34),
        iconAnchor: new window.T.Point(12, 31),
      }),
    });
    map.addOverLay(startMarker);
    var endMarker = new window.T.Marker(result.getEnd(), {
      icon: new window.T.Icon({
        iconUrl: endIcon,
        iconSize: new window.T.Point(44, 34),
        iconAnchor: new window.T.Point(12, 31),
      }),
    });
    map.addOverLay(endMarker);
  }

  //定位关键点
  function showPosition(lng, lat, des) {
    if (infoWin) {
      map.removeOverLay(infoWin);
      infoWin = null;
    }
    var lnglat = new window.T.LngLat(lng, lat);
    infoWin = new window.T.InfoWindow(des, new window.T.Point([0, 0]));
    infoWin.setLngLat(lnglat);
    map.addOverLay(infoWin);
  }

  function searchResult(result) {
    //添加起始点
    createStartMarker(result);
    var resultList = document.createElement('div');
    //获取方案个数
    var routes = result.getNumPlans();
    //获得单条驾车方案结果对象
    var plan = result.getPlan(0);
    //显示方案内容
    var describeStr =
      '<strong>总时间：' +
      plan.getDuration() +
      '秒，总距离：' +
      Math.round(plan.getDistance()) +
      '公里</strong>';

    //显示驾车线路
    createRoute(plan.getPath());
    //显示最佳级别
    map.setViewport(plan.getPath());
    //显示公交搜索结果
    console.log(resultList, 'resultList');
  }
  const queryDis = () => {
    console.log(111);
    const params = {
      postStr: {
        orig: '116.26762, 39.8001',
        dest: '116.60889, 40.02656',
        style: '0',
      },
      type: 'search',
      tk: 'c4525c4762e3ba8de902481d65ad1c75',
    };

    axios({
      method: 'get',
      url: 'http://api.tianditu.gov.cn/drive',
      timeout: 600 * 1000,
      params: {
        ...params,
      },
      headers: {
        Cookie: 'HWWAFSESID=370b21309439198b1b4;HWWAFSESTIME=1637495924284',
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/105.0.0.0 Safari/537.36',
      },
    })
      .then((response) => {
        console.log(response.data.text(), 'response');
        console.log(response, 'response');
        if (response.data) {
        } else {
        }
      })
      .catch((err) => {});
  };

  //   初始化地图
  // const initMap = () => {
  //   AMapLoader.load({
  //     key: '1d51eb6d7c511239f292add8631524d1',
  //     version: '2.0',
  //     plugins: [
  //       'AMap.ToolBar',
  //       'AMap.Geolocation',
  //       'AMap.Geocoder',
  //       'AMap.DistrictSearch',
  //       'AMap.TruckDriving',
  //     ],
  //     AMapUI: {
  //       version: '1.1',
  //       plugins: [],
  //     },
  //     Loca: {
  //       version: '2.0',
  //     },
  //   })
  //     .then((AMap) => {
  //       const map = new AMap.Map('container', {
  //         resizeEnable: true,
  //         zoom: 16,
  //       });
  //       const geolocation = new AMap.Geolocation({
  //         // 是否使用高精度定位，默认：true
  //         enableHighAccuracy: true,
  //         // 设置定位超时时间，默认：无穷大
  //         timeout: 10000,
  //         // 定位按钮的停靠位置的偏移量
  //         offset: [10, 20],
  //         //  定位成功后调整地图视野范围使定位位置及精度范围视野内可见，默认：false
  //         zoomToAccuracy: true,
  //         //  定位按钮的排放位置,  RB表示右下
  //         position: 'RB',
  //       });
  //       geolocation.getCityInfo((status, result) => {
  //         if (status === 'complete') {
  //           // 查询成功，result即为当前所在城市信息
  //           map.setCenter(result.position);
  //         }
  //       });

  //       const geocoder = new AMap.Geocoder({
  //         // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
  //         city: loadingFarm,
  //       });

  //       geocoder.getLocation(loadingFarm, (status, result) => {
  //         let startPoint = [];
  //         let endPoint = [];

  //         if (status === 'complete' && result.info === 'OK') {
  //           startPoint = [result.geocodes[0].location.lng, result.geocodes[0].location.lat];
  //           geocoder.getLocation(unloadingFarm, (status, result) => {
  //             if (status === 'complete' && result.info === 'OK') {
  //               endPoint = [result.geocodes[0].location.lng, result.geocodes[0].location.lat];
  //               // inputOnChange(Number(dis.toFixed(2)), journeyInfo, 'journeyInfo.zcdhlc');
  //               let path = [{ lnglat: startPoint }, { lnglat: endPoint }];

  //               const truckDriving = new AMap.TruckDriving({ policy: 2, size: 3 });

  //               truckDriving.search(path, (status, result) => {
  //                 console.log(status, result, '2222');
  //               });

  //               // ******
  //             }
  //           });
  //         }
  //       });
  //     })
  //     .catch((e) => {
  //       console.log(e);
  //     });
  // };

  return (
    <div className={styles['map-modal-mask']} style={{ display: mapVisible ? 'block' : 'none' }}>
      <div className={styles['map-modal-warp']}>
        <div className={styles['map-modal-icon']}>
          <CloseOutlined onClick={handleCancel} />
        </div>
        <div onClick={searchDrivingRoute}>搜索</div>
        <div id="mapDiv" className={styles['map-modal-content']}></div>
      </div>
    </div>
  );
};

export default MapContainer;
