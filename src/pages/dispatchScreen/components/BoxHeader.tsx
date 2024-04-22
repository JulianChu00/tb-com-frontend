/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-04-19 11:16:37
 */
import React from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
export default function BoxHeader(props: any) {
  const { title } = props;
  return (
    <div className={styles.headerBoxWarp}>
      <div className={styles.boxIconWarp}>
        <img src={`${IMAGE_PATH}/screen/headerIcon.png`} />
      </div>
      <div>{title}</div>
    </div>
  );
}
