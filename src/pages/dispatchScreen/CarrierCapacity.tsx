/*
 * @fileTile:
 * @Description:承运商运力情况
 * @Autor: zsf
 * @Date: 2024-04-23 09:13:27
 * @LastEditTime: 2024-04-28 10:40:47
 */
import React, { useEffect, useRef } from 'react';
import styles from './index.less';
import BoxHeader from './components/BoxHeader';
import { Space } from 'antd';
let Timer;

export default function CarrierCapacity() {
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  // useEffect(() => {
  //   dataContentDomRef.current.onmouseover = () => {
  //     clearInterval(Timer);
  //   };
  //   dataContentDomRef.current.onmouseout = () => {
  //     Timer = setInterval(animation, 50);
  //   };
  //   Timer = setInterval(animation, 50);
  // }, []);
  const animation = () => {
    if (dataContentDomRef && content1Dom) {
      if (dataContentDomRef.current.scrollTop >= content1Dom.current.offsetHeight) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };
  const dataList = [
    {
      name: '承运商1',
      online: 54,
      free: 654,
    },
    {
      name: '承运商2',
      online: 643,
      free: 43,
    },
    {
      name: '承运商3',
      online: 700,
      free: 1000,
    },
    {
      name: '承运商4',
      online: 700,
      free: 3,
    },
    {
      name: '承运商5',
      online: 345,
      free: 67,
    },
    {
      name: '承运商6',
      online: 346,
      free: 345,
    },
    {
      name: '承运商7',
      online: 55,
      free: 345,
    },
    {
      name: '承运商8',
      online: 700,
      free: 234,
    },
  ];
  return (
    <div className={styles.carrierCapacity}>
      <BoxHeader title="承运商运力情况" />
      <div className={styles.carrierCapacityLegend}>
        <div className={styles.legendItem}>
          <div className={styles.iconLegend} style={{ background: '#01BBFB' }}></div>
          <span>已接单/在途车辆</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.iconLegend} style={{ background: '#37F8C0' }}></div>
          <span>空闲车辆</span>
        </div>
      </div>
      <div className={styles.carrierBoay} ref={dataContentDomRef}>
        <DataCont dataList={dataList} content1Dom={content1Dom} />
        <DataCont dataList={dataList} content1Dom={content1Dom} />
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom } = props;
  //   找出dataList对象中最大值
  let maxOnline = dataList.reduce((prev, current) =>
    prev.online > current.online ? prev : current,
  );
  let maxFree = dataList.reduce((prev, current) => (prev.free > current.free ? prev : current));

  return (
    <div className={styles.carrierCont} ref={content1Dom}>
      {dataList.map((item: any,index:number) => {
        // 满格按照整个左边的75%处理
        const onlineWidth = (item.online / maxOnline.online) * 75;
        const freeWidth = (item.free / maxFree.free) * 75;
        return (
          <div className={styles.carrierRow} key={index}>
            <div className={styles.carrierRowLeft}>
              <div className={styles.carrierRowNumber} style={{ width: 100 - onlineWidth + '%' }}>
                {item.online}
              </div>
              <div className={styles.onlineBar} style={{ width: onlineWidth + '%' }}></div>
            </div>
            <div className={styles.carrierRowMiddle}>{item.name}</div>
            <div className={styles.carrierRowRight}>
              <div className={styles.onlineBar} style={{ width: freeWidth + '%' }}></div>
              <div className={styles.carrierRowNumber} style={{ width: 100 - freeWidth + '%' }}>
                {item.free}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
