/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 13:13:12
 * @LastEditTime: 2024-04-18 14:39:47
 */
import React from 'react';
import styles from './index.less';

export default function Index() {
  return (
    <div className={styles.screenWarp}>
      <div className={styles.screenWarpHeader}>顶部</div>
      <div className={styles.screenWarpContent}>
            <div className={styles.screenContentLeft}>左</div>
            <div className={styles.screenContentCenter}>
                <div className={styles.contentTop}>
                    <div className={styles.contentTopCard}>1</div>
                    <div className={styles.contentTopCard}>2</div>
                    <div className={styles.contentTopCard}>3</div>
                </div>
            </div>
            <div className={styles.screenContentRight}>右</div>
      </div>
    </div>
  );
}
