/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-04-28 10:39:15
 */
import React, { useState } from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
import { Select } from 'antd';
import classNames from 'classnames';
import { getOwnRoleRegionList } from '@/services/Common';
const { Option } = Select;
export default function BoxHeader(props: any) {
  const { queryData ,sortType,setSortType} = props;
  const Component = {
    异常告警: <AbnormalAction queryData={queryData} />,
    '路线/班次跟踪': <RouteAction  queryData={queryData} setSortType={setSortType} sortType={sortType}/>,
    承运商运力情况: <CarrierAction />,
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
          [styles.shishi]: true,
          [styles.selected]: type === '1',
        })}
        onClick={() => {
          handleClick('1');
        }}
      >
        实时
      </div>
      <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: type === '2',
        })}
        onClick={() => {
          handleClick('2');
        }}
      >
        近5天
      </div>
    </>
  );
}
// 路线/班次跟踪操作
function RouteAction(props: any) {
  const {setSortType,sortType,queryData}=props;
  const handleClick = (type: string) => {
    setSortType(type);
    queryData(type)
  };
  return (
    <>
      <div
        className={classNames({
          [styles.shishi]: true,
          [styles.selected]: sortType === 'vehicleCount',
        })}
        onClick={() => {
          handleClick('vehicleCount');
        }}
      >
        按车次
      </div>
      <div
        className={classNames({
          [styles.last5Days]: true,
          [styles.selected]: sortType === 'weight',
        })}
        onClick={() => {
          handleClick('weight');
        }}
      >
        按货量
      </div>
    </>
  );
}
// 承运商运力情况操作
function CarrierAction(props: any) {
  const [deptList, setDeptList] = useState([]); //组织&部门列表
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  // 获取当前登录人对应角色大区列表
  const getUserRegionList = () => {
    getOwnRoleRegionList().then((res: any) => {
      if (res.code == 200) {
        setDeptList(res.data || []);
        setCurrentDept(res.data.length ? res.data[0].deptId : '');
      }
    });
  };
  return (
    <div className={styles.carrierSelect}>
      <Select style={{ width: '100%' }} value={currentDept}>
        {Array.isArray(deptList)
          ? deptList.map((item) => {
              return (
                <Option key={item.deptId} value={item.deptId}>
                  {item.deptName}{' '}
                </Option>
              );
            })
          : ''}
      </Select>
    </div>
  );
}
