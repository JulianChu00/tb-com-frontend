/*
 * @fileTile:
 * @Description: 饲料运输情况
 * @Autor: zsf
 * @Date: 2024-06-25 10:21:52
 * @LastEditTime: 2024-07-03 16:48:57
 */

import React, { useState, useEffect } from 'react';
import styles from './dataSummary.less';
import { Space, DatePicker, Table } from 'antd';
import { IMAGE_PATH, DATE_RANGE } from '@/utils/common';
import classNames from 'classnames';
import { getMomentDate } from '@/utils/utils';
import moment from 'moment';
import { getFeedTransportMonthStatistics, getFeedTransportMonthList } from '@/services/Screen';
import { Loading } from '@/components/Loading';
export default function PigTransport() {
  //  总日期筛选
  const [dateRange, setDateRange] = useState(moment().format('YYYY-MM')); //选择猪场
  const [currentKey, setCurrentKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [dataList, setDataList] = useState([]); //主表格数据
  const [dataSource, setDataSource] = useState<any[]>([]); //子表格数据
  const [tabActive, setTabActive] = useState('farm'); //子表格数据
  const queryFeedTransportMonthStatistics = (month: any, type: string) => {
    setLoading(true);
    getFeedTransportMonthStatistics({
      startMonth: moment(month).format('YYYY-MM'),
      type: type,
    }).then((res: any) => {
      // moment获取上个月
      if (res.code === 200) {
        const data = Array.isArray(res.data)
          ? res.data.map((item) => {
              return {
                ...item,
                name: item.breeding_type || item.loading_farm,
              };
            })
          : [];

        setDataList(data);
        if (Array.isArray(data) && data.length) {
          setDataList(data);
          handleSelect(data[0], month, type);
        } else {
          setDataList([]);
          setDataSource([]);
        }
        setLoading(false);
      } else {
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    queryFeedTransportMonthStatistics(dateRange, tabActive);
  }, []);

  const handleSelect = (item: any, month: any, type: string) => {

    setCurrentKey(item.name);
    getFeedTransportMonthList({
      startMonth: moment(month).format('YYYY-MM'),
      value: item.name,
      type: type,
    }).then((res) => {
      if (res.code === 200) {
        const data = Array.isArray(res.data)
          ? res.data.map((it) => {
              return {
                ...it,
                name: it.breeding_type || it.loading_farm,
              };
            })
          : [];
        const dataList = [...data];
        setDataSource(dataList);
        setLoading(false);
      } else {
        setLoading(false);
      }
    });
  };
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
    queryFeedTransportMonthStatistics(dateString, tabActive);
  };
  return (
    <div className={styles.pigTransportWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>饲料运输情况汇总(默认展示当月)</div>
        <div className={styles.leftWarpDate} id="rangePicker">
          <DatePicker
            value={getMomentDate(dateRange)}
            allowClear={false}
            className={styles.popupDateWarp}
            onChange={handleChangeDate}
            format={'YYYY-MM'}
            picker="month"
            getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
          />
          {/* <div className={styles.exportBtn}>导出</div> */}
        </div>
      </div>
   

      {loading ? (
        <div className={`${styles.tableWarp} ${styles.feedTableWarp}`}>
          <Loading show={loading} tip="加载中..." />
        </div>
      ) : (
        <div className={`${styles.tableWarp} ${styles.feedTableWarp}`}>
          <div className={styles.leftFeedTableBox}>
            <div className={styles.tabWarp}>
              <div
                className={classNames({
                  [styles.tabItem]: true,
                  [styles.tabItemActive]: tabActive === 'farm',
                })}
                onClick={() => {
                  queryFeedTransportMonthStatistics(dateRange, 'farm');

                  setTabActive('farm');
                }}
              >
                猪场
              </div>
              <div
                className={classNames({
                  [styles.tabItem]: true,
                  [styles.tabItemActive]: tabActive === 'factory',
                })}
                onClick={() => {
                  queryFeedTransportMonthStatistics(dateRange, 'factory');

                  setTabActive('factory');
                }}
              >
                代工厂
              </div>
            </div>
            <div className={styles.leftTableHeader}>
              <div style={{ width: '15%' }} className={styles.normalTd}>
                {tabActive === 'farm' ? '猪场' : '代工厂'}
              </div>
              <div style={{ width: '9%' }} className={styles.normalTd}>
                车次
              </div>
              <div style={{ width: '14%' }} className={styles.specialTd}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div style={{ width: '14%' }} className={styles.specialTd}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div style={{ width: '12%' }} className={styles.normalTd}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '36%' }}>
                <div className={styles.lastTop}>吨位运费(元)</div>
                <div className={styles.lastBottom}>
                  <div style={{ width: '33.3%' }}>{moment(dateRange).format('MM')}月</div>
                  <div style={{ width: '33.3%' }}>
                    {moment(dateRange).subtract(1, 'M').format('MM')}月
                  </div>
                  <div style={{ width: '33.3%' }}>环比</div>
                </div>
              </div>
            </div>
            <div className={styles.leftFeedTableBody}>
              {dataList.map((item: any) => {
                return (
                  <div
                    key={item.name}
                    className={classNames({
                      [styles.tableTr]: true,
                      [styles.tableTrActive]: currentKey === item.name,
                    })}
                    onClick={() => {
                      if (item.name === '合计') return;
                      handleSelect(item, dateRange, tabActive);
                    }}
                    style={{ color: item.name === '合计' ? '#00F6FF' : '#fff' }}
                  >
                    <div
                      className={classNames({
                        [styles.tableTd]: true,
                        [styles.tableTdActive]: currentKey === item.name,
                      })}
                      style={{ width: '15%' }}
                      title={item.name}
                    >
                      {item.name}
                    </div>
                    <div className={styles.tableTd} style={{ width: '9%' }} title={item.car_num}>
                      {item.car_num}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '14%' }}
                      title={item.avg_mileage}
                    >
                      {item.avg_mileage}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '14%' }}
                      title={item.goods_weight}
                    >
                      {item.goods_weight}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '12%' }}
                      title={`${item.load_radio} ${item.load_radio ? '%' : ''}`}
                    >
                      {item.load_radio}
                      {item.load_radio ? '%' : ''}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '12%' }}
                      title={item.amount_pre_ton}
                    >
                      {item.amount_pre_ton}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '12%' }}
                      title={item.amount_pre_ton_m}
                    >
                      {item.amount_pre_ton_m}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '12%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
                      title={`${item.radio_m > 0 ? '+' : ''}${item.radio_m}${
                        item.radio_m ? '%' : ''
                      }`}
                    >
                      {item.radio_m > 0 ? '+' : ''}
                      {item.radio_m}
                      {item.radio_m ? '%' : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div
            className={styles.middleBox}
            style={{ backgroundImage: `url(${IMAGE_PATH}/screen/icon14_qw.png)` }}
          >
            {/* <div className={styles.middleImg}>
              <img src={`${IMAGE_PATH}/screen/icon14_qw.png`} />
            </div> */}
            <div className={styles.middleText}>{currentKey}运输情况</div>
          </div>
          <div className={styles.rightFeedTableBox}>
            <div className={styles.rightTableHeader}>
              <div className={`${styles.theadTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                序号
              </div>
              <div className={styles.theadTd} style={{ width: '16%' }}>
                {tabActive === 'farm' ? '猪场' : '养殖单元'}
              </div>
              <div className={styles.specialTd} style={{ width: '14%' }}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div className={styles.specialTd} style={{ width: '14%' }}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div className={styles.theadTd} style={{ width: '12%' }}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '36%' }}>
                <div className={styles.lastTop}>吨均运费(元)</div>
                <div className={styles.lastBottom}>
                  <div style={{ width: '33.3%' }}>{moment(dateRange).format('MM')}月</div>
                  <div style={{ width: '33.3%' }}>
                    {moment(dateRange).subtract(1, 'M').format('MM')}月
                  </div>
                  <div style={{ width: '33.3%' }}>环比</div>
                </div>
              </div>
            </div>
            <div className={styles.rightTableBody}>
              {dataSource.map((item, index) => {
                return (
                  <div
                    className={styles.tableTr}
                    key={item.name}
                    style={{ color: item.name === '合计' ? '#00F6FF' : '#fff' }}
                  >
                    <div className={`${styles.tableTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                      {index + 1}
                    </div>
                    <div className={styles.tableTd} style={{ width: '16%' }} title={item.name}>
                      {item.name}
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '14%' }}
                      title={item.avg_mileage}
                    >
                      {item.avg_mileage}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '14%' }}
                      title={item.goods_weight}
                    >
                      {item.goods_weight}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '12%' }}
                      title={`${item.load_radio} ${item.load_radio ? '%' : ''}`}
                    >
                      {item.load_radio}
                      {item.load_radio ? '%' : ''}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '12%' }}
                      title={item.amount_pre_ton}
                    >
                      {item.amount_pre_ton}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '12%' }}
                      title={item.amount_pre_ton_m}
                    >
                      {item.amount_pre_ton_m}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '12%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
                      title={`${item.radio_m > 0 ? '+' : ''}${item.radio_m}${
                        item.radio_m ? '%' : ''
                      }`}
                    >
                      {item.radio_m > 0 ? '+' : ''}
                      {item.radio_m}
                      {item.radio_m ? '%' : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
