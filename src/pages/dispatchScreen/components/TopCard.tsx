/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-25 18:21:53
 * @LastEditTime: 2024-05-10 14:55:45
 */
import React from 'react';
import styles from '../index.less';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth } from '@/utils/utils';

export default function TopCard(props: any) {
  const { title, number, icon, color } = props;
  const formatNumber = (num: number) => {
    if (num > 10000) {
      return `${(num / 10000).toFixed(2)}`;
    } else {
      return num;
    }
  };
  const new_number = formatNumber(number);
  return (
    <Space className={styles.contentTopCard}>
      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div className={styles.topCardRight}>
        <div className={styles.topCardRightLabel}>{title}</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(new_number) || new_number}
          {number > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
    </Space>
  );
}
