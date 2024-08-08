/*
 * @fileTile:
 * @Description: 设备&温度异常
 * @Autor: zsf
 * @Date: 2024-05-07 14:01:47
 * @LastEditTime: 2024-08-08 16:48:46
 */
import React, { useEffect, useRef, useState } from 'react';
import styles from './food.less';
import styles1 from '@/pages/commonStyle.less';
import _ from 'lodash';
import BoxHeader from '../components/BoxHeader';
import classNames from 'classnames';
import { Loading } from '@/components/Loading';
import { getGpsAlarmFood } from '@/services/Screen';
import moment from 'moment';
import NoData from '../components/NoData';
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
    width: '6%',
    align: 'right',
  },
  {
    title: '温度2',
    width: '6%',
    align: 'center',
  },
  {
    title: '温度3',
    width: '6%',
    align: 'center',
  },
  {
    title: '温度4',
    width: '6%',
    align: 'left',
  },
  {
    title: '预警开始时间',
    width: '12%',
    align: 'left',
  },
  {
    title: '预警内容',
    width: '20%',
    align: 'left',
  },
  {
    title: '位置',
    width: '18%',
    align: 'left',
  },
];
let Timer;

export default function TemperatureAbnormal(props: any) {
  const { currentMonth, isOpenDatePanel, refreshFlag, deptNoStr } = props;

  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [dataList, setDataList] = useState([{ name: '1' }]);
  const [loading, setLoading] = useState(true); //数据加载
  const timerRef = useRef(null);
  const clearTime = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => {
    return () => {
      clearTime();
    };
  }, []);
  const queryData = () => {
    setLoading(true);

    getGpsAlarmFood({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        const new_list = _.slice(res.data, 0, 20);
        setDataList(new_list);
        setLoading(false);
        if (res.data.length) {
          if (timerRef.current) {
            clearTime();
          }
          initTimer();
        }
      } else {
        setDataList([]);
        setLoading(false);
      }
    });
  };

  useEffect(() => {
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
          {!dataList.length ? <NoData /> : ''}
          <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
          {Array.isArray(dataList) && dataList.length > 11 ? (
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

  if (loading) {
    return (
      <div className={styles.realTimeBillTableCont} ref={content1Dom}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }

  return (
    <div className={styles.realTimeBillTableCont} ref={content1Dom}>
      {dataList.map((item: any) => {
        return (
          <div
            key={item.vehicle_id}
            className={classNames({
              [styles.realTimeBillTableRow]: true,
            })}
          >
            <div style={{ width: '8%' }} title={item.vehicle_name}>
              {item.vehicle_name}
            </div>
            <div
              style={{ width: '8%' }}
              className={`${styles.goodItem} ${styles1.overFlowEllipsis}`}
              title={item.driverName}
            >
              {item.driverName}
            </div>
            <div style={{ width: '6%' }} className={styles1.overFlowEllipsis} title={item.temp1}>
              {item.temp1}
            </div>
            <div style={{ width: '6%' }} className={styles1.overFlowEllipsis} title={item.temp2}>
              {item.temp2}
            </div>
            <div style={{ width: '6%' }} className={styles1.overFlowEllipsis} title={item.temp3}>
              {item.temp3}
            </div>
            <div style={{ width: '6%' }} className={styles1.overFlowEllipsis} title={item.temp4}>
              {item.temp4}
            </div>
            <div style={{ width: '12%' }} className={styles1.overFlowEllipsis} title={item.gpstime}>
              {item.gpstime ? moment(item.gpstime).format('MM/DD HH:mm:ss') : ''}
            </div>
            <div
              style={{ width: '20%' }}
              className={styles1.overFlowEllipsis}
              title={item.alarmStr}
            >
              {item.alarmStr}
            </div>
            <div style={{ width: '18%' }} className={styles1.overFlowEllipsis} title={item.adree}>
              {item.adree}
            </div>
          </div>
        );
      })}
    </div>
  );
}
