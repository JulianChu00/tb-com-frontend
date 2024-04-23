/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-04-23 14:53:29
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
import CarNodeData from './CarNodeData';
import TopCard from './components/TopCard';
import AddressModal from './components/AddressModal';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';

const { RangePicker } = DatePicker;

export default function Index() {
  const [fullScreen, setFullScreen] = useState(false);
  const [addressModalVisible, setAddressModalVisible] = useState(true);
  // 将id对应的元素开启全屏
  const requestFullScreen = (id) => {
    const element = document.getElementById(id);
    const requestMethod = // 适应不同浏览器
      element.requestFullscreen ||
      element.webkitRequestFullscreen ||
      element.msRequestFullscreen ||
      element.mozRequestFullScreen;
    if (requestMethod) {
      requestMethod.call(element); // .call()使调用requestMethod方法时this指向的对象是element
    }
  };

  // 退出全屏
  const exitFullScreen = () => {
    const exitMethod =
      document.exitFullscreen ||
      document.webkitExitFullscreen ||
      document.msExitFullscreen ||
      document.mozCancelFullScreen;
    if (exitMethod) {
      exitMethod.call(element);
    }
  };

  // 判断id对应的元素是否全屏
  const isFullScreenElement = (id) => {
    const fullScreenElement =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement ||
      document.mozFullScreenElement;

    if (fullScreenElement) {
      return fullScreenElement.id === id;
    }
    return !!fullScreenElement;
  };

  const handleChangeScreen = () => {
    if (isFullScreenElement('element-id')) {
      exitFullScreen();
      setFullScreen(false);
      message.config({
        // message放置消息的容器
        getContainer: () => document.body,
      });
    } else {
      requestFullScreen('screenWarp');
      setFullScreen(true);
      message.config({
        getContainer: () => document.getElementById('element-id'),
      });
    }
  };
  const addressModalProps={
    addressModalVisible, setAddressModalVisible
  }
  return (
   <>
   {
    addressModalVisible?<AddressModal {...addressModalProps}/>:''
   }
    <div
      className={styles.screenWarp}
      id="screenWarp"
      style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
    >
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/header.png)` }}
      >
        <div className={styles.headerLeftWarp}>
          <div>2024年05月23日 15:34</div>
          <div className={styles.leftWarpDate}>
            <RangePicker className={styles.popupDateWarp} ranges={{ ...DATE_RANGE }} />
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
        <div className={styles.fullScreenIcon} onClick={handleChangeScreen}>
          {fullScreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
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
        <div className={styles.screenContentCenter}>
          <div className={styles.contentTop}>
            <TopCard title="总运单" number={4532} icon="icon01_zyd.png" color="#EFB440" />
            <TopCard title="总里程(KM)" number={4532} icon="icon02_zlc.png" color="#11E2E2" />
            <TopCard title="总货量(吨)" number={4532} icon="icon03_zhl.png" color="#FF7647" />
          </div>
          <CarNodeData />
        </div>
        <div className={styles.screenContentRight}>
          <RealTimeWaybill />
          <RouteFollowing />
          <CarrierCapacity />
        </div>
      </div>
    </div>
   </>
  );
}
