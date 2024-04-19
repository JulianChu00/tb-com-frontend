/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-04-19 09:26:06
 */
import React from 'react';
import styles from './index.less';
import { DatePicker } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
const { RangePicker } = DatePicker;

export default function Index() {
  return (
    <div className={styles.screenWarp}>
      <div className={styles.screenWarpHeader}>
        <div className={styles.headerLeftWarp}>
          <div>2024年05月23日 15:34</div>
          <div className={styles.leftWarpDate}> <RangePicker /></div>
          <div><ReloadOutlined /></div>
        </div>
      </div>
      <div className={styles.screenWarpContent}>
            <div className={styles.screenContentLeft}>
              <div className={styles.leftBoxWarp}>left1</div>
              <div className={styles.leftBoxWarp}>left2</div>
              <div className={styles.leftBoxWarp}>left3</div>
            </div>
            <div className={styles.screenContentCenter}>
                <div className={styles.contentTop}>
                    <div className={styles.contentTopCard}>top1</div>
                    <div className={styles.contentTopCard}>top2</div>
                    <div className={styles.contentTopCard}>top3</div>
                </div>
                <div className={styles.contentBottom}>bottom</div>
            </div>
            <div className={styles.screenContentRight}>
              <div className={styles.rightBoxWarp}>right1</div>
              <div className={styles.rightBoxWarp}>right1</div>
              <div className={styles.rightBoxWarp}>right1</div>
            </div>
      </div>
    </div>
  );
}
