/*
 * @fileTile:
 * @Description: 总途亡率
 * @Autor: zsf
 * @Date: 2024-05-07 10:12:23
 * @LastEditTime: 2024-05-07 13:47:59
 */
import React from 'react';
import BoxHeader from '../components/BoxHeader';
import { Col, Progress, Row, Space } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ClassificationBarChart from '../components/ClassificationBarChart';
import styles from '../feed/index.less';


export default function RoadFatalityRate() {
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="总途亡率" />
      <div className={styles.transportationCostTitle}>
      <Row className={styles.rateLostHaulageProgress}>
          <Col span={4} className={styles.rateLostHaulageLabel}>总途亡率</Col>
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
        <ClassificationBarChart />
      </div>
    </div>
  );
}
