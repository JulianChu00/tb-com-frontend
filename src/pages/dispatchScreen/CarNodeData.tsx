/*
 * @fileTile:
 * @Description:各节点车辆数据
 * @Autor: zsf
 * @Date: 2024-04-23 11:11:59
 * @LastEditTime: 2024-04-28 10:43:12
 */
import React from 'react';
import _ from 'lodash';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space } from 'antd';
import classNames from 'classnames';

const colProps = {
  xs: 1,
  sm: 2,
  md: 3,
  lg: 4,
  xl: 6,
  xxl: 6,
};
const WindowInnerWidth = window.innerWidth;
// 被分割成几行
let columnsNum = 6;
if (WindowInnerWidth < 576) {
  columnsNum = colProps.xs;
} else if (WindowInnerWidth < 768 && WindowInnerWidth >= 576) {
  columnsNum = colProps.sm;
} else if (WindowInnerWidth < 992 && WindowInnerWidth >= 768) {
  columnsNum = colProps.md;
} else if (WindowInnerWidth < 1200 && WindowInnerWidth >= 992) {
  columnsNum = colProps.lg;
} else if (WindowInnerWidth < 1600 && WindowInnerWidth >= 1200) {
  columnsNum = colProps.xl;
} else {
  columnsNum = colProps.xxl;
}
// 车辆节点数据
const carNodeData = [
  {
    node: '订单',
    number: 1234,
    icon: 'icon01.png',
  },
  {
    node: '运单',
    number: 234,
    icon: 'icon02.png',
  },
  {
    node: '接单',
    number: 400,
    icon: 'icon03.png',
  },
  {
    node: '发车',
    number: 343,
    icon: 'icon04.png',
  },
  {
    node: '到场',
    number: 1234,
    icon: 'icon05.png',
  },
  {
    node: '开始装货',
    number: 1234,
    icon: 'icon06.png',
  },
  {
    node: '完成装货',
    number: 1234,
    icon: 'icon07.png',
  },
  {
    node: '离场',
    number: 1234,
    icon: 'icon08.png',
  },
  {
    node: '运输途中',
    number: 1234,
    icon: 'icon09.png',
  },
  {
    node: '客户签收',
    number: 1234,
    icon: 'icon10.png',
  },
  {
    node: '运费结算',
    number: 1234,
    icon: 'icon11.png',
  },
];
export default function CarNodeData() {
  const rowsArrList = _.chunk(carNodeData, columnsNum);
  return (
    <div className={styles.contentBottom}>
      <BoxHeader title="物流可视化（各节点车辆数据）" />
      {rowsArrList.map((item: any, index: number) => {
        const newItem = index % 2 === 0 ? item : _.reverse(item);
        return (
          <div className={styles.bottomRowWarp} key={index}>
            {newItem.map((it: any, i: number) => {
              return (
                <div
                key={i}
                  className={styles.bottomColItem}
                  style={{ width: `calc(100% / ${newItem.length})` }}
                >
                  <div className={styles.bottomColItemImg}>
                    <img src={`${IMAGE_PATH}/screen/${it.icon}`} />
                  </div>
                  <div>
                    <div className={styles.nodeName}>{it.node}</div>
                    <div className={styles.nodeNumber}>{it.number}</div>
                  </div>
                  <div
                    style={{
                      display:
                        index === rowsArrList.length - 1 && i === newItem.length - 1
                          ? 'none'
                          : 'block',
                      transform: index % 2 === 0 ? 'scaleX(1)' : 'scaleX(-1)',
                    }}
                    className={classNames({
                      [styles.arrowImg]: true,
                      [styles.arrowImg2]: i === newItem.length - 1,
                    })}
                  >
                    <img
                      src={
                        i === newItem.length - 1
                          ? `${IMAGE_PATH}/screen/arrow2.png`
                          : `${IMAGE_PATH}/screen/arrow1.png`
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
