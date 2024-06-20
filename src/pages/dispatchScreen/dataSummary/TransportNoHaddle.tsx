/*
 * @fileTile:
 * @Description: 运单处理
 * @Autor: zsf
 * @Date: 2024-06-14 11:23:32
 * @LastEditTime: 2024-06-20 15:58:44
 */
import React from 'react';
import styles from './dataSummary.less';
import CustomIcon from '@/utils/CustomIcon';
import { Avatar, Space } from 'antd';

export default function TransportNoHaddle(props: any) {
  const { setShowPigTransport, showPigTransport } = props;
  return (
    <div className={styles.transportNoHaddle} style={{ height: showPigTransport ? '100%' : 270 }}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>运单处理</div>
        <div
          className={styles.rightAction}
          onClick={() => {
            setShowPigTransport(() => !showPigTransport);
          }}
        >
          {showPigTransport ? '收起' : '展开'}
          <CustomIcon type="icon-zhankai" />
        </div>
      </div>
      <div className={styles.contentBox}>
        <div className={styles.driverBillBox}>
          <div className={`${styles.border_corner} ${styles.border_corner_left_top}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_right_top}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_left_bottom}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_right_bottom}`}></div>
          <div className={styles.contentBoxHeader}>
            <Space className={styles.leftText}>
              <CustomIcon type="icon-lujing" />
              司机运单处理
            </Space>
            <div>
              <span>运单总数：</span>
              <span className={styles.rightNum}>290</span>
            </div>
          </div>
          <div className={styles.contentBoxFooter}>
            <div>
              <div>待接单/发车</div>
              <div className={styles.contentBoxFooterNum}>23</div>
            </div>
            <div>
              <div>运输中</div>
              <div className={styles.contentBoxFooterNum}>23</div>
            </div>
            <div>
              <div>运输完成</div>
              <div className={styles.contentBoxFooterNum}>23</div>
            </div>
            <div>
              <div>数据上传</div>
              <div className={styles.contentBoxFooterNum}>23</div>
            </div>
          </div>
        </div>
        <div className={styles.contentBoxBody}>
          <BoxCard />
          <BoxCard />
        </div>
      </div>
    </div>
  );
}
function BoxCard() {
  return (
    <div className={styles.boxBodyCard}>
      <div className={styles.contentBoxHeader}>
        <Space className={styles.leftText}>
          <Avatar
            size="small"
            src="https://zos.alipayobjects.com/rmsportal/ODTLcjxAfvqbxHnVXCYX.png"
          />
          张三
        </Space>
        <div style={{ color: '#00C8FF' }}>
          <span>订单总数：</span>
          <span className={styles.rightNum}>290</span>
        </div>
      </div>
      <div className={styles.contentBoxFooter}>
        <div>
          <div className={styles.cardMiniText}>新增订单</div>
          <div>23</div>
        </div>
        <div>
          <div className={styles.cardMiniText}>调度派车</div>
          <div>23</div>
        </div>
        <div>
          <div className={styles.cardMiniText}>结算确认</div>
          <div>23</div>
        </div>
      </div>
    </div>
  );
}
