/*
 * @fileTile:
 * @Description: 线路/班次准点率
 * @Autor: zsf
 * @Date: 2024-05-07 13:54:26
 * @LastEditTime: 2024-05-29 11:00:53
 */
import React, { useEffect, useRef } from 'react';
import BoxHeader from '../components/BoxHeader';
import { Space, Progress, Row, Col } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import GaugeChart from '../components/GaugeChart';
import styles from '../feed/index.less';
import { IMAGE_PATH } from '@/utils/common';
let Timer;

export default function RouteRightRate() {
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const dataList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  useEffect(() => {
    // initTimer();
    return () => {
      clearInterval(Timer);
    };
  }, []);
  const initTimer = () => {
    dataContentDomRef.current.onmouseover = () => {
      clearInterval(Timer);
    };
    dataContentDomRef.current.onmouseout = () => {
      Timer = setInterval(animation, 50);
    };
    Timer = setInterval(animation, 50);
  };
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
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="常跑路线排名" />
      <div className={styles.routeTableBody} ref={dataContentDomRef}>
        <DataCont content1Dom={content1Dom} dataList={dataList} />
        <DataCont content1Dom={content1Dom} dataList={dataList} />
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { content1Dom, dataList } = props;

  return (
    <div className={styles.routeTableContent} ref={content1Dom}>
      {dataList.map((item, index) => {
        return (
          <div className={styles.routeFollowAddressWarp} key={item}>
            <div className={styles.leftIconWarp}>
              <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/bc01.png`} />
              <span className={styles.leftIndex} style={{ left: index < 9 ? '6px' : '3px' }}>
                {index + 1}
              </span>
            </div>
            <div className={styles.middleWarp}>
              <div className={styles.middleTopWarp}>
                <span>蚌埠天邦饲料科技有限公司</span>
                <div className={styles.dividerWarp}>
                  <div className={styles.dividerItem}></div>
                </div>
                <span>怀远天邦饲料科技有限公司</span>
              </div>
              <div className={styles.middleBottom}>
                <div className={styles.progressWarp}>
                  <div className={styles.progressContent}></div>
                </div>
                <span className={styles.rightNumber}>12345</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
