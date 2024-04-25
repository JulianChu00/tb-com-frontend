/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-04-25 10:50:41
 */
import React, { useState } from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
import { Select } from 'antd';
import classNames from 'classnames';

export default function BoxHeader(props: any) {
  const { queryData } = props;
  const Component = {
    异常告警: <AbnormalAction queryData={queryData} />,
    '路线/班次跟踪': <RouteAction />,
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
  return (
    <>
      <div className={styles.shishi}>按车次</div>
      <div className={styles.last5Days}>按货量</div>
    </>
  );
}
// 承运商运力情况操作
function CarrierAction(props: any) {
  return (
    <div className={styles.carrierSelect}>
      <Select
        style={{ width: '100%' }}
        options={[
          {
            value: 'jack',
            label: 'Jack',
          },
          {
            value: 'lucy',
            label: 'Lucy',
          },
        ]}
      />
    </div>
  );
}
