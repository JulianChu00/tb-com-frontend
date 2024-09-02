/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-08-15 13:20:43
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import { DatePicker, Select, Space, message } from 'antd';
import moment from 'moment';
import classNames from 'classnames';
import '@/global.less';
import { FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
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
import FoodIndex from './food/Index';
import { isFoodRole, mapParams } from './common';
import { setOperlogLog } from '@/services/Common';

const { Option } = Select;
const { RangePicker } = DatePicker;

export default function Index() {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const deptList = currentUser.depts || [];
  const rolesList = currentUser.roles || [];

  const isColdChain = isFoodRole(); //是否食品角色
  const adminRoles = ['admin']; //是否管理员
  const isAdmin = rolesList.some((item) => adminRoles.includes(item.roleKey));

  const [currentMonth, setCurrentMonth] = useState(moment().format('YYYY-MM')); //选择猪场
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择猪场
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [activeTab, setActiveTab] = useState(''); //默认选中面板
  const [subActiveTab, setSubActiveTab] = useState('ZCC'); //二级下钻页面、、默认总车次
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层
  const [isShowLeft, setIsShowLeft] = useState(true); //是否显示左边
  const [isShowRight, setIsShowRight] = useState(true); //是否显示右边
  const [isShowBottom, setIsShowBottom] = useState(true); //是否显示下边
  const [isAmapVisible, setIsAmapVisible] = useState(false); //是否展示amap
  const [isNotificationVisible, setIsNotificationVisible] = useState(false); //是否展示提示
  const [refreshFlag, setRefreshFlag] = useState(0); //刷新时间戳标记
  const [AMapParams, setAMapParams] = useState({
    ...mapParams,
  }); //amap所需参数 zoom   center
  const [deptNoStr, setDeptNoStr] = useState([]); //当前选择的部门

  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    // momentjs获取昨天
    moment().subtract(1, 'days').format('YYYY/MM/DD'),
    moment().format('YYYY/MM/DD'),
  ]); //选择猪场

  const typeList = [
    {
      label: '饲料',
      value: 'feed',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '猪只',
      value: 'pig',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '食品',
      value: 'food',
      isShow: isColdChain || isAdmin,
    },
  ];

  const setLog = (params: any) => {
    setOperlogLog({
      ...params,
    }).then((res: any) => {});
  };
  useEffect(() => {
    setLog({
      title: '数据大屏-首页',
      module: 'BigPlatformController',
    });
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
    if (activeTab) {
      setCurrentMonth(dateString);
    } else {
      setDateRange(dateString);
    }
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
  };

  const handleChange = (value: any) => {
    setDeptNoStr(value);
  };
  // 全屏事件
  const handleFullscreen = (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('fullScreenID')?.requestFullscreen();
  };

  // 收起左边方法
  const onCloseLeft = () => {
    setIsShowLeft((isShowLeft) => !isShowLeft);
  };
  // 收起右边方法
  const onCloseRight = () => {
    setIsShowRight((isShowRight) => !isShowRight);
  };
  // 收起下边方法
  const onCloseBottom = () => {
    setIsShowBottom((isShowBottom) => !isShowBottom);
  };
  // 控制所有面板
  const onSetAllPanel = (val: boolean) => {
    setIsShowLeft(val);
    setIsShowRight(val);
    setIsShowBottom(val);
  };
  // 退出全屏事件
  const handleExitFullscreen = () => {
    document.exitFullscreen();
  };
  const handleRefresh = () => {
    const time = moment().valueOf();
    setRefreshFlag(time);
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
    onCloseBottom,
    isShowBottom,
    isShowLeft,
    isShowRight,
    isAmapVisible,
    setIsAmapVisible,
    setAMapParams,
    AMapParams,
    refreshFlag,
    isFullscreen,
    onSetAllPanel,
    deptNoStr,
  };
  return (
    <div
      className={styles.screenWarp}
      id="fullScreenID"
      style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
    >
      {/* {isNotificationVisible ? (
        <Notification
          setActiveTab={setActiveTab}
          activeTab={activeTab}
          setIsNotificationVisible={setIsNotificationVisible}
        />
      ) : (
        ''
      )} */}
      {addressModalVisible ? <AddressModal {...addressModalProps} /> : ''}
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/header.png)` }}
      >
        {/* 头部标题中间部分 点击回到首页 */}
        <div
          className={styles.headerCenter}
          onClick={() => {
            setActiveTab('');
            setLog({
              title: '数据大屏-首页',
              module: 'BigPlatformController',
            });
          }}
        ></div>
        {/* 头部左边 日期筛选 */}
        <div className={styles.headerLeftWarp}>
          <div className={styles.carrierSelect} id="carrierSelect">
            <Select
              style={{ width: '100%' }}
              allowClear={true}
              value={deptNoStr}
              onChange={handleChange}
              mode="multiple"
              maxTagCount={1}
              maxTagTextLength={4}
              placeholder="切换组织"
              popupClassName={styles.selectPopup}
              getPopupContainer={() => document.getElementById('carrierSelect')} //不然全屏模式下打不开
            >
              {Array.isArray(deptList)
                ? deptList.map((item: any) => {
                    return (
                      <Option key={item.deptId} value={item.deptId}>
                        {item.deptName}
                      </Option>
                    );
                  })
                : ''}
            </Select>
          </div>
          <div className={styles.leftWarpDate} id="rangePicker">
            {activeTab ? (
              <DatePicker
                value={getMomentDate(currentMonth)}
                allowClear={false}
                className={styles.popupDateWarp}
                onChange={handleChangeDate}
                onOpenChange={handleOpenChange}
                format={'YYYY-MM'}
                picker="month"
                popupClassName={styles.datePickerPopup}
                getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
              />
            ) : (
              <RangePicker
                value={[getMomentDate(dateRange[0]), getMomentDate(dateRange[1])]}
                allowClear={false}
                className={styles.popupDateWarp}
                ranges={{ ...DATE_RANGE }}
                onChange={handleChangeDate}
                onOpenChange={handleOpenChange}
                format={'YYYY/MM/DD'}
                popupClassName={styles.datePickerPopup}
                getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
              />
            )}
          </div>
          <ReloadOutlined className={styles.leftRefreshIcon} onClick={handleRefresh} />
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
                style={{ display: item.isShow ? 'flex' : 'none' }}
                key={item.value}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveTab(item.value);
                  setIsNotificationVisible(true);
                  setLog({
                    title: `数据大屏-${item.label}`,
                    module: 'BigPlatformDetailController',
                  });
                }}
              >
                <div className={styles.rightBoxItemLabel}>{item.label}</div>
              </div>
            );
          })}
        </div>
        {activeTab === 'food' ? (
          ''
        ) : (
          <div
            className={styles.fullScreenIcon}
            onClick={isFullscreen ? handleExitFullscreen : handleFullscreen}
          >
            {isFullscreen ? '' : <FullscreenOutlined />}
          </div>
        )}
      </div>
      {['feed', 'pig'].includes(activeTab) ? (
        <FeedIndex
          activeTab={activeTab}
          setSubActiveTab={setSubActiveTab}
          currentMonth={currentMonth}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
        />
      ) : (
        ''
      )}
      {['food'].includes(activeTab) ? (
        <FoodIndex
          activeTab={activeTab}
          setSubActiveTab={setSubActiveTab}
          currentMonth={currentMonth}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
        />
      ) : (
        ''
      )}
      {activeTab === '' ? (
        <div className={styles.screenWarpContent}>
          {/* 中间地图 */}
          <MapCharts {...mapChartsProps} />

          {isShowMask ? <div className={styles.contentMask}></div> : ''}
          <div className={isShowLeft ? styles.screenContentLeft : styles.screenContentLeftHidden}>
            {/* 左一 */}
            <VehicleOperationBarchart
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              onCloseLeft={onCloseLeft}
              refreshFlag={refreshFlag}
              deptNoStr={deptNoStr}
            />
            {/* 左二 */}
            <DeviceOnline deptNoStr={deptNoStr} />
            {/* 左三 */}
            <AbnormalWarn
              refreshFlag={refreshFlag}
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              deptNoStr={deptNoStr}
            />
          </div>

          {isShowLeft ? (
            ''
          ) : (
            <div className={styles.screenContentLeftIcon} onClick={onCloseLeft}>
              <img src={`${IMAGE_PATH}/screen/fanye02.png`} />
            </div>
          )}
          <div
            className={isShowRight ? styles.screenContentRight : styles.screenContentRightHidden}
          >
            {/* 右一 */}
            <RealTimeWaybill
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              onCloseRight={onCloseRight}
              isAmapVisible={isAmapVisible}
              refreshFlag={refreshFlag}
              deptNoStr={deptNoStr}
            />
            {/* 右二 */}
            <RouteFollowing
              refreshFlag={refreshFlag}
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              deptNoStr={deptNoStr}
            />
            {/* 右三 */}
            <CarrierCapacity
              refreshFlag={refreshFlag}
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              deptNoStr={deptNoStr}
            />
          </div>

          {isShowRight ? (
            ''
          ) : (
            <div className={styles.screenContentRightIcon} onClick={onCloseRight}>
              <img src={`${IMAGE_PATH}/screen/fanye01.png`} />
            </div>
          )}
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
