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
    console.log(loadingFarm, 'loadingFarm');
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
          zoom: 16,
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
                // inputOnChange(Number(dis.toFixed(2)), journeyInfo, 'journeyInfo.zcdhlc');
                // let path = [{ lnglat: startPoint }, { lnglat: endPoint }];
                let path = [];
                const truckdriving = new AMap.TruckDriving({
                  size: 2,
                  map: map,
                  panel: 'container',
                });
                path.push({ lnglat: [116.321354, 39.896436] }); //途径
                path.push({ lnglat: [116.407012, 39.992093] }); //终点
                truckdriving.search(path, function (status, result) {
                  console.log(status, 'status');
                  console.log(result, 'result');
                });
                // ******
              }
            });
          }
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };
  const url = `https://www.amap.com/dir?`;

  const a = `from[name]=${loadingFarm}&form[lnglat]=${pointArr[0]}&to[name]=${unloadingFarm}&to[lnglat]=${pointArr[1]}&type=car&policy=1`;

  return (
    <div className={styles['map-modal-mask']} style={{ display: mapVisible ? 'block' : 'none' }}>
      <div className={styles['map-modal-warp']}>
        <div className={styles['map-modal-icon']}>
          <CloseOutlined onClick={handleCancel} />
        </div>
        <div
          id="container"
          className={styles['map-modal-content']}
          style={{ display: 'none' }}
        ></div>
      </div>
    </div>
  );
};

export default MapContainer;
