/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-04-24 15:47:19
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import { DatePicker, message } from 'antd';
import { FullscreenExitOutlined, FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
import VehicleOperationBarchart from './VehicleOperationBarchart';
import DeviceOnline from './deviceOnline/Index';
import AbnormalWarn from './abnormal/Index';
import RealTimeWaybill from './RealTimeWaybill';
import RouteFollowing from './RouteFollowing';
import CarrierCapacity from './CarrierCapacity';

import AddressModal from './components/AddressModal';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';
import MapCharts from './MapCharts';

const { RangePicker } = DatePicker;

export default function Index() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false);//选择猪场
  useEffect(() => {
    //  监听页面信息
    const handleChangeIsFullscreen = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleChangeIsFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', handleChangeIsFullscreen);
    };
  }, []);
  // 全屏事件
  const handleFullscreen = () => {
    document.getElementById('fullScreenID')?.requestFullscreen();
  };

  // 退出全屏事件
  const handleExitFullscreen = () => {
    document.exitFullscreen();
  };

  const addressModalProps = {
    addressModalVisible,
    setAddressModalVisible,
  };
  const mapChartsProps = {
    setAddressModalVisible,
  };
  return (
    <>
      {addressModalVisible ? <AddressModal {...addressModalProps} /> : ''}
      <div
        className={styles.screenWarp}
        id="fullScreenID"
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
      >
        <div
          className={styles.screenWarpHeader}
          style={{ backgroundImage: `url(${IMAGE_PATH}/screen/header.png)` }}
        >
          <div className={styles.headerLeftWarp}>
            <div>2024年05月23日 15:34</div>
            <div className={styles.leftWarpDate} id="rangePicker">
              <RangePicker
                className={styles.popupDateWarp}
                ranges={{ ...DATE_RANGE }}
                getPopupContainer={() => document.getElementById('rangePicker')}
              />
            </div>
            <div className={styles.leftRefreshIcon}>
              <ReloadOutlined />
            </div>
          </div>
          <div className={styles.headerRightWarp}>
            <div className={styles.rightBoxItem}>
              <div className={styles.rightBoxItemLabel}>物料</div>
            </div>
            <div className={styles.rightBoxItem}>
              <div className={styles.rightBoxItemLabel}>猪只</div>
            </div>
            <div className={styles.rightBoxItem}>
              <div className={styles.rightBoxItemLabel}>食品</div>
            </div>
            <div className={styles.rightBoxItem}>
              <div className={styles.rightBoxItemLabel}>物资</div>
            </div>
          </div>
          <div
            className={styles.fullScreenIcon}
            onClick={isFullscreen ? handleExitFullscreen : handleFullscreen}
          >
            {isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
          </div>
        </div>
        <div className={styles.screenWarpContent}>
          <div className={styles.screenContentLeft}>
            {/* 左一 */}
            <VehicleOperationBarchart />
            {/* 左二 */}
            <DeviceOnline />
            {/* 左三 */}
            <AbnormalWarn />
          </div>
          {/* 中间地图 */}
          <MapCharts {...mapChartsProps} />
          <div className={styles.screenContentRight}>
            {/* 右一 */}
            <RealTimeWaybill />
            {/* 右二 */}
            <RouteFollowing />
            {/* 右三 */}
            <CarrierCapacity />
          </div>
        </div>
      </div>
    </>
  );
}
