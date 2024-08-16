/*
 * @fileTile:
 * @Description:路线/班次跟踪
 * @Autor: zsf
 * @Date: 2024-04-22 16:11:14
 * @LastEditTime: 2024-08-07 14:24:42
 */
import React, { useEffect, useRef, useState } from 'react';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space, message } from 'antd';
import { money2Thousandth } from '@/utils/utils';
import { getRouteClassesStatistics } from '@/services/Screen';
import { Loading } from '@/components/Loading';
import moment from 'moment';
let Timer;

export default function RouteFollowing(props: any) {
  const { dateRange, isOpenDatePanel, refreshFlag, deptNoStr } = props;
  const [dataList, setDataList] = useState([]);
  const [sortType, setSortType] = useState('vehicleCount'); //排序类型
  const [loading, setLoading] = useState(true); //数据加载
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [bizType, setBizType] = useState('');
  const timerRef = useRef(null);

  const queryData = (type?: string) => {
    setBizType(type);
    setLoading(true);
    setDataList([]);
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      sortType,
      bizType: type || bizType,
      limitSize: 20,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getRouteClassesStatistics(params).then((res: any) => {
      if (res.code === 200) {
        setDataList(res.data.slice(0, 20));
        setLoading(false);
        if (res.data.length) {
          if (timerRef.current) {
            clearTime();
          }

          initTimer();
        }
      } else {
        message.error(res.msg || '获取实时数据失败');
        setDataList([]);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryData('');
    }
  }, [isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData('');
    }
  }, [refreshFlag]);

  useEffect(() => {
    return () => {
      clearTime();
    };
  }, []);
  const clearTime = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };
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
    <div className={styles.routeFollow}>
      <BoxHeader
        title="路线/班次跟踪"
        setSortType={setSortType}
        sortType={sortType}
        queryData={queryData}
      />
      <div className={styles.routeTableBody} ref={dataContentDomRef}>
        {Array.isArray(dataList) && dataList.length ? (
          <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
        ) : (
          <NoData />
        )}

        {Array.isArray(dataList) && dataList.length > 4 ? (
          <DataCont dataList={dataList} content1Dom={content1Dom} loading={loading} />
        ) : (
          ''
        )}
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom, loading } = props;
  if (!dataList.length) {
    return (
      <div className={styles.routeTableContent} ref={content1Dom}>
        <Loading show={loading} tip="载入中" />
      </div>
    );
  }

  return (
    <div className={styles.routeTableContent} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        return (
          <div className={styles.routeFollowWarp} key={index}>
            <Space className={styles.routeFollowAddressWarp} title={item.route}>
              <div className={styles.leftIconWarp}>
                <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/bc01.png`} />
                <span className={styles.leftIndex} style={{ left: index < 9 ? '6px' : '3px' }}>
                  {index + 1}
                </span>
              </div>
              <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/duoyun.png`} />
              <span>{item.startPoint}</span>
              <div className={styles.dividerWarp}>
                <div className={styles.dividerItem}></div>
              </div>
              <span>{item.endPoint}</span>
            </Space>
            <div className={styles.routeBottomWarp}>
              <Space className={styles.routeNumWarp}>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>车次</span>
                  <span className={styles.numberText}>
                    {money2Thousandth(item.vehicleCount) || 0}
                  </span>
                </Space>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>货量</span>
                  <span className={styles.numberText}>{money2Thousandth(item.weight) || 0}</span>
                </Space>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>到车时效预警</span>
                  <span className={styles.numberText}>
                    {money2Thousandth(item.alarmCount) || 0}
                  </span>
                </Space>
              </Space>
              {item.alarmInfo ? (
                <Space className={styles.warnWarp}>
                  <div>
                    <img className={styles.warnIcon} src={`${IMAGE_PATH}/screen/tongzhi.png`} />
                  </div>
                  <div>{item.alarmInfo || '暂无'}</div>
                </Space>
              ) : (
                ''
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
function NoData() {
  return (
    <div className={styles.nodataBox}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
