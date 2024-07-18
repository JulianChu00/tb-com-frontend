/*
 * @fileTile:
 * @Description:各节点车辆数据
 * @Autor: zsf
 * @Date: 2024-04-23 11:11:59
 * @LastEditTime: 2024-07-18 13:08:04
 */
import React, { useEffect, useState } from 'react';
import _ from 'lodash';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space } from 'antd';
import { getTransportNodeStatistics } from '@/services/Screen';
import classNames from 'classnames';
import moment from 'moment';
import { Loading } from '@/components/Loading';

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
const nodeList = [
  '订单',
  '运单',
  '接单',
  '发车',
  '到场',
  '开始装货',
  '完成装货',
  '离场',
  '运输途中',
  '客户签收',
  '运费结算',
];

export default function CarNodeData(props: any) {
  const { refreshFlag, dateRange, isOpenDatePanel, onCloseBottom, isShowBottom, deptNoStr } = props;
  const [carNodeData, setCarNodeData] = useState([]);
  const [loading, setLoading] = useState(true);

  const queryData = () => {
    setLoading(true);
    setCarNodeData([]);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getTransportNodeStatistics(params).then((res: any) => {
      if (res.code === 200) {
        const new_data = res.data.map((item: any, index: number) => {
          return {
            ...item,
            name: nodeList[index],
            icon: `icon${item.sort}.png`,
          };
        });
        setCarNodeData(new_data);
        setLoading(false);
      } else {
        setCarNodeData([]);
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryData();
    }
  }, [isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData();
    }
  }, [refreshFlag]);

  const rowsArrList = _.chunk(carNodeData, columnsNum);
  return (
    <div className={isShowBottom ? styles.contentBottom : styles.contentBottomHidden}>
      <BoxHeader title="物流可视化（各节点车辆数据）" onClose={onCloseBottom} />
      {loading ? (
        <div className={styles.bottomRowWarp}>
          <Loading tip="加载中" show={loading} />
        </div>
      ) : (
        ''
      )}

      {rowsArrList.map((item: any, index: number) => {
        const newItem = index % 2 === 0 ? item : _.reverse(item);
        return (
          <div
            className={`${styles.bottomRowWarp} ${
              index === 0 ? styles.bottomRowWarpPd1 : styles.bottomRowWarpPd2
            }`}
            key={index}
          >
            {newItem.map((it: any, i: number) => {
              return (
                <Space key={i} className={styles.bottomColItem}>
                  <div className={styles.bottomColItemImg}>
                    <img src={`${IMAGE_PATH}/screen/${it.icon}`} />
                  </div>
                  <div>
                    <div className={styles.nodeName}>{it.name}</div>
                    <div className={styles.nodeNumber}>{it.total}</div>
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
                </Space>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
