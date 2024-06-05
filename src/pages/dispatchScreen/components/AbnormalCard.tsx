/*
 * @fileTile:
 * @Description:异常告警卡片
 * @Autor: zsf
 * @Date: 2024-04-22 11:10:39
 * @LastEditTime: 2024-05-11 10:36:28
 */
import React from 'react';
import { IMAGE_PATH } from '@/utils/common';
import styles from '../index.less';
import { Space } from 'antd';
import classNames from 'classnames';
import CustomIcon from '@/utils/CustomIcon';

export default function AbnormalCardOne(props: any) {
  const { title, icon, color, setAbnormalModalVisible, data } = props;
  return (
    <div
      className={classNames({
        [styles.abnormalCardOne]: true,
        [styles.mgR]: ['设备离线', '异常停车', '路线偏移'].includes(title),
      })}
    >
      <Space
        className={styles.abnormalCardOneTop}
        size={['设备离线', '温度异常'].includes(title) ? 'large' : 'small'}
      >
        <div>
          <img className={styles.cardIcon} src={`${IMAGE_PATH}/screen/${icon}`} />
        </div>
        <div className={styles.cardRight}>
          <div className={styles.cardTitle}>{title}</div>
          <div className={styles.cardNumber} style={{ color: color }}>
            {data.cntRealTime || 0}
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
          <span className={data.radioM > 0 ? styles.numberUp : styles.numberDown}>
            {data.radioM > 0 ? '+' : ''} {data.radioM}
            <CustomIcon
              type={data.radioM == 0 ? '' : data.radioM > 0 ? 'icon-up' : 'icon-Down'}
              style={{ transform: data.radioM > 0 ? 'rotate(180deg)' : 'rotate(0deg)' }}
            />
          </span>
        </div>
        <div>
          <span className={styles.bottomLabel}>同比</span>
          <span className={data.radioY > 0 ? styles.numberUp : styles.numberDown}>
            {data.radioY > 0 ? '+' : ''}
            {data.radioY}
            <CustomIcon
              type={data.radioY == 0 ? '' : data.radioY > 0 ? 'icon-up' : 'icon-Down'}
              style={{ transform: data.radioY > 0 ? 'rotate(180deg)' : 'rotate(0deg)' }}
            />
          </span>
        </div>
      </Space>
    </div>
  );
}
