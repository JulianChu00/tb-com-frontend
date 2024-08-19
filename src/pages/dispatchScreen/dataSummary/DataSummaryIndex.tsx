/*
 * @fileTile:
 * @Description:业务数据汇总
 * @Autor: zsf
 * @Date: 2024-06-14 09:30:46
 * @LastEditTime: 2024-08-15 13:17:16
 */
import React, { useState, useEffect } from 'react';
import styles from './dataSummary.less';
import { ReloadOutlined } from '@ant-design/icons';
import { Space, DatePicker, message, Select } from 'antd';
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
import FoodIndex from './food/Index';
import { isFoodRole } from '../common';
import { setOperlogLog } from '@/services/Common';
const { Option } = Select;

const { RangePicker } = DatePicker;

export default function DataSummaryIndex(props: any) {
  const userInfo = sessionStorage.getItem('userInfo');
  const currentUser = JSON.parse(userInfo as any);
  const deptList = currentUser.depts || [];
  const rolesList = currentUser.roles || [];

  const isColdChain = isFoodRole(); //是否食品角色
  const adminRoles = ['admin']; //是否管理员
  const isAdmin = rolesList.some((item) => adminRoles.includes(item.roleKey));

  const typeList = [
    {
      label: '猪只',
      value: '猪只',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '饲料',
      value: '饲料',
      isShow: !isColdChain || isAdmin,
    },
    {
      label: '食品',
      value: '食品',
      isShow: isColdChain || isAdmin,
    },
  ];
  const [currentMonth, setCurrentMonth] = useState(moment().format('YYYY-MM')); //选择猪场

  //  总日期筛选
  const [dateRange, setDateRange] = useState([
    // momentjs获取昨天
    moment().subtract(1, 'days').format('YYYY/MM/DD'),
    moment().format('YYYY/MM/DD'),
  ]); //选择猪场
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启
  const [refreshFlag, setRefreshFlag] = useState(0); //刷新时间戳标记
  const [activeTab, setActiveTab] = useState(isColdChain ? '食品' : '猪只'); //默认选中面板
  const [showPigTransport, setShowPigTransport] = useState(false); //默认展示猪场运输
  const [deptNoStr, setDeptNoStr] = useState([]); //当前选择的部门

  const setLog = (params: any) => {
    setOperlogLog({
      ...params,
    }).then((res: any) => {});
  };

  useEffect(() => {
    setLog({
      title: '业务大屏-猪只',
      module: 'BigPlatformPigController',
    });
  }, []);
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    if (activeTab === '食品') {
      setCurrentMonth(dateString);
    } else {
      setDateRange(dateString);
    }
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
  };

  const handleRefresh = () => {
    const time = moment().valueOf();
    setRefreshFlag(time);
  };
  const handleChange = (value: any) => {
    setDeptNoStr(value);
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
            {activeTab === '食品' ? (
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
                  [styles.rightBoxItem]: !isColdChain,
                  [styles.rightBoxItemFood]: isColdChain,
                })}
                style={{
                  display: item.isShow ? 'flex' : 'none',
                  backgroundImage:
                    activeTab === item.value
                      ? `url(${IMAGE_PATH}/screen/icon12_up.png)`
                      : `url(${IMAGE_PATH}/screen/icon13_down.png)`,
                }}
                key={item.value}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setLog({
                    title: `业务大屏-${item.label}`,
                    module: 'BigPlatformPigController',
                  });
                  setActiveTab(item.value);
                }}
              >
                {item.label}
              </div>
            );
          })}
        </div>
      </div>
      {activeTab === '食品' ? (
        <FoodIndex
          refreshFlag={refreshFlag}
          deptNoStr={deptNoStr}
          currentMonth={currentMonth}
          isOpenDatePanel={isOpenDatePanel}
        />
      ) : (
        <div className={styles.dataSummaryContent}>
          <div className={styles.dataSummaryTopWarp}>
            {activeTab === '猪只' ? (
              <PigTransport deptNoStr={deptNoStr} refreshFlag={refreshFlag} />
            ) : (
              <FeedTransport deptNoStr={deptNoStr} refreshFlag={refreshFlag} />
            )}
          </div>
          <div className={styles.dataMiddleWarp}>
            <TransportNoHaddle
              setShowPigTransport={setShowPigTransport}
              showPigTransport={showPigTransport}
              refreshFlag={refreshFlag}
              dateRange={dateRange}
              isOpenDatePanel={isOpenDatePanel}
              deptNoStr={deptNoStr}
              activeTab={activeTab}
            />
            {showPigTransport ? (
              ''
            ) : (
              <Operation
                refreshFlag={refreshFlag}
                dateRange={dateRange}
                isOpenDatePanel={isOpenDatePanel}
                deptNoStr={deptNoStr}
              />
            )}
          </div>
          <TableGroup
            refreshFlag={refreshFlag}
            dateRange={dateRange}
            isOpenDatePanel={isOpenDatePanel}
            activeTab={activeTab}
            deptNoStr={deptNoStr}
          />
        </div>
      )}
    </div>
  );
}
