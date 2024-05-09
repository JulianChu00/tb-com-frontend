/*
 * @fileTile:
 * @Description:异常告警卡片
 * @Autor: zsf
 * @Date: 2024-04-22 11:10:39
 * @LastEditTime: 2024-05-09 09:41:38
 */
import React from 'react';
import { IMAGE_PATH } from '@/utils/common';
import styles from '../index.less';
import { Space } from 'antd';
import classNames from 'classnames';

import { ArrowDownOutlined, ArrowUpOutlined, EyeOutlined } from '@ant-design/icons';

export default function AbnormalCardOne(props: any) {
  const { title, icon, number, color,setAbnormalModalVisible } = props;
  return (
    <div
      className={classNames({
        [styles.abnormalCardOne]: true,
        [styles.mgR]: ['设备离线', '异常停车', '路线偏移'].includes(title),
      })}
      onClick={()=>{setAbnormalModalVisible(true)}}
    >
      <Space className={styles.abnormalCardOneTop} size={ ['设备离线', '温度异常'].includes(title)?'large':"small"}>
        <div>
          <img className={styles.cardIcon} src={`${IMAGE_PATH}/screen/${icon}`} />
        </div>
        <div>
          <div className={styles.cardTitle}>{title}</div>
          <div className={styles.cardNumber} style={{ color: color }}>
            {number}
          </div>
        </div>
        {/* <div className={styles.eyeIcon}>
          <EyeOutlined />
        </div> */}
      </Space>
      <Space
         className={classNames({
          [styles.abnormalCardOneBottom]: true,
          [styles.abnormalCardOneBottomFont]: ['时效异常', '异常停车', '路线偏移'].includes(title),
        })}
      >
        <div>
          <span className={styles.bottomLabel}>环比</span>
          <span className={styles.numberUp}>
            +12%
            <ArrowUpOutlined />
          </span>
        </div>
        <div>
          <span className={styles.bottomLabel}>同比</span>
          <span className={styles.numberDown}>
            -12%
            <ArrowDownOutlined />
          </span>
        </div>
      </Space>
    </div>
  );
}
