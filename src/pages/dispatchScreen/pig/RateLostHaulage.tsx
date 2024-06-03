/*
 * @fileTile:
 * @Description: 总途损率
 * @Autor: zsf
 * @Date: 2024-05-07 10:18:19
 * @LastEditTime: 2024-06-03 14:35:03
 */
import React from 'react';
import _ from 'lodash';
import BoxHeader from '../components/BoxHeader';
import { Space, Progress, Row, Col } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import GaugeChart from '../components/GaugeChart';
import styles from '../feed/index.less';
import { Loading } from '@/components/Loading';
export default function RateLostHaulage(props: any) {
  const { transLossRateList, loading, activeTab } = props;
  const dataList = transLossRateList?.list || [];

  const totalRadio = _.get(transLossRateList, 'total.radio', 0);
  const radioM = _.get(transLossRateList, 'total.radioM', 0);
  const radioY = _.get(transLossRateList, 'total.radioY', 0);
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="总途损率" />
      {activeTab === 'food' ? (
        <div className={styles.feedLeftTopWarpNodata}>敬请期待</div>
      ) : (
        <>
          <div className={styles.transportationCostTitle}>
            <Row className={styles.rateLostHaulageProgress}>
              <Col span={4} className={styles.rateLostHaulageLabel}>
                总途损率
              </Col>
              <Col span={15}>
                <Progress
                  percent={totalRadio}
                  showInfo={false}
                  strokeWidth={6}
                  strokeColor="#07EEFF"
                  trailColor="rgba(255,255,255,0.1)"
                />
              </Col>
              <Col span={5} className={styles.rateLostHaulageValue}>
                {totalRadio}
                {totalRadio > 0 ? '%' : ''}
              </Col>
            </Row>
            <div className={styles.cardBottom}>
              <div>
                <span className={styles.bottomLabel}>环比 </span>
                <span className={styles.numberNormal}>
                  {_.get(transLossRateList, 'total.diffvalueM', 0)}
                </span>
                <span className={styles.numberUp}>
                  {radioM > 0 ? '+' : ''}
                  {radioM}
                  {radioM > 0 ? <ArrowUpOutlined /> : radioM < 0 ? <ArrowDownOutlined /> : ''}
                </span>
              </div>
              <div>
                <span className={styles.bottomLabel}>同比 </span>
                <span className={styles.numberNormal}>
                  {_.get(transLossRateList, 'total.diffvalueY', 0)}
                </span>
                <span className={styles.numberDown}>
                  {radioY > 0 ? '+' : ''}
                  {radioY}
                  {radioY > 0 ? <ArrowUpOutlined /> : radioY < 0 ? <ArrowDownOutlined /> : ''}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.transportationCostContent}>
            <Loading show={loading} tip="加载中" />
            {dataList.map((item) => {
              return (
                <GaugeChart
                  key={item}
                  data={item}
                  fromColor="rgba(255, 163, 50, 0.2)"
                  toColor="rgba(255, 163, 50, 1)"
                  color="#FFA332"
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
