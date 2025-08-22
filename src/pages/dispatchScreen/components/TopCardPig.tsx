/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-06-14 16:38:55
 * @LastEditTime: 2024-06-28 13:36:33
 */
import React from 'react';
import styles from './topCard.less';

import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth, formatNumber } from '@/utils/utils';
export default function TopCardPig(props) {
  // useEffect(() => {}, []);
  const { weightPig, icon, color, numPig } = props;
  const new_number = formatNumber(weightPig);
  const new_number2 = formatNumber(numPig);

  return (
    <Space className={styles.contentTopCardPig} size="large">
      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div>
        <div className={styles.topCardRightLabel}>总货量(吨)</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(new_number) || new_number}
          {weightPig > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
      <div className={styles.topCardLine}></div>
      <div>
        <div className={styles.topCardRightLabel}>总头数</div>
        <div className={styles.topCardRightValue} style={{ color: color }}>
          {money2Thousandth(new_number2) || new_number2}
          {numPig > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
    </Space>
  );
}
