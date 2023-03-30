import React, { useEffect, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import styles from './transportOrderStyle.less';
import { getTruckingLine, getLngLat } from '@/services/Common';
import { mapKey } from '@/utils/common';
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
    console.log(loadingFarm, 'loadingFarm');
    initMap();
  }, []);

  //   初始化地图
  const initMap = () => {
    var center = new TMap.LatLng(39.984104, 116.307503);
    var map = new TMap.Map('container', {
      center: center,
    });
    getFromPoint();
  };
  // 获取起点坐标
  const getFromPoint = () => {
    getLngLat({
      address: loadingFarm,
      key: mapKey,
    }).then((res: any) => {
      if (res == 0) {
        const from = res.result.location;
        console.log(from, 'dddd');
        getToPoint(from);
      }
    });
  };
  // 获取终点坐标
  const getToPoint = (from: any) => {
    getLngLat({
      address: unloadingFarm,
      key: mapKey,
    }).then((res: any) => {
      if (res == 0) {
        const to = res.result.location;
        getMileage(from, to);
      }
    });
  };
  // 获取重车导航里程
  const getMileage = (from: any, to: any) => {
    // const params = {
    //   key: mapKey,
    //   from,
    //   to,
    // };
    // getTruckingLine(params).then((res) => {
    //   console.log(res, 'ssssss');
    // });
  };

  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };

  return (
    <div className={styles['map-modal-mask']} style={{ zIndex: mapVisible ? '100' : '-1' }}>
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
