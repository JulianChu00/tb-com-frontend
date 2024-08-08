import React from 'react';
import styles from './nodata.less';
import { IMAGE_PATH } from '@/utils/common';
export default function NoData() {
  return (
    <div className={styles.nodataBox}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
