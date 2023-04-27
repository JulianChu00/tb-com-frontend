/*
 * @fileTile:
 * @Description: 轨迹回放面板
 * @Autor: zsf
 * @Date: 2023-04-26 14:12:58
 * @LastEditTime: 2023-04-27 10:15:07
 */

import React, { useState } from 'react';
import { Radio, Space, Button } from 'antd';
import styles from '../mapdetail.less';
import classNames from 'classnames';
import { IMAGE_PATH } from '@/utils/common';

const btnOption = [
  {
    value: 'start',
    label: '开始播放',
  },
  {
    value: 'stop',
    label: '暂停',
  },
  {
    value: 'continue',
    label: '继续播放',
  },
];
export default function TrackPlayback(props: any) {
  const { setPlayTime, handlePlay, playState, playTime } = props;
  const [btnStatus, setBtnStatus] = useState('');
  const [speed, setSpeed] = useState(1);
//  切换播放状态
  const handleChangeStatus = (value: string) => {
    setBtnStatus(value);
    handlePlay(value);
  };
  // 设置速度
  const handleChange = (val: number) => {
    setSpeed(val);
    setPlayTime(20 / val);
  };
  return (
    <div className={styles.track_panel}>
      <div className={styles.left}>
        <div>总里程：111KM</div>
        <div>起点：2222</div>
        <div>终点：22222</div>
      </div>
      <div className={styles.right}>
        <div>轨迹回放</div>
        <div className={styles.right_slider}>
          <div
            className={styles.slider_content}
            style={{ width: playState == 'start' ? 500 : 0, transition: `all ${playTime}s` }}
          ></div>
          <div className={styles.car_img}>
            <img src={`${IMAGE_PATH}/car1.png`} />
          </div>
        </div>
        <div>
          <Radio.Group
            value={speed}
            onChange={(e) => {
              handleChange(e.target.value);
            }}
          >
            <Radio value={0.5}>慢速</Radio>
            <Radio value={1}>正常</Radio>
            <Radio value={2}>快速</Radio>
          </Radio.Group>
        </div>
        <Space>
          {btnOption.map((it, index) => {
            return (
              <div
                key={index}
                className={classNames({
                  [styles.play_btn]: true,
                  [styles.select_btn]: it.value === btnStatus,
                })}
                onClick={() => {
                  handleChangeStatus(it.value);
                }}
              >
                {it.label}
              </div>
            );
          })}
        </Space>
      </div>
    </div>
  );
}
