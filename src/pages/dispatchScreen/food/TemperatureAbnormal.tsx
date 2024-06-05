/*
 * @fileTile:
 * @Description: 设备&温度异常
 * @Autor: zsf
 * @Date: 2024-05-07 14:01:47
 * @LastEditTime: 2024-06-03 14:31:50
 */
import React from 'react';
import styles from '../feed/index.less';
import BoxHeader from '../components/BoxHeader';
import { Col, Progress, Row,  } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ClassificationBarChart from '../components/ClassificationBarChart';

export default function TemperatureAbnormal(props:any) {
  const {transDeathRateList,activeTab}=props;
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="设备&温度异常" />
      {
        activeTab==='food'?<div className={styles.feedLeftTopWarpNodata}>敬请期待</div>:
        <>
          <div className={styles.transportationCostTitle}>
        <Row className={styles.rateLostHaulageProgress}>
          <Col span={4} className={styles.rateLostHaulageLabel}>
            总异常率
          </Col>
          <Col span={15}>
            <Progress
              percent={0}
              showInfo={false}
              strokeWidth={6}
              strokeColor="#07EEFF"
              trailColor="rgba(255,255,255,0.1)"
            />
          </Col>
          <Col span={5} className={styles.rateLostHaulageValue}>
            0
          </Col>
        </Row>
        <div className={styles.cardBottom}>
          <div>
            <span className={styles.bottomLabel}>环比 </span>
            <span className={styles.numberNormal}>0</span>
            <span className={styles.numberUp}>
              0
              <ArrowUpOutlined />
            </span>
          </div>
          <div>
            <span className={styles.bottomLabel}>同比 </span>
            <span className={styles.numberNormal}>0</span>
            <span className={styles.numberDown}>
              0
              <ArrowDownOutlined />
            </span>
          </div>
        </div>
      </div>
      <div className={styles.transportationCostContent}>
        <ClassificationBarChart  dataList={transDeathRateList?.list || []} type='temp'/>
      </div>
        </>
      }
    
    </div>
  );
}
