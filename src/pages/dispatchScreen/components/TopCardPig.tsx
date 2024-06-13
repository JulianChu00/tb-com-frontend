import React from 'react';
import styles from '../index.less';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth, formatNumber } from '@/utils/utils';
export default function TopCardPig(props) {
  const { number, icon, color } = props;
  const new_number = formatNumber(number);

  return (
    <Space className={styles.contentTopCardPig} size="large">
      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div>
        <div className={styles.topCardRightLabel}>总货量(吨)</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(new_number) || new_number}
          {number > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
      <div className={styles.topCardLine}></div>
      <div>
        <div className={styles.topCardRightLabel}>总头数</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(new_number) || new_number}
          {number > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
    </Space>
  );
}
