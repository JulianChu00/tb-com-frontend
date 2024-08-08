/*
 * @fileTile:
 * @Description: 总途亡率
 * @Autor: zsf
 * @Date: 2024-05-07 10:12:23
 * @LastEditTime: 2024-08-08 16:43:11
 */
import React from 'react';
import BoxHeader from '../components/BoxHeader';
import { Col, Progress, Row, Space } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ClassificationBarChart from '../components/ClassificationBarChart';
import styles from '../feed/index.less';
import _ from 'lodash';
import { Loading } from '@/components/Loading';
import NoData from '../components/NoData';
export default function RoadFatalityRate(props: any) {
  const { transDeathRateList, loading } = props;
  const radioM = _.get(transDeathRateList, 'total.radioM', 0);
  const radioY = _.get(transDeathRateList, 'total.radioY', 0);
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="总途亡率" />
      {transDeathRateList?.total.radio ? (
        <div className={styles.transportationCostTitle}>
          <Row className={styles.rateLostHaulageProgress}>
            <Col span={4} className={styles.rateLostHaulageLabel}>
              总途亡率
            </Col>
            <Col span={15}>
              <Progress
                percent={transDeathRateList?.total.radio}
                showInfo={false}
                strokeWidth={6}
                strokeColor="#07EEFF"
                trailColor="rgba(255,255,255,0.1)"
              />
            </Col>
            <Col span={5} className={styles.rateLostHaulageValue}>
              {transDeathRateList?.total.radio || 0}%
            </Col>
          </Row>
          <div className={styles.cardBottom}>
            <div>
              <span className={styles.bottomLabel}>环比 </span>
              <span className={styles.numberNormal}>{transDeathRateList?.total.cntM}</span>
              <span className={radioM > 0 ? styles.numberUp : styles.numberDown}>
                {radioM > 0 ? '+' : ''}
                {radioM}
                {radioM > 0 ? <ArrowUpOutlined /> : radioM < 0 ? <ArrowDownOutlined /> : ''}
              </span>
            </div>
            <div>
              <span className={styles.bottomLabel}>同比 </span>
              <span className={styles.numberNormal}>{transDeathRateList?.total.cntY}</span>
              <span className={radioY > 0 ? styles.numberUp : styles.numberDown}>
                {radioY > 0 ? '+' : ''}
                {radioY}
                {radioY > 0 ? <ArrowUpOutlined /> : radioY < 0 ? <ArrowDownOutlined /> : ''}
              </span>
            </div>
          </div>
        </div>
      ) : (
        ''
      )}
      {transDeathRateList?.total.radio ? (
        <div className={styles.transportationCostContent}>
          <Loading show={loading} tip="加载中" />
          <ClassificationBarChart dataList={transDeathRateList?.list || []} type="death" />
        </div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
