/*
 * @fileTile:
 * @Description:实时运单数据
 * @Autor: zsf
 * @Date: 2024-04-22 13:56:51
 * @LastEditTime: 2024-08-08 16:51:02
 */
import React, { useRef, useState, useEffect } from 'react';
import BoxHeader from '../components/BoxHeader';
import _ from 'lodash';
import styles1 from '@/pages/commonStyle.less';
import { Space, message } from 'antd';
import styles from './dataSummary.less';

import { getDeptOperLog } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';
import classNames from 'classnames';
import NoData from '../components/NoData';

const columns = [
  {
    title: '日志标题',
    width: '20%',
    align: 'left',
  },
  {
    title: '操作类型',
    width: '15%',
    align: 'left',
  },
  {
    title: '数据来源',
    width: '15%',
    align: 'right',
  },
  {
    title: '角色',
    width: '15%',
    align: 'center',
  },
  {
    title: '时间',
    width: '20%',
    align: 'center',
  },
  {
    title: '操作人',
    width: '15%',
    align: 'left',
  },
];

type TextAlign = 'left' | 'right' | 'center';
export default function RealTimeWaybill(props: any) {
  const { dateRange, isOpenDatePanel, refreshFlag, deptNoStr } = props;
  const [sysOperSource, setSysOperSource] = useState([]); //数据来源

  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true); //数据加载
  const timerRef = useRef(null);

  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { sys_oper_source } = allDicts;
    setSysOperSource(sys_oper_source);
  };
  const clearTime = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };
  const queryData = () => {
    setLoading(true);
    setDataList([]);

    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD 00:00:00'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD 23:59:59'),
      limitSize: 20,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getDeptOperLog(params).then((res: any) => {
      if (res.code === 200) {
        // 取前20条
        setDataList(res.data.slice(0, 20));

        setLoading(false);
        if (res.data.length) {
          if (timerRef.current) {
            clearTime();
          }

          initTimer();
        }
      } else {
        message.error(res.msg || '获取数据失败');
        setDataList([]);
        setLoading(false);
      }
    });
  };

  const initTimer = () => {
    dataContentDomRef.current.onmouseover = () => {
      if (timerRef.current) {
        clearTime();
      }
    };
    dataContentDomRef.current.onmouseout = () => {
      timerRef.current = setInterval(animation, 50);
    };
    timerRef.current = setInterval(animation, 50);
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

  useEffect(() => {
    getListByDict();
    return () => {
      clearTime();
    };
  }, []);

  const animation = () => {
    if (dataContentDomRef && dataContentDomRef.current && content1Dom && content1Dom.current) {
      if (
        (dataContentDomRef.current as HTMLElement).scrollTop >= content1Dom?.current?.offsetHeight
      ) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };

  return (
    <div className={styles.realTimeBill}>
      <BoxHeader title="业务操作上报记录" />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item, index) => (
            <div
              key={index}
              style={{
                width: item.width,
                textAlign: item.align as TextAlign,
                paddingRight: item.title === '数据来源' ? 5 : 0,
              }}
            >
              {item.title}
            </div>
          ))}
        </div>
        {dataList.length ? (
          <div className={styles.realTimeBillTableBody} ref={dataContentDomRef}>
            <DataCont
              dataList={dataList}
              content1Dom={content1Dom}
              loading={loading}
              sysOperSource={sysOperSource}
            />
            {Array.isArray(dataList) && dataList.length > 8 ? (
              <DataCont
                dataList={dataList}
                content1Dom={content1Dom}
                loading={loading}
                sysOperSource={sysOperSource}
              />
            ) : (
              ''
            )}
          </div>
        ) : (
          <NoData />
        )}
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom, loading, sysOperSource } = props;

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
        const current = sysOperSource.find((it) => it.dictValue == item.operatorType);
        return (
          <div
            key={index}
            className={classNames({
              [styles.realTimeBillTableRow]: true,
            })}
          >
            <div style={{ width: '20%' }} title={item.title}>
              {item.title}
            </div>
            <div
              style={{ width: '15%' }}
              className={`${styles.goodItem} ${styles1.overFlowEllipsis}`}
            >
              {item.module}
            </div>
            <div
              style={{ width: '15%', textAlign: 'right', paddingRight: 5 }}
              className={styles1.overFlowEllipsis}
              title={current?.dictLabel}
            >
              {current?.dictLabel}
            </div>
            <div
              style={{ width: '15%', textAlign: 'center' }}
              className={styles1.overFlowEllipsis}
              title={item.roleName}
            >
              {item.roleName || '-'}
            </div>
            <div
              style={{ width: '20%', textAlign: 'center' }}
              className={styles1.overFlowEllipsis}
              title={item.operTime ? moment(item.operTime).format('YYYY/MM/DD HH:mm') : ''}
            >
              {item.operTime ? moment(item.operTime).format('YYYY/MM/DD HH:mm') : ''}
            </div>
            <div
              style={{ width: '15%' }}
              className={styles1.overFlowEllipsis}
              title={item.operName}
            >
              {item.operName}
            </div>
          </div>
        );
      })}
    </div>
  );
}
