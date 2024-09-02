/*
 * @fileTile:
 * @Description: 常跑路线排名
 * @Autor: zsf
 * @Date: 2024-05-07 13:54:26
 * @LastEditTime: 2024-08-02 17:00:15
 */
import React, { useEffect, useRef } from 'react';
import BoxHeader from '../components/BoxHeader';

import styles from '../feed/grossFreight.less';
import { IMAGE_PATH } from '@/utils/common';
import { Loading } from '@/components/Loading';
import classNames from 'classnames';
import NoData from '../components/NoData';
let Timer;

export default function RouteRightRate(props: any) {
  const { foodRouteList, loading, activeTab } = props;
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const timerRef = useRef(null);
  const clearTime = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => {
    if (!foodRouteList.length) return;
    if (timerRef.current) {
      clearTime();
    }
    initTimer();
  }, [foodRouteList]);
  useEffect(() => {
    return () => {
      clearInterval(Timer);
    };
  }, []);
  const initTimer = () => {
    if (dataContentDomRef.current) {
      dataContentDomRef.current.onmouseover = () => {
        clearTime();
      };
      dataContentDomRef.current.onmouseout = () => {
        timerRef.current = setInterval(animation, 50);
      };
      timerRef.current = setInterval(animation, 50);
    }
  };
  const animation = () => {
    if (dataContentDomRef && dataContentDomRef.current && content1Dom && content1Dom.current) {
      if (dataContentDomRef.current.scrollTop >= content1Dom.current.offsetHeight) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };
  return (
    <div
      className={classNames({
        [styles.feedLeftTopContent]: true,
        [styles.feedLeftTop]: activeTab !== 'food',
        [styles.foodLeftTopContent]: activeTab === 'food',
      })}
    >
      <BoxHeader title="常跑路线排名" />
      {loading ? (
        <div className={styles.routeTableBody} ref={dataContentDomRef}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : foodRouteList.length ? (
        <div className={styles.routeTableBody} ref={dataContentDomRef}>
          <DataCont content1Dom={content1Dom} dataList={foodRouteList} uuid="1" />
          {Array.isArray(foodRouteList) && foodRouteList.length > 6 ? (
            <DataCont content1Dom={content1Dom} dataList={foodRouteList} uuid="2" />
          ) : (
            ''
          )}
        </div>
      ) : (
        <NoData />
      )}
    </div>
  );
}
function DataCont(props: any) {
  const { content1Dom, dataList, uuid } = props;
  // 找出dataList中cnt最大值
  // 使用reduce方法来找出score的最大值
  const maxScore = dataList.reduce((max, person) => {
    return Math.max(max, person.cnt);
  }, 0); // 初始值设置为0，因为score是数值型字段

  return (
    <div className={styles.routeTableContent} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        const itemWidth = (item.cnt / maxScore) * 100;

        return (
          <div className={styles.routeFollowAddressWarp} key={`${uuid}-${index}`}>
            <div className={styles.leftIconWarp}>
              <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/bc01.png`} />
              <span className={styles.leftIndex} style={{ left: index < 9 ? '6px' : '3px' }}>
                {index + 1}
              </span>
            </div>
            <div className={styles.middleWarp}>
              <div className={styles.middleTopWarp}>
                <div className={styles.startName}>{item.dept_name}</div>
                <div className={styles.dividerWarp}>
                  <div className={styles.dividerItem}></div>
                </div>
                <div className={styles.startName}>{item.customer_name}</div>
              </div>
              <div className={styles.middleBottom}>
                <div className={styles.progressWarp}>
                  <div className={styles.progressContent} style={{ width: `${itemWidth}%` }}></div>
                </div>
                <span className={styles.rightNumber}>{item.cnt}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
