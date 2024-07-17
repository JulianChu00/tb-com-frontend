/*
 * @fileTile:
 * @Description: 设备&温度异常
 * @Autor: zsf
 * @Date: 2024-05-07 14:01:47
 * @LastEditTime: 2024-07-12 15:12:57
 */
import React, { useRef, useState } from 'react';
import styles from './food.less';
import styles1 from '@/pages/commonStyle.less';

import BoxHeader from '../components/BoxHeader';
import classNames from 'classnames';
import { Loading } from '@/components/Loading';
import moment from 'moment';
const columns = [
  {
    title: '车牌号',
    width: '8%',
    align: 'left',
  },
  {
    title: '司机',
    width: '8%',
    align: 'left',
  },
  {
    title: '温度1',
    width: '7%',
    align: 'right',
  },
  {
    title: '温度2',
    width: '7%',
    align: 'center',
  },
  {
    title: '温度3',
    width: '7%',
    align: 'center',
  },
  {
    title: '温度4',
    width: '7%',
    align: 'left',
  },
  {
    title: '预警开始时间',
    width: '10%',
    align: 'left',
  },
  {
    title: '预警内容',
    width: '18%',
    align: 'left',
  },
  {
    title: '位置',
    width: '18%',
    align: 'left',
  },
];
export default function TemperatureAbnormal(props: any) {
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [dataList, setDataList] = useState([{ name: '1' }]);
  const [loading, setLoading] = useState(true); //数据加载

  return (
    <div className={styles.temperatureAbnormal}>
      <BoxHeader title="设备&温度异常" />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item, index) => (
            <div
              key={index}
              style={{
                width: item.width,
              }}
            >
              {item.title}
            </div>
          ))}
        </div>
        <div className={styles.realTimeBillTableBody} ref={dataContentDomRef}>
          <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
          {Array.isArray(dataList) && dataList.length > 8 ? (
            <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
          ) : (
            ''
          )}
        </div>
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom, loading } = props;

  if (!dataList.length) {
    return (
      <div className={styles.realTimeBillTableCont} ref={content1Dom}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }

  return (
    <div className={styles.realTimeBillTableCont} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        return (
          <div
            key={index}
            className={classNames({
              [styles.realTimeBillTableRow]: true,
            })}
          >
            <div style={{ width: '8%' }} title={item.title}>
              苏A34531
            </div>
            <div
              style={{ width: '8%' }}
              className={`${styles.goodItem} ${styles1.overFlowEllipsis}`}
            >
              张三炸
            </div>
            <div style={{ width: '7%' }} className={styles1.overFlowEllipsis}>
              12.2
            </div>
            <div style={{ width: '7%' }} className={styles1.overFlowEllipsis}>
              32.4
            </div>
            <div style={{ width: '7%' }} className={styles1.overFlowEllipsis}>
              32.4
            </div>
            <div style={{ width: '7%' }} className={styles1.overFlowEllipsis}>
              32.4
            </div>
            <div style={{ width: '10%' }} className={styles1.overFlowEllipsis}>
              2023-02-31 12:22:2
            </div>
            <div style={{ width: '18%' }} className={styles1.overFlowEllipsis}>
              预警内容内容内容内容内容额问问
            </div>
            <div style={{ width: '18%' }} className={styles1.overFlowEllipsis}>
              安徽省阜阳市收拾收拾上海市
            </div>
          </div>
        );
      })}
    </div>
  );
}
