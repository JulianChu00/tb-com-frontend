/*
 * @fileTile:
 * @Description: 食品-客户签收排名
 * @Autor: zsf
 * @Date: 2024-05-07 14:13:53
 * @LastEditTime: 2024-06-03 11:25:44
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from '../feed/index.less';
import BoxHeader from '../components/BoxHeader';
import * as echarts from 'echarts';
import { money2Thousandth } from '@/utils/utils';
import { Carousel } from 'antd';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import _ from 'lodash';
import { Loading } from '@/components/Loading';
import { IMAGE_PATH } from '@/utils/common';

export default function HaulDistanceSum(props:any) {
  const {customerRankingList,loading}=props;
  const carouselRef = useRef(null);

  const newDataList = _.chunk(customerRankingList, 10);
  const nextCard = () => {
    carouselRef.current.next();
  };
  const prevCard = () => {
    carouselRef.current.prev();
  };
  return (
    <div className={styles.feedLeftTopContent}>
      <BoxHeader title="客户签收排名" />
      <div className={styles.carrierCapacityLegend}>
        <div className={styles.legendItem1}>
          <div className={styles.iconLegend} style={{ background: '#11E292' }}></div>
          <span>已签收</span>
        </div>
        <div className={styles.legendItem2}>
          <div className={styles.iconLegend} style={{ background: '#FFA113' }}></div>
          <span>未签收</span>
        </div>
      </div>
      {loading ? (
        <div className={styles.carrierBoay}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : (
        <div className={styles.carrierBoay}>
          {Array.isArray(newDataList) && newDataList.length ? (
            <>
              <div className={styles.leftIconWarp} onClick={prevCard}>
                <img src={`${IMAGE_PATH}/screen/fanyeleft.png`} />
              </div>
              <div className={styles.customerCont}>
                <Carousel ref={carouselRef} dots={false}>
                  {newDataList.map((item, index) => {
                    return <DataCont dataList={item} key={index} loading={loading} />;
                  })}
                </Carousel>
              </div>

              <div className={styles.rightIconWarp} onClick={nextCard}>
                <img src={`${IMAGE_PATH}/screen/fanyeright.png`} />
              </div>
            </>
          ) : (
            ''
          )}
        </div>
      )}
    </div>
  );
}

function DataCont(props: any) {
  const { dataList, loading } = props;
  if (!dataList.length) {
    return (
      <div className={styles.carrierCont}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }
  //   找出dataList对象中最大值
  let maxOnline = dataList.reduce((prev, current) =>
    prev.recCnt > current.recCnt ? prev : current,
  );
  let maxFree = dataList.reduce((prev, current) =>
    prev.undoCnt > current.undoCnt ? prev : current,
  );

  return (
    <div className={styles.customerWarp}>
      {dataList.map((item: any, index: number) => {
        // 满格按照整个左边的75%处理
        const onlineWidth = (item.recCnt / maxOnline.recCnt) * 75;
        const freeWidth = (item.undoCnt / maxFree.undoCnt) * 75;
        return (
          <div className={styles.carrierRow} key={index}>
            <div
              className={styles.carrierRowLeft}
              style={{ justifyContent: item.recCnt ? 'end' : 'right' }}
            >
              <div className={styles.carrierRowNumber} style={{ width: 100 - onlineWidth + '%' }}>
                {item.recCnt}
              </div>
              <div
                className={styles.onlineBar}
                style={{
                  width: onlineWidth + '%',
                  minWidth: item.recCnt ? '1%' : '0',
                  display: item.recCnt ? 'block' : 'none',
                }}
              ></div>
            </div>
            <div className={styles.carrierRowMiddle} title={item.customer_name}>
              {item.customer_name}
            </div>

            <div className={styles.carrierRowRight}>
              <div
                className={styles.onlineBar}
                style={{
                  width: freeWidth + '%',
                  minWidth: item.undoCnt ? '1%' : '0',
                  display: item.undoCnt ? 'block' : 'none',
                }}
              ></div>
              <div className={styles.carrierRowNumber} style={{ width: 100 - freeWidth + '%' }}>
                {item.undoCnt}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
