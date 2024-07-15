/*
 * @fileTile:
 * @Description: 时效跟踪&耗时分析
 * @Autor: zsf
 * @Date: 2024-07-12 14:49:38
 * @LastEditTime: 2024-07-15 13:58:58
 */
import React, { useState } from 'react';
import styles from './food.less';
import BoxHeader from '../components/BoxHeader';
import moment from 'moment';
import { Pagination } from 'antd';
const columns = [
  {
    title: '装运单',
    width: '20%',
  },
  {
    title: '车牌号',
    width: '11%',
  },
  {
    title: '车型',
    width: '17%',
  },
  {
    title: '客户姓名',
    width: '22%',
  },
  {
    title: '签收地址',
    width: '30%',
  },
];
export default function AgingTracking() {
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区

  const dataList = [
    {
      name: '经销商下单时间',
      time: '2022-02-02 12:23:23',
      interval: '1小时',
    },
    {
      name: 'MES装车单据时间',
      time: '2022-02-02 12:23:23',
      interval: '2小时',
    },
    {
      name: '进厂时间',
      time: '2022-02-02 12:23:23',
      interval: '3小时',
    },
  ];
  const queryData = () => {};
  return (
    <div className={styles.agingTrackingIndex}>
      <BoxHeader
        title="时效跟踪&耗时分析"
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
      <div className={styles.listCardWarp}>
        <div className={styles.listCardBox}>
          <div className={`${styles.border_corner} ${styles.border_corner_left_top}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_right_top}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_left_bottom}`}></div>
          <div className={`${styles.border_corner} ${styles.border_corner_right_bottom}`}></div>
          <div className={styles.leftOrderContent}>
            <div className={styles.leftHeader}>SAP销售单号：12232232</div>
            <div className={styles.leftRowTH}>
              {columns.map((item) => {
                return (
                  <div style={{ width: item.width }} key={item.title}>
                    {item.title}
                  </div>
                );
              })}
            </div>
            <div className={styles.leftRowTr}>
              <div style={{ width: '20%' }}>1007ZH2406070002</div>
              <div style={{ width: '11%' }}>苏A34531</div>
              <div style={{ width: '17%' }}>4.2米冷藏/恒温车</div>
              <div style={{ width: '22%' }}>江苏南京食品有限公司打虎上山</div>
              <div style={{ width: '30%' }}>安徽省合肥市滨湖区皖江大道山山水水110号</div>
            </div>
          </div>
          <div className={styles.rightOrderContent}>
            {dataList.map((item, index) => {
              return (
                <div key={item.name} className={styles.nodeCard}>
                  <div className={styles.nodeConetent}>
                    <div className={styles.nodeCircle}></div>
                    <div className={styles.nodeName}>{item.name}</div>
                    <div className={styles.nodeTime}>
                      {moment(item.time).format('YYYY-MM-DD')}
                      <br />
                      {moment(item.time).format('HH-mm-ss')}
                    </div>
                  </div>
                  {/*  最后一个数据不需要箭头指向线*/}
                  {index === dataList.length - 1 ? (
                    ''
                  ) : (
                    <div className={styles.intervalLine}>
                      <div className={styles.intervalNum}>{item.interval}</div>
                      <div className={styles.intervalNumLine}></div>
                      <div className={styles.intervalArrow}></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <Pagination size="small" defaultCurrent={6} total={500} className={styles.paginationWarp} />
    </div>
  );
}
