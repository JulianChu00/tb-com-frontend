/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-25 18:21:53
 * @LastEditTime: 2024-04-27 08:42:49
 */
import React from 'react';
import styles from '../index.less';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth } from '@/utils/utils';

export default function TopCard(props: any) {
  const { title, number, icon, color } = props;
  return (
    <Space className={styles.contentTopCard} size="large">
      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div className={styles.topCardRight}>
        <div className={styles.topCardRightLabel}>{title}</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(number) || number}
        </div>
      </div>
    </Space>
  );
}
