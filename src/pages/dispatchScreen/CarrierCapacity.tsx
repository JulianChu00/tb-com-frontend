/*
 * @fileTile:
 * @Description:承运商运力情况
 * @Autor: zsf
 * @Date: 2024-04-23 09:13:27
 * @LastEditTime: 2024-04-29 18:31:08
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './index.less';
import BoxHeader from './components/BoxHeader';
import { Space } from 'antd';
import { getCarrierTransportCapacity } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';

let Timer;

export default function CarrierCapacity(props: any) {
  const { dateRange, isOpenDatePanel } = props;
  const [dataList, setDataList] = React.useState([]);
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const [loading, setLoading] = useState(true); //数据加载

  const queryData = (deptNo: string) => {
    clearInterval(Timer);

    setLoading(true);
    setDataList([])
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNo,
      limitSize: 20,
    };
    getCarrierTransportCapacity(params).then((res: any) => {
      if (res.code === 200) {
        setDataList(res.data);
        setLoading(false);
        initTimer();
      } else {
        setDataList([]);
        setLoading(false);
      }
    });
  };
  const initTimer = () => {
    dataContentDomRef.current.onmouseover = () => {
      clearInterval(Timer);
    };
    dataContentDomRef.current.onmouseout = () => {
      Timer = setInterval(animation, 50);
    };
    Timer = setInterval(animation, 50);
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData(currentDept);
    }
  }, [dateRange, isOpenDatePanel]);
  useEffect(() => {
    return () => {
      clearInterval(Timer);
    };
  }, []);
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);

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
    <div className={styles.carrierCapacity}>
      <BoxHeader
        title="承运商运力情况"
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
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
        <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
        <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom, loading } = props;
  if (!dataList.length) {
    return (
      <div className={styles.carrierCont} ref={content1Dom}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }

  //   找出dataList对象中最大值
  let maxOnline = dataList.reduce((prev, current) =>
    prev.useTotal > current.useTotal ? prev : current,
  );
  let maxFree = dataList.reduce((prev, current) =>
    prev.emptyTotal > current.emptyTotal ? prev : current,
  );

  return (
    <div className={styles.carrierCont} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        // 满格按照整个左边的75%处理
        const onlineWidth = (item.useTotal / maxOnline.useTotal) * 75;
        const freeWidth = (item.emptyTotal / maxFree.emptyTotal) * 75;
        return (
          <div className={styles.carrierRow} key={index}>
            <div className={styles.carrierRowLeft}>
              <div className={styles.carrierRowNumber} style={{ width: 100 - onlineWidth + '%' }}>
                {item.useTotal}
              </div>
              <div
                className={styles.onlineBar}
                style={{ width: onlineWidth + '%', minWidth: item.useTotal ? '1%' : '0' }}
              ></div>
            </div>
            <div className={styles.carrierRowMiddle} title={item.carrierName}>
              {item.carrierName}
            </div>

            <div className={styles.carrierRowRight}>
              <div
                className={styles.onlineBar}
                style={{ width: freeWidth + '%', minWidth: item.emptyTotal ? '1%' : '0' }}
              ></div>
              <div className={styles.carrierRowNumber} style={{ width: 100 - freeWidth + '%' }}>
                {item.emptyTotal}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
