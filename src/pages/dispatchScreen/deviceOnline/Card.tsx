/*
 * @fileTile:
 * @Description:设备在线情况-卡片
 * @Autor: zsf
 * @Date: 2024-04-19 13:16:22
 * @LastEditTime: 2024-04-19 14:44:11
 */
import React from 'react';
import styles from '../index.less';
import { IMAGE_PATH } from '@/utils/common';

interface cardProps {
  /** 图标 */
  icon: string;
  /** 标题 */
  title: string;
  /** 总数 */
  total: number;
  /** 在线数 */
  online: number;
}
const Card: React.FC<cardProps> = ({ icon, title, total, online }) => {
  return (
    <div className={styles.cardWarp}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <img src={`${IMAGE_PATH}/screen/${icon}`} />
        </div>
        <div className={styles.cardHeaderRight}>{title}</div>
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardBodyItem}>
          <div className={styles.cardBodyItemIcon}>
            <img src={`${IMAGE_PATH}/screen/shebei03.png`} />
          </div>
          <span className={styles.cardBodyItemLabel}>总数</span>
          <span className={styles.cardBodyItemValue1}>{total}</span>
        </div>
        <div className={styles.cardBodyItem}>
          <div className={styles.cardBodyItemIcon}>
            <img src={`${IMAGE_PATH}/screen/shebei04.png`} />
          </div>
          <span className={styles.cardBodyItemLabel}>在线数</span>
          <span className={styles.cardBodyItemValue2}>{online}</span>
        </div>
      </div>
    </div>
  );
};
export default Card;
