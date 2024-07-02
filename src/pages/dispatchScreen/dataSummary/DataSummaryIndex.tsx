/*
 * @fileTile:
 * @Description:业务数据汇总
 * @Autor: zsf
 * @Date: 2024-06-14 09:30:46
 * @LastEditTime: 2024-07-02 10:17:59
 */
import React, { useState } from 'react';
import styles from './dataSummary.less';
import { ReloadOutlined } from '@ant-design/icons';
import { Space, DatePicker, message } from 'antd';
import { DATE_RANGE, IMAGE_PATH } from '@/utils/common';
import { getMomentDate } from '@/utils/utils';
import moment from 'moment';
import classNames from 'classnames';
import PigTransport from './PigTransport';
import Operation from './Operation';
import TransportNoHaddle from './TransportNoHaddle';
import TableGroup from './TableGroup';
import FeedTransport from './FeedTransport';
import { history } from 'umi';

const { RangePicker } = DatePicker;

export const typeList = [
  {
    label: '猪只',
    value: '猪只',
  },
  {
    label: '饲料',
    value: '饲料',
  },
  {
    label: '食品',
    value: '食品',
  },
];
export default function DataSummaryIndex(props: any) {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    // momentjs获取昨天
    moment().subtract(1, 'days').format('YYYY/MM/DD'),
    moment().format('YYYY/MM/DD'),
  ]); //选择猪场
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [refreshFlag, setRefreshFlag] = useState(0); //刷新时间戳标记
  const [activeTab, setActiveTab] = useState('猪只'); //默认选中面板
  const [showPigTransport, setShowPigTransport] = useState(false); //默认展示猪场运输

  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
  };

  const handleRefresh = () => {
    const time = moment().valueOf();
    setRefreshFlag(time);
  };
  return (
    <div
      className={styles.dataSummaryIndex}
      style={{ backgroundImage: `url(${IMAGE_PATH}/screen/screenBg.jpg)` }}
    >
      <div
        className={styles.screenWarpHeader}
        style={{ backgroundImage: `url(${IMAGE_PATH}/screen/title.png)` }}
      >
        {/* 头部标题中间部分 点击回到首页 */}
        <div
          className={styles.headerCenter}
          onClick={() => {
            history.push('/statistics/businessDashboard');
          }}
        ></div>
        {/* 头部左边 日期筛选 */}
        <div className={styles.headerLeftWarp}>
          <Space className={styles.currentDate}>
            <span className={styles.nickName}>{currentUser.nickName}</span>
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
          {typeList.map((item) => {
            return (
              <div
                className={classNames({
                  [styles.rightBoxItem]: true,
                })}
                style={{
                  backgroundImage:
                    activeTab === item.value
                      ? `url(${IMAGE_PATH}/screen/icon12_up.png)`
                      : `url(${IMAGE_PATH}/screen/icon13_down.png)`,
                }}
                key={item.value}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (item.value !== '猪只') {
                    message.warn('暂未开放，敬请期待');
                    return;
                  }
                  setActiveTab(item.value);
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.dataSummaryContent}>
        <div className={styles.dataSummaryTopWarp}>
          {activeTab === '猪只' ? <PigTransport /> : <FeedTransport />}

          <div className={styles.rightWarp}>
            {showPigTransport ? (
              ''
            ) : (
              <Operation
                refreshFlag={refreshFlag}
                dateRange={dateRange}
                isOpenDatePanel={isOpenDatePanel}
              />
            )}

            <TransportNoHaddle
              setShowPigTransport={setShowPigTransport}
              showPigTransport={showPigTransport}
              refreshFlag={refreshFlag}
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
            />
          </div>
        </div>
        <TableGroup
          dateRange={dateRange}
          isOpenDatePanel={isOpenDatePanel}
          refreshFlag={refreshFlag}
          activeTab={activeTab}
        />
      </div>
    </div>
  );
}
