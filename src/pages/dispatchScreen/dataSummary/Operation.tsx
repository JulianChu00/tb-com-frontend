/*
 * @fileTile:
 * @Description:实时运单数据
 * @Autor: zsf
 * @Date: 2024-04-22 13:56:51
 * @LastEditTime: 2024-07-05 10:54:12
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

const iconNormalMap = {
  生猪: 'yundan01.png',
  饲料: 'yundan02.png',
  食品: 'yundan03.png',
  物资: 'yundan04.png',
};
const iconWarnMap = {
  生猪: 'yundan001.png',
  饲料: 'yundan002.png',
  食品: 'yundan003.png',
  物资: 'yundan004.png',
};
const columns = [
  {
    title: '日志标题',
    width: '15%',
  },
  {
    title: '操作类型',
    width: '15%',
  },
  {
    title: '数据来源',
    width: '20%',
  },
  {
    title: '角色',
    width: '12%',
  },
  {
    title: '时间',
    width: '28%',
  },
  {
    title: '操作人',
    width: '10%',
  },
];

let Timer;
let isClearTimer = false;
let backMap: any = null;
export default function RealTimeWaybill(props: any) {
  const { dateRange, isOpenDatePanel, refreshFlag, deptNoStr } = props;
  const [sysOperSource, setSysOperSource] = useState([]); //数据来源

  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true); //数据加载
  // 获取字典
  const getListByDict = () => {
    const allDicts: any = JSON.parse(localStorage.getItem('allDicts') ?? '{}');
    const { sys_oper_source } = allDicts;
    setSysOperSource(sys_oper_source);
  };
  const queryData = () => {
    setLoading(true);
    setDataList([]);
    clearInterval(Timer);
    Timer = null;
    const params = {
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      limitSize: 20,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getDeptOperLog(params).then((res: any) => {
      if (res.code === 200) {
        // 取前20条
        setDataList(res.data.slice(0, 20));

        setLoading(false);
        if (res.data.length) {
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
      clearInterval(Timer);
      Timer = null;
    };
    dataContentDomRef.current.onmouseout = () => {
      if (isClearTimer) {
        return;
      }
      Timer = setInterval(animation, 50);
    };
    Timer = setInterval(animation, 50);
  };
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag || deptNoStr.length) {
      queryData();
    }
  }, [dateRange, isOpenDatePanel, refreshFlag, deptNoStr]);
  useEffect(() => {
    getListByDict();
  }, []);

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
    <div className={styles.realTimeBill}>
      <BoxHeader title="业务操作上报记录" />
      <div className={styles.realTimeBillContent}>
        <div className={styles.realTimeBillTableHeader}>
          {columns.map((item, index) => (
            <div
              key={index}
              style={{ width: item.width, textAlign: item.title === '时间' ? 'center' : 'left' }}
            >
              {item.title}
            </div>
          ))}
        </div>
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
            <div style={{ width: '15%' }}>{item.title}</div>
            <div
              style={{ width: '15%' }}
              className={`${styles.goodItem} ${styles1.overFlowEllipsis}`}
            >
              {item.module}
            </div>
            <div
              style={{ width: '20%' }}
              className={styles1.overFlowEllipsis}
              title={current?.dictLabel}
            >
              {current?.dictLabel}
            </div>
            <div
              style={{ width: '12%' }}
              className={styles1.overFlowEllipsis}
              title={item.roleName}
            >
              {item.roleName || '-'}
            </div>
            <div
              style={{ width: '28%', textAlign: 'center' }}
              className={styles1.overFlowEllipsis}
              title={item.operTime ? moment(item.operTime).format('YYYY/MM/DD HH:MM') : ''}
            >
              {item.operTime ? moment(item.operTime).format('YYYY/MM/DD HH:MM') : ''}
            </div>
            <div
              style={{ width: '10%' }}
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
