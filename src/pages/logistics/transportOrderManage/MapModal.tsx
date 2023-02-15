import React, { useEffect, useState } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import { Modal } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import styles from './transportOrderStyle.less';
const MapContainer = (props: any) => {
  const [newMap, setMap] = useState(null);
  const [newAMap, setNewAMap] = useState(null);
  const { orderInfo, mapVisible, setMapVisible } = props;

  // 取出装货场、卸货场
  const { loadingFarm, unloadingFarm } = orderInfo;

  const handleCancel = () => {
    setMapVisible(false);
  };

  useEffect(() => {
    initMap();
  }, [AMapLoader, loadingFarm]);

  //   初始化地图
  const initMap = () => {
    AMapLoader.load({
      key: '1d51eb6d7c511239f292add8631524d1',
      version: '2.0',
      plugins: ['AMap.ToolBar', 'AMap.Geolocation', 'AMap.Geocoder', 'AMap.DistrictSearch'],
      AMapUI: {
        version: '1.1',
        plugins: [],
      },
      Loca: {
        version: '2.0',
      },
    })
      .then((AMap) => {
        setNewAMap(AMap);
        const map = new AMap.Map('container', {
          resizeEnable: true,
          zoom: 16,
        });
        setMap(map);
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
          city: '南京市',
        });
        console.log(loadingFarm, 'loadingFarm');
        // const { province, city, area } = this.selectedObj;
        // const address = (province?.value ?? '') + (city?.value ?? '') + (area?.value ?? '') + (this.formProp.address ?? '');
        geocoder.getLocation('江苏省南京市江宁区万达广场', (status, result) => {
          console.log('!!!!!!!!!!!!!!', loadingFarm, status, result);
          if (status === 'complete' && result.info === 'OK') {
            console.log(result, 'result', status);
            // result中对应详细地理坐标信息
            // const lnglat = result.geocodes[0].location;
            // // 构建信息窗体与标点
            // this.buildMarker(lnglat, address);
          }
        });
      })
      .catch((e) => {
        console.log(e);
      });
  };

  // 地理编码（地址转坐标）
  const handleBlur = (AMap: any, address: string) => {
    newMap?.clearMap(); // 清除所有覆盖物
    const geocoder = new AMap.Geocoder({
      // city 指定进行编码查询的城市，支持传入城市名、adcode 和 citycode
      city: '南京',
    });
    console.log(geocoder, 'geocoder');
    // const { province, city, area } = this.selectedObj;
    // const address = (province?.value ?? '') + (city?.value ?? '') + (area?.value ?? '') + (this.formProp.address ?? '');
    geocoder.getLocation(address, (status, result) => {
      if (status === 'complete' && result.info === 'OK') {
        console.log(result, 'result', status);
        // result中对应详细地理坐标信息
        // const lnglat = result.geocodes[0].location;
        // // 构建信息窗体与标点
        // this.buildMarker(lnglat, address);
      }
    });
  };
  return (
    // <Modal visible={mapVisible} footer={null} onCancel={handleCancel}>
    //   <div id="container" style={{ height: '400px', width: '100%' }}></div>
    // </Modal>
    <div className={styles['map-modal-mask']} style={{ display: mapVisible ? 'block' : 'none' }}>
      <div className={styles['map-modal-warp']}>
        <div className={styles['map-modal-icon']}>
          <CloseOutlined onClick={handleCancel} />
        </div>
        <div id="container" className={styles['map-modal-content']}></div>
      </div>
    </div>
  );
};

export default MapContainer;
