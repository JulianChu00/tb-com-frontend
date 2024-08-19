/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-08-15 13:20:59
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import { DatePicker, Space, Select } from 'antd';
import moment from 'moment';
import '@/global.less';
import { FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';
import { getMomentDate, openNewRoute } from '@/utils/utils';
import MapCharts from './MapCharts';
import { mapParams, typeList } from '../common';
import CustomIcon from '@/utils/CustomIcon';
import { setOperlogLog } from '@/services/Common';

const { RangePicker } = DatePicker;
const { Option } = Select;
export default function Index() {
  const mapChartRef = useRef(null);
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const deptList = currentUser.depts || [];

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [activeTab, setActiveTab] = useState(''); //默认选中面板
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层
  const [isShowLeft, setIsShowLeft] = useState(true); //是否显示左边
  const [isShowRight, setIsShowRight] = useState(true); //是否显示右边
  const [isShowBottom, setIsShowBottom] = useState(false); //是否显示下边
  const [isAmapVisible, setIsAmapVisible] = useState(false); //是否展示amap
  const [refreshFlag, setRefreshFlag] = useState(0); //刷新时间戳标记
  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择大区
  const [carListData, setCarListData] = useState([]); //地图车辆
  const [carListLoading, setCarListLoading] = useState(true); //地图车辆
  const [showTop, setShowTop] = useState(true);
  const [deptNoStr, setDeptNoStr] = useState([]); //当前选择的部门

  const [AMapParams, setAMapParams] = useState({
    ...mapParams,
  }); //amap所需参数 zoom   center
  const isManager = true; //是否大区经理(跟数据大屏角色区分开)  角色判断首页展示
  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    // momentjs获取昨天
    moment().subtract(1, 'days').format('YYYY/MM/DD'),
    moment().format('YYYY/MM/DD'),
  ]); //选择猪场

  const setLog = (params: any) => {
    setOperlogLog({
      ...params,
    }).then((res: any) => {});
  };
  useEffect(() => {
    setLog({
      title: '业务大屏-首页',
      module: 'BigPlatformPigController',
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
    setDateRange(dateString);
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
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
  // 退出全屏事件
  const handleExitFullscreen = () => {
    document.exitFullscreen();
  };
  const handleRefresh = () => {
    const time = moment().valueOf();
    setRefreshFlag(time);
  };
  const handleGoBusiness = () => {
    openNewRoute('/#/statistics/dataSummary');
  };
  const handleChange = (value: any) => {
    setDeptNoStr(value);
  };

  // 地图
  const mapChartsProps = {
    dateRange,
    isOpenDatePanel,
    deptNoStr,
    setIsShowMask,
    onCloseBottom,
    isShowBottom,
    isShowLeft,
    isAmapVisible,
    setIsAmapVisible,
    setAMapParams,
    AMapParams,
    refreshFlag,
    isFullscreen,
    isManager,
    addressModalVisible,
    setAddressModalVisible,
    carListData,
    showTop,
    carListLoading,
    onCloseLeft,
    setShowTop,
  };
  return (
    <div
      className={styles.screenWarp}
      id="fullScreenID"
      style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
    >
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/title.png)` }}
      >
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
          {/* <Space className={styles.currentDate}>

            <span>{currentUser.roles[0].roleName}</span>
          </Space> */}
          <div className={styles.leftWarpDate} id="rangePicker">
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
          </div>
          <ReloadOutlined className={styles.leftRefreshIcon} onClick={handleRefresh} />
        </div>
        {/* 头部右边 */}
        <div className={styles.headerRightWarp}>
          <div className={styles.summaryContent} onClick={handleGoBusiness}>
            <span>业务数据汇总</span>
            <CustomIcon type="icon-icon06_qw" />
          </div>
        </div>
        <div
          className={styles.fullScreenIcon}
          onClick={isFullscreen ? handleExitFullscreen : handleFullscreen}
        >
          {isFullscreen ? '' : <FullscreenOutlined />}
        </div>
      </div>
      <div className={styles.screenWarpContent}>
        {/* 中间地图 */}
        <MapCharts {...mapChartsProps} ref={mapChartRef} />

        {isShowLeft ? (
          ''
        ) : (
          <div className={styles.screenContentLeftIcon} onClick={onCloseLeft}>
            <img src={`${IMAGE_PATH}/screen/fanye02.png`} />
          </div>
        )}
      </div>
    </div>
  );
}
