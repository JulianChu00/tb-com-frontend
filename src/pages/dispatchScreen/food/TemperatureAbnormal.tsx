/*
 * @fileTile:
 * @Description: 温度异常
 * @Autor: zsf
 * @Date: 2024-05-07 14:01:47
 * @LastEditTime: 2024-05-31 16:23:37
 */
import React from 'react';
import styles from '../feed/index.less';
import BoxHeader from '../components/BoxHeader';
import { Col, Progress, Row,  } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ClassificationBarChart from '../components/ClassificationBarChart';

export default function TemperatureAbnormal(props:any) {
  const {transDeathRateList}=props;
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="设备&温度异常" />
      <div className={styles.transportationCostTitle}>
        <Row className={styles.rateLostHaulageProgress}>
          <Col span={4} className={styles.rateLostHaulageLabel}>
            总异常率
          </Col>
          <Col span={15}>
            <Progress
              percent={30}
              showInfo={false}
              strokeWidth={6}
              strokeColor="#07EEFF"
              trailColor="rgba(255,255,255,0.1)"
            />
          </Col>
          <Col span={5} className={styles.rateLostHaulageValue}>
            0.38%
          </Col>
        </Row>
        <div className={styles.cardBottom}>
          <div>
            <span className={styles.bottomLabel}>环比 </span>
            <span className={styles.numberNormal}>1234.34</span>
            <span className={styles.numberUp}>
              +12%
              <ArrowUpOutlined />
            </span>
          </div>
          <div>
            <span className={styles.bottomLabel}>同比 </span>
            <span className={styles.numberNormal}>3456.23</span>
            <span className={styles.numberDown}>
              -12%
              <ArrowDownOutlined />
            </span>
          </div>
        </div>
      </div>
      <div className={styles.transportationCostContent}>
        <ClassificationBarChart  dataList={transDeathRateList?.list || []}/>
      </div>
    </div>
  );
}
