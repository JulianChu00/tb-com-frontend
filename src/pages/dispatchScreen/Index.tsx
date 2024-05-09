/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-05-08 10:18:14
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import { DatePicker, message } from 'antd';
import moment from 'moment';
import classNames from 'classnames';

import { FullscreenExitOutlined, FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
import VehicleOperationBarchart from './VehicleOperationBarchart';
import DeviceOnline from './deviceOnline/Index';
import AbnormalWarn from './AbnormalWarn';
import RealTimeWaybill from './RealTimeWaybill';
import RouteFollowing from './RouteFollowing';
import CarrierCapacity from './CarrierCapacity';
import AddressModal from './components/AddressModal';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';
import { getMomentDate } from '@/utils/utils';
import MapCharts from './MapCharts';
import FeedIndex from './feed/Index';

const { RangePicker } = DatePicker;
const typeList = [
  {
    label: '饲料',
    value: 'feed',
  },
  {
    label: '猪只',
    value: 'pig',
  },
  {
    label: '食品',
    value: 'food',
  },
  {
    label: '物资',
    value: 'good',
  },
];

export default function Index() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择猪场
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [activeTab, setActiveTab] = useState(''); //默认选中面板
  const [subActiveTab, setSubActiveTab] = useState('ZCC'); //二级下钻页面、、默认总车次
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层
  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    moment().startOf('month').format('YYYY/MM/DD'),
    moment().format('YYYY/MM/DD'),
  ]); //选择猪场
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
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
  };
  // 全屏事件
  const handleFullscreen = () => {
    document.getElementById('fullScreenID')?.requestFullscreen();
  };

  // 退出全屏事件
  const handleExitFullscreen = () => {
    document.exitFullscreen();
  };
  // 选择猪场
  const addressModalProps = {
    addressModalVisible,
    setAddressModalVisible,
  };
  // 地图
  const mapChartsProps = {
    setAddressModalVisible,
    dateRange,
    isOpenDatePanel,
    setIsShowMask,
  };
  return (
    <div
      className={styles.screenWarp}
      id="fullScreenID"
      style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
    >
      {addressModalVisible ? <AddressModal {...addressModalProps} /> : ''}
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/header.png)` }}
      >
        {/* 头部左边 日期筛选 */}
        <div className={styles.headerLeftWarp}>
          <div className={styles.currentDate}>{moment().format('YYYY年MM月DD日 HH:mm')}</div>
          <div className={styles.leftWarpDate} id="rangePicker">
            <RangePicker
              value={[getMomentDate(dateRange[0]), getMomentDate(dateRange[1])]}
              allowClear={false}
              className={styles.popupDateWarp}
              ranges={{ ...DATE_RANGE }}
              onChange={handleChangeDate}
              onOpenChange={handleOpenChange}
              format={'YYYY/MM/DD'}
              getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
            />
          </div>
          <div className={styles.leftRefreshIcon}>
            <ReloadOutlined />
          </div>
        </div>
        {/* 头部右边 */}
        <div className={styles.headerRightWarp}>
          {typeList.map((item) => {
            return (
              <div
                className={classNames({
                  [styles.rightBoxItem]: true,
                  [styles.rightBoxItemSelect]: activeTab === item.value,
                })}
                key={item.value}
                onClick={() => {
                  setActiveTab(item.value);
                }}
              >
                <div className={styles.rightBoxItemLabel}>{item.label}</div>
              </div>
            );
          })}
        </div>
        <div
          className={styles.fullScreenIcon}
          onClick={isFullscreen ? handleExitFullscreen : handleFullscreen}
        >
          {isFullscreen ? '' : <FullscreenOutlined />}
        </div>
      </div>
      {['feed', 'pig', 'food'].includes(activeTab) ? (
        <FeedIndex activeTab={activeTab} setSubActiveTab={setSubActiveTab} />
      ) : (
        ''
      )}
      {activeTab === '' ? (
        <div className={styles.screenWarpContent}>
          {isShowMask ? <div className={styles.contentMask}></div> : ''}

          <div className={styles.screenContentLeft}>
            {/* 左一 */}
            <VehicleOperationBarchart dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
            {/* 左二 */}
            <DeviceOnline dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
            {/* 左三 */}
            <AbnormalWarn dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
          </div>
          {/* 中间地图 */}
          <MapCharts {...mapChartsProps} />
          <div className={styles.screenContentRight}>
            {/* 右一 */}
            <RealTimeWaybill dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
            {/* 右二 */}
            <RouteFollowing dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
            {/* 右三 */}
            <CarrierCapacity dateRange={dateRange} isOpenDatePanel={isOpenDatePanel} />
          </div>
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
