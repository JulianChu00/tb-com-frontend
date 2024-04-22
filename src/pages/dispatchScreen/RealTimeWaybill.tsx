/*
 * @fileTile:
 * @Description:实时运单数据
 * @Autor: zsf
 * @Date: 2024-04-22 13:56:51
 * @LastEditTime: 2024-04-22 15:22:15
 */
import React, { useRef, useState, useEffect } from 'react';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space } from 'antd';

const columns = [
  {
    title: '车牌',
    width: '20%',
  },
  {
    title: '货物',
    width: '15%',
  },
  {
    title: '客户',
    width: '15%',
  },
  {
    title: '目的地',
    width: '20%',
  },
  {
    title: '状态',
    width: '10%',
  },
  {
    title: '时间',
    width: '20%',
  },
];
const dataList = [
  {
    cp: '苏A67HA4',
    hw: '猪只',
    kh: '王丹1',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹2',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹3',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹4',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹5',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹6',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹7',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹8',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹9',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹10',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹11',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹12',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹13',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹14',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '猪只',
    kh: '张丹15',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
];
let Timer;
export default function RealTimeWaybill() {
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  useEffect(() => {
    // dataContentDomRef.current.onmouseover = () => {
    //   clearInterval(Timer);
    // };
    // dataContentDomRef.current.onmouseout = () => {
    //   Timer = setInterval(animation, 50);
    // };
    // Timer = setInterval(animation, 50);
  }, []);
  const animation = () => {
    if (dataContentDomRef && content1Dom) {
      if (dataContentDomRef.current.scrollTop >= content1Dom.current.offsetHeight) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };

  return (
    <div className={styles.realTimeBill}>
      <BoxHeader />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item) => (
            <div style={{ width: item.width }}>{item.title}</div>
          ))}
        </div>
        <div className={styles.realTimeBillTableBody} ref={dataContentDomRef}>
          <div className={styles.realTimeBillTableCont} ref={content1Dom}>
            {dataList.map((item) => {
              return (
                <div className={styles.realTimeBillTableRow}>
                  <div style={{ width: '20%' }}>{item.cp}</div>
                  <Space style={{ width: '15%' }} className={styles.goodItem} size="small">
                    <img src={`${IMAGE_PATH}/screen/yundan01.png`} className={styles.goodItemImg} />
                    <span>{item.hw}</span>
                  </Space>
                  <div style={{ width: '15%' }}>{item.kh}</div>
                  <div style={{ width: '20%' }}>{item.mdd}</div>
                  <div style={{ width: '10%' }}>{item.zt}</div>
                  <div style={{ width: '20%' }}>{item.sj}</div>
                </div>
              );
            })}
          </div>
          <div className={styles.realTimeBillTableCont} ref={content1Dom}>
            {dataList.map((item) => {
              return (
                <div className={styles.realTimeBillTableRow}>
                  <div style={{ width: '20%' }}>{item.cp}</div>
                  <div style={{ width: '15%' }}>{item.hw}</div>
                  <div style={{ width: '15%' }}>{item.kh}</div>
                  <div style={{ width: '20%' }}>{item.mdd}</div>
                  <div style={{ width: '10%' }}>{item.zt}</div>
                  <div style={{ width: '20%' }}>{item.sj}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}