import React, { useEffect, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { CloseOutlined } from '@ant-design/icons';
import styles from './transportOrderStyle.less';

const MapContainer = (props: any) => {
  const { detailInfo, mapVisible, setMapVisible, updateData } = props;
  const orderInfo = detailInfo?.orderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};

  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};

  // 取出装货场、卸货场
  const { loadingFarm, unloadingFarm } = orderInfo;

  const [pointArr, setPointArr] = useState([]);

  const handleCancel = () => {
    setMapVisible(false);
  };

  useEffect(() => {
    initMap();
  }, []);

  //   初始化地图
  const initMap = () => {
    AMapLoader.load({
      key: '1d51eb6d7c511239f292add8631524d1',
      version: '2.0',
      plugins: [
        'AMap.ToolBar',
        'AMap.Geolocation',
        'AMap.Geocoder',
        'AMap.DistrictSearch',
        'AMap.TruckDriving',
      ],
      AMapUI: {
        version: '1.1',
        plugins: [],
      },
      Loca: {
        version: '2.0',
      },
    })
      .then((AMap) => {
        const map = new AMap.Map('container', {
          resizeEnable: true,
          zoom: 13,
        });
        const geolocation = new AMap.Geolocation({
          // 是否使用高精度定位，默认：true
          enableHighAccuracy: true,
          // 设置定位超时时间，默认：无穷大
          timeout: 10000,
          // 定位按钮的停靠位置的偏移量
          offset: [10, 20],
          //  定位成功后调整地图视野范围使定位位置及精度范围视野内可见，默认：false
          zoomToAccuracy: true,
          //  定位按钮的排放位置,  RB表示右下
          position: 'RB',
        });
        geolocation.getCityInfo((status, result) => {
          if (status === 'complete') {
            // 查询成功，result即为当前所在城市信息
            map.setCenter(result.position);
          }
        });

        const geocoder = new AMap.Geocoder({
          // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
          city: loadingFarm,
        });

        geocoder.getLocation(loadingFarm, (status, result) => {
          let startPoint = [];
          let endPoint = [];

          if (status === 'complete' && result.info === 'OK') {
            startPoint = [result.geocodes[0].location.lng, result.geocodes[0].location.lat];
            geocoder.getLocation(unloadingFarm, (status, result) => {
              if (status === 'complete' && result.info === 'OK') {
                endPoint = [result.geocodes[0].location.lng, result.geocodes[0].location.lat];
                setPointArr([startPoint.toString(), endPoint.toString()]);
                let path = [{ lnglat: startPoint }, { lnglat: endPoint }];
                getText(AMap, map, startPoint, endPoint);
                const truckdriving = new AMap.TruckDriving({
                  size: 2,
                  map: map,
                  panel: 'panel',
                });
                truckdriving.search(path, function (status, result) {
                  if (status === 'complete') {
                    const { routes } = result;
                    // 换算成公里
                    const distance = routes[0].distance / 1000;
                    inputOnChange(
                      Number(distance.toFixed(2)),
                      journeyInfo,
                      'journeyInfo.loadedVehicleNavigationMileage',
                    );
                  }
                });
                map.setFitView();
              }
            });
          }
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };
  const getText = (AMap: any, map: any, startPoint: any, endPoint: any) => {
    var text1 = new AMap.Text({
      text: loadingFarm,
      anchor: 'center', // 设置文本标记锚点
      draggable: false,
      angle: 10,
      style: {
        'border-radius': '.25rem',
        'background-color': 'white',
        'border-width': 0,
        'box-shadow': '0 2px 6px 0 rgba(114, 124, 245, .5)',
        'text-align': 'center',
        'font-size': '14px',
        color: 'blue',
      },
      position: startPoint,
    });
    var text2 = new AMap.Text({
      text: unloadingFarm,
      anchor: 'center', // 设置文本标记锚点
      draggable: false,
      angle: 10,
      style: {
        'border-radius': '.25rem',
        'background-color': 'white',
        'border-width': 0,
        'box-shadow': '0 2px 6px 0 rgba(114, 124, 245, .5)',
        'text-align': 'center',
        'font-size': '14px',
        color: 'blue',
      },
      position: endPoint,
    });
    text1.setMap(map);
    text2.setMap(map);
  };

  return (
    <div className={styles['map-modal-mask']} style={{ display: mapVisible ? 'block' : 'none' }}>
      <div className={styles['map-modal-warp']}>
        <div className={styles['map-modal-icon']}>
          <span className={styles['modal-title']}>货车导航路线</span>
          <CloseOutlined onClick={handleCancel} />
        </div>
        <div className={styles['map-modal-container']}>
          <div id="container" className={styles['map-modal-content']}></div>
          <div className={styles['map-panel']} id="panel"></div>
        </div>
      </div>
    </div>
  );
};

export default MapContainer;
