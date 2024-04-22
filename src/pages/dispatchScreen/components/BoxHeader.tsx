/*
 * @fileTile:
 * @Description: 盒子标题
 * @Autor: zsf
 * @Date: 2024-04-19 10:47:03
 * @LastEditTime: 2024-04-22 10:57:28
 */
import React from 'react';
import styles from './boxHeader.less';
import { IMAGE_PATH } from '@/utils/common';
export default function BoxHeader(props: any) {
  const Component={
    '异常告警': <AbnormalAction />
  }
  const { title } = props;
  return (
    <div className={styles.headerBoxWarp}>
      <div className={styles.boxIconWarp}>
        <img src={`${IMAGE_PATH}/screen/headerIcon.png`} />
      </div>
      <div>{title}</div>
     {
      Component[title]
     }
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
