/*
 * @fileTile:
 * @Description: 食品-总运距
 * @Autor: zsf
 * @Date: 2024-05-07 14:13:53
 * @LastEditTime: 2024-05-29 14:41:56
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

export default function HaulDistanceSum() {
  const carouselRef = useRef(null);
  const [loading, setLoading] = useState(false);

  // 生成一个长度为15的数组
  const dataList = [
    {
      id: 1,
      carrierName: '客户1',
      useTotal: 20000,
      emptyTotal: 234,
    },
    {
      id: 2,
      carrierName: '客户2',
      useTotal: 40000,
      emptyTotal: 123,
    },
    {
      id: 3,
      carrierName: '客户3',
      useTotal: 60000,
      emptyTotal: 700,
    },
    {
      id: 4,
      carrierName: '客户四',
      useTotal: 80000,
      emptyTotal: 123,
    },
    {
      id: 5,
      carrierName: '客户5',
      useTotal: 100000,
      emptyTotal: 234,
    },
   
    {
      id: 6,
      carrierName: '客户6',
      useTotal: 20000,
      emptyTotal: 123,
    },
    {
      id: 7,
      carrierName: '客户7',
      useTotal: 40000,
      emptyTotal: 234,
    },
   
    {
      id: 8,
      carrierName: '客户8',
      useTotal: 60000,
      emptyTotal: 123,
    },
   
    {
      id: 9,
      carrierName: '客户9',
      useTotal: 80000,
      emptyTotal: 234,
    },
   
    {
      id: 10,
      carrierName: '客户10',
      useTotal: 100000,
      emptyTotal: 234,
    },
   
   
   
   
  ];
  const newDataList = _.chunk(dataList, 10);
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
          <Loading show={loading} tip="载入中" />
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
    prev.useTotal > current.useTotal ? prev : current,
  );
  let maxFree = dataList.reduce((prev, current) =>
    prev.emptyTotal > current.emptyTotal ? prev : current,
  );

  return (
    <div className={styles.customerWarp}>
      {dataList.map((item: any, index: number) => {
        // 满格按照整个左边的75%处理
        const onlineWidth = (item.useTotal / maxOnline.useTotal) * 75;
        const freeWidth = (item.emptyTotal / maxFree.emptyTotal) * 75;
        return (
          <div className={styles.carrierRow} key={index}>
            <div
              className={styles.carrierRowLeft}
              style={{ justifyContent: item.useTotal ? 'end' : 'right' }}
            >
              <div className={styles.carrierRowNumber} style={{ width: 100 - onlineWidth + '%' }}>
                {item.useTotal}
              </div>
              <div
                className={styles.onlineBar}
                style={{
                  width: onlineWidth + '%',
                  minWidth: item.useTotal ? '1%' : '0',
                  display: item.useTotal ? 'block' : 'none',
                }}
              ></div>
            </div>
            <div className={styles.carrierRowMiddle} title={item.carrierName}>
              {item.carrierName}
            </div>

            <div className={styles.carrierRowRight}>
              <div
                className={styles.onlineBar}
                style={{
                  width: freeWidth + '%',
                  minWidth: item.emptyTotal ? '1%' : '0',
                  display: item.emptyTotal ? 'block' : 'none',
                }}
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
