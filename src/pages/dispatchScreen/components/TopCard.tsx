/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-25 18:21:53
 * @LastEditTime: 2024-07-08 15:31:46
 */
import React from 'react';
import styles from './topCard.less';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth, formatNumber } from '@/utils/utils';
import classNames from 'classnames';
import CustomIcon from '@/utils/CustomIcon';

export default function TopCard(props: any) {
  const { title, number, icon, color, isManager } = props;

  const new_number = formatNumber(number);
  return (
    <Space
      className={classNames(
        {
          [styles.contentTopCardLarge]: isManager,
          [styles.contentTopCardSmall]: !isManager,
        },
        styles.contentTopCard,
      )}
    >
      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div className={styles.topCardRight}>
        <div className={styles.topCardRightLabel}>{title}</div>
        <div className={styles.topCardRightValue} style={{ color: isManager ? '#EFB440' : color }}>
          {money2Thousandth(new_number) || new_number}
          {number > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
    </Space>
  );
}
