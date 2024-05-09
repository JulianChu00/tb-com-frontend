/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-05-09 09:41:27
 */
import React, { useEffect, useState } from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
import { Select } from 'antd';
import classNames from 'classnames';
import { currentDate } from '../common';

import { getOwnRoleRegionList } from '@/services/Common';
const { Option } = Select;
export default function BoxHeader(props: any) {
  const {
    queryData,
    sortType,
    setSortType, //班次
    currentDept,
    setCurrentDept, //承运商运力
  } = props;
  const regionTitle = `大区汇总(${currentDate}更新)`;
  const Component = {
    异常告警: <AbnormalAction queryData={queryData} />,
    '路线/班次跟踪': (
      <RouteAction queryData={queryData} setSortType={setSortType} sortType={sortType} />
    ),
    承运商运力情况: (
      <CarrierAction
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
    ),
    [regionTitle]: (
      <CarrierAction
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
    ),
  };
  const { title } = props;
  return (
    <div className={styles.headerBoxWarp}>
      <div className={styles.boxIconWarp}>
        <img src={`${IMAGE_PATH}/screen/headerIcon.png`} />
      </div>
      <div>{title}</div>
      {Component[title]}
    </div>
  );
}
// 异常告警操作
function AbnormalAction(props: any) {
  const { queryData } = props;
  const [type, setType] = useState('1');
  const handleClick = (type: string) => {
    queryData(type);
    setType(type);
  };

  return (
    <>
      <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: type === '1',
        })}
        onClick={() => {
          handleClick('1');
        }}
      >
        实时
      </div>
      {/* <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: type === '2',
        })}
        onClick={() => {
          handleClick('2');
        }}
      >
        近5天
      </div> */}
    </>
  );
}
// 路线/班次跟踪操作
function RouteAction(props: any) {
  const { setSortType, sortType, queryData } = props;
  const handleClick = (type: string) => {
    setSortType(type);
    queryData(type);
  };
  return (
    <>
      <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: sortType === 'vehicleCount',
        })}
        onClick={() => {
          handleClick('vehicleCount');
        }}
      >
        按车次
      </div>
      {/* <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: sortType === 'weight',
        })}
        onClick={() => {
          handleClick('weight');
        }}
      >
        按货量
      </div> */}
    </>
  );
}
// 承运商运力情况操作
function CarrierAction(props: any) {
  const { currentDept, setCurrentDept, queryData } = props;
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
      }
    });
  };
  useEffect(() => {
    getUserRegionList();
  }, []);
  // 切换部门
  const handleChange = (value: string) => {
    setCurrentDept(value);
    queryData(value);
  };
  return (
    <div className={styles.carrierSelect} id="carrierSelect">
      <Select
        style={{ width: '100%' }}
        allowClear={true}
        value={currentDept}
        onChange={handleChange}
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
  );
}
