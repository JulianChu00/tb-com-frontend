/*
 * @fileTile:
 * @Description:""
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-06-18 17:32:29
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import { Col, DatePicker, Row, Space, message } from 'antd';
import moment from 'moment';
import classNames from 'classnames';
import '@/global.less';
import { DownOutlined, FullscreenOutlined, ReloadOutlined } from '@ant-design/icons';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';
import { getMomentDate, openNewRoute } from '@/utils/utils';
import MapCharts from './MapCharts';
import { mapParams, typeList } from '../common';
import CarTree from './CarTree';
import CarFilterTag from './CarFilterTag';
import CustomIcon from '@/utils/CustomIcon';
import { getCarrierCarStatistics } from '@/services/Screen';

const { RangePicker } = DatePicker;
export default function Index() {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [activeTab, setActiveTab] = useState(''); //默认选中面板
  const [isShowMask, setIsShowMask] = useState(true); //是否展示遮罩层
  const [isShowLeft, setIsShowLeft] = useState(true); //是否显示左边
  const [isShowRight, setIsShowRight] = useState(true); //是否显示右边
  const [isShowBottom, setIsShowBottom] = useState(true); //是否显示下边
  const [isAmapVisible, setIsAmapVisible] = useState(false); //是否展示amap
  const [refreshFlag, setRefreshFlag] = useState(0); //刷新时间戳标记
  const [addressModalVisible, setAddressModalVisible] = useState(false); //选择大区
  const [treeData, setTreeData] = useState<any[]>([]); //左侧目录树
  const [carListData, setCarListData] = useState([]); //地图车辆
  const [carListLoading, setCarListLoading] = useState(true); //地图车辆
  const [treeLoading, setTreeLoading] = useState(true);
  const [showTop, setShowTop] = useState(true);

  const [AMapParams, setAMapParams] = useState({
    ...mapParams,
  }); //amap所需参数 zoom   center
  const isManager = true; //是否大区经理  角色判断首页展示
  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    // momentjs获取昨天
    moment().subtract(1, 'days').format('YYYY/MM/DD'),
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
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryCarrierCarStatistics();
    }
    // 清理函数，移除事件监听
  }, [dateRange, isOpenDatePanel, refreshFlag]);

  // 查询左侧承运商-车辆树
  const queryCarrierCarStatistics = (obj?: any) => {
    setTreeLoading(true);
    setCarListLoading(true);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      ...obj,
    };
    getCarrierCarStatistics({
      ...params,
    }).then((res: any) => {
      if (res.code === 200) {
        const { carList, carrierList } = res.data;
        setTreeData([
          {
            carrier_name: '全部车辆',
            carrier_id: 'all',
            id: 'all',
            children: carrierList.map((item) => {
              return {
                ...item,
                id: item.carrier_id,
                children: item.children.map((it) => {
                  return {
                    ...it,
                    id: `${item.carrier_id}_${it.plate_number}`,
                  };
                }),
              };
            }),
          },
        ]);
        const new_carList = carList
          .filter((item: any) => item.location)
          .map((it) => {
            const location = JSON.parse(it.location);
            return {
              ...it,
              name: it.plate_number,
              value: [location.lng, location.lat],
            };
          });
        setCarListData(new_carList);
        setTreeLoading(false);
        setCarListLoading(false);
      } else {
        setTreeData([]);
        setCarListData([]);
        setTreeLoading(false);
        setCarListLoading(false);
      }
    });
  };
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
  // 过滤车辆类型
  const handleFilterCarList = (type: string) => {
    setCarListLoading(true);
    const data = carListData.filter((item: any) => type.indexOf(item.order_type) > -1);
    setCarListData(data);
    setTimeout(() => {
      setCarListLoading(false);
    }, 1000);
  };

  // 地图
  const mapChartsProps = {
    dateRange,
    isOpenDatePanel,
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
  };
  return (
    <div className={styles.screenWarp} id="fullScreenID">
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/header.png)` }}
      >
        {/* 头部左边 日期筛选 */}
        <div className={styles.headerLeftWarp}>
          <Space className={styles.currentDate}>
            <span>{currentUser.roles[0].roleName}</span>
          </Space>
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
          <div className={styles.leftRefreshIcon} onClick={handleRefresh}>
            <ReloadOutlined />
          </div>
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
        <MapCharts {...mapChartsProps} />
        <Row
          className={styles.factorySelect}
          onClick={() => {
            setAddressModalVisible(true);
          }}
        >
          <Col span={22}>蚌埠饲料一场</Col>
          <Col span={2}>
            <DownOutlined />
          </Col>
        </Row>
        <CarFilterTag handleFilterCarList={handleFilterCarList} />
        {isShowMask ? <div className={styles.contentMask}></div> : ''}
        <CarTree
          onCloseLeft={onCloseLeft}
          isShowLeft={isShowLeft}
          treeData={treeData}
          queryCarrierCarStatistics={queryCarrierCarStatistics}
          treeLoading={treeLoading}
          setShowTop={setShowTop}
        />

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
