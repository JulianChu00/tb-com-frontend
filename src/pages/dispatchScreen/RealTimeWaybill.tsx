/*
 * @fileTile:
 * @Description:实时运单数据
 * @Autor: zsf
 * @Date: 2024-04-22 13:56:51
 * @LastEditTime: 2024-04-24 13:54:17
 */
import React, { useRef, useState, useEffect } from 'react';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space } from 'antd';
import { usePublish } from '@/utils/pubsubHook';
const iconNormalMap = {
  猪只: 'yundan01.png',
  饲料: 'yundan02.png',
  食品: 'yundan03.png',
  物资: 'yundan04.png',
};
const iconWarnMap = {
  猪只: 'yundan001.png',
  饲料: 'yundan002.png',
  食品: 'yundan003.png',
  物资: 'yundan004.png',
};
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
    hw: '饲料',
    kh: '张丹2',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '食品',
    kh: '张丹3',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
    isOnline: true,
  },
  {
    cp: '苏A67HA5',
    hw: '物资',
    kh: '张丹4',
    mdd: '安徽阜阳',
    zt: '在途',
    sj: '15:23:22',
  },
  {
    cp: '苏A67HA5',
    hw: '食品',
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

  return (
    <div className={styles.realTimeBill}>
      <BoxHeader title="实时运单数据" />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item) => (
            <div style={{ width: item.width }}>{item.title}</div>
          ))}
        </div>
        <div className={styles.realTimeBillTableBody} ref={dataContentDomRef}>
          <DataCont dataList={dataList} content1Dom={content1Dom} />
          <DataCont dataList={dataList} content1Dom={content1Dom} />
        </div>
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom } = props;
  const publish = usePublish();
  // 改变地图渲染
  const handleChangeMap = (index: any) => {
    const data1 = {
      type: 'line',
      data: [
        {
          coords: [
            [117.2461, 32.0361],
            [120.498, 29.0918],
          ],
        },
        {
          coords: [
            [117.2461, 32.0361],
            [116.0156, 27.29],
          ],
        },
      ],
    };
    const data2 = {
      type: 'route',
      data: [
        {
          point: ['六安', '马鞍山'],
          coords: [
            [116.5, 31.75],
            [118.51, 31.68],
          ],
        },
        {
          point: ['马鞍山', '浙江'],
          coords: [
            [118.51, 31.68],
            [120.498, 29.0918],
          ],
        },
        {
          point: ['浙江', '广东'],
          coords: [
            [120.498, 29.0918],
            [113.4668, 22.8076],
          ],
        },
      ],
    };
    publish('changeMapCharts', index % 2 === 0 ? data1 : data2);
  };

  return (
    <div className={styles.realTimeBillTableCont} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        return (
          <div
            onClick={() => {
              handleChangeMap(index);
            }}
            key={index}
            className={styles.realTimeBillTableRow}
            style={{ color: item.isOnline ? '#FF2C2C' : '#fff' }}
          >
            <div style={{ width: '20%' }}>{item.cp}</div>
            <Space style={{ width: '15%', gap: '4px' }} className={styles.goodItem} size="small">
              <img
                src={
                  item.isOnline
                    ? `${IMAGE_PATH}/screen/${iconWarnMap[item.hw]}`
                    : `${IMAGE_PATH}/screen/${iconNormalMap[item.hw]}`
                }
                className={styles.goodItemImg}
              />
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
  );
}
