/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 10:25:57
 * @LastEditTime: 2023-05-25 08:44:55
 */
/*
 * @fileTile:
 * @Description: 轨迹回放面板
 * @Autor: zsf
 * @Date: 2023-04-26 14:12:58
 * @LastEditTime: 2023-04-27 11:24:32
 */

import React, { useState, useRef } from 'react';
import { Radio, Space, Button, message } from 'antd';
import styles from '../mapdetail.less';
import classNames from 'classnames';
import { IMAGE_PATH } from '@/utils/common';
import { getGpsParams, setGpsParams } from '@/utils/session';

const timeObj = {
  0.5: 2000,
  1: 1000,
  2: 500,
};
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
let timeOut;
export default function TrackPlayback(props: any) {
  const line = useRef(null);
  const inner = useRef(null);

  const { setPlayTime, handlePlay, playState, playTime, queryParams, mapDetail } = props;
  const [btnStatus, setBtnStatus] = useState('');
  const [speed, setSpeed] = useState(1);
  const [sliderStep, setStep] = useState(0);
  //  切换播放状态
  const handleChangeStatus = (value: string) => {
    setBtnStatus(value);
    handlePlay(value);
    if (value === btnStatus && !sliderStep) return; //禁止点击同一个按钮
    if (value === 'stop') {
      clearTimeout(timeOut);
    } else {
      handlePlaySlider(value);
    }
  };
  // 设置速度
  const handleChange = (val: number) => {
    if (val === sliderStep) return;
    setSpeed(val);
    setPlayTime(20 / val);
    setStep(0);
  };
  // 自动填入到运输单详情页
  const handleInput = () => {
    const gpsParams = getGpsParams();
    const { type } = gpsParams;
    localStorage.setItem(type, mapDetail.mileage);
    message.success('自动填入成功');
  };

  const handlePlaySlider = (value: string) => {
    // 清楚定时器
    clearTimeout(timeOut);
    const wrapWidth = line.current.clientWidth;
    const innerWidth = inner.current.clientWidth;
    const sliderItem = wrapWidth / (20 / speed);
    const data = value === 'continue' ? wrapWidth : wrapWidth - sliderItem;
    if (innerWidth < data) {
      setStep((v) => v + 1);
      timeOut = setTimeout(() => {
        handlePlaySlider(value);
      }, 1000);
    } else {
      clearTimeout(timeOut);
      setBtnStatus('');
    }
  };
  // 进度条每一秒前进的距离
  const sliderItem = 500 / (20 / speed);
  return (
    <div className={styles.track_panel}>
      <div className={styles.left}>
        <Space>
          <span>总里程：{mapDetail?.mileage || 0}KM</span>
          <Button type="primary" onClick={handleInput} size="small">
            自动填入
          </Button>
        </Space>
        <div>起点：{queryParams.startPoint}</div>
        <div>终点：{queryParams.endPoint}</div>
      </div>
      <div className={styles.right}>
        <div>轨迹回放</div>
        <div className={styles.play}>
          <span className={styles.lineWrap} ref={line}>
            <span
              className={styles.lineInner}
              ref={inner}
              style={{ width: sliderItem * sliderStep, transition: '1s linear' }}
            >
              <div className={styles.lineDot}>
                <img src={`${IMAGE_PATH}/car1.png`} />
              </div>
            </span>
          </span>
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
                  if (mapDetail && mapDetail.mileage) {
                    handleChangeStatus(it.value);
                  }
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
