/*
 * @fileTile: 
 * @Description: 线路/班次准点率
 * @Autor: zsf
 * @Date: 2024-05-07 13:54:26
 * @LastEditTime: 2024-05-07 13:54:30
 */
import React from 'react'
import BoxHeader from '../components/BoxHeader';
import { Space, Progress, Row, Col } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import GaugeChart from '../components/GaugeChart';
import styles from '../feed/index.less';
export default function RouteRightRate() {
    const dataList = [
        {
          name: '顺丰物流',
          value: 9.34,
        },
        {
          name: '中通物流',
          value: 9.34,
        },
        {
          name: '飞驰物流',
          value: 9.34,
        },
        {
          name: '运满满物流',
          value: 9.34,
        },
        {
          name: '德邦物流',
          value: 9.34,
        },
        {
          name: '申通物流',
          value: 9.34,
        },
        {
          name: '极兔物流',
          value: 9.34,
        },
      ];
  return (
    <div className={styles.feedLeftTopContent}>
    <BoxHeader title="线路&班次准点率" />
    <div className={styles.transportationCostTitle}>
      <Row className={styles.rateLostHaulageProgress}>
        <Col span={4} className={styles.rateLostHaulageLabel}>总准点率</Col>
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
      {dataList.map((item) => {
        return <GaugeChart key={item} data={item} fromColor='#00FFFF' toColor='#11E2C6' color='#00FFA1'/>;
      })}
    </div>
  </div>
  )
}
