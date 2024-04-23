/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-04-23 09:27:45
 */
import React from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
import { Select } from 'antd';
export default function BoxHeader(props: any) {
  const Component = {
    异常告警: <AbnormalAction />,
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
  return (
    <>
      <div className={styles.shishi}>实时</div>
      <div className={styles.last5Days}>近5天</div>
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
