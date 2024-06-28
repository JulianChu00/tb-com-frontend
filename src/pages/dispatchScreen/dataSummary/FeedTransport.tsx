/*
 * @fileTile:
 * @Description: 饲料运输情况
 * @Autor: zsf
 * @Date: 2024-06-25 10:21:52
 * @LastEditTime: 2024-06-28 09:02:27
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
  const [tabActive, setTabActive] = useState('factory'); //子表格数据
  const queryPigTransportMonthStatistics = (month: any, type: string) => {
    setLoading(true);
    getFeedTransportMonthStatistics({
      startMonth: moment(month).format('YYYY-MM'),
      type: type,
    }).then((res: any) => {
      // moment获取上个月
      if (res.code === 200) {
        const data = res.data;
        //总车次
        const car_num = data.reduce((prev: any, next: any) => {
          return prev + next.car_num || 0;
        }, 0);
        // 平均运距
        const avg_mileage = data.reduce((prev: any, next: any) => {
          return prev + next.avg_mileage || 0;
        }, 0);
        // 运输重量
        const goods_weight = data.reduce((prev: any, next: any) => {
          return prev + next.goods_weight || 0;
        }, 0);
        // 满载率
        const load_radio = data.reduce((prev: any, next: any) => {
          return prev + next.load_radio || 0;
        }, 0);
        // 平均头数
        const avg_num =
          data.reduce((prev: any, next: any) => {
            return prev + next.avg_num || 0;
          }, 0) / data.length;
        // 平均头数-上月
        const avg_num_m =
          data.reduce((prev: any, next: any) => {
            return prev + next.avg_num_m || 0;
          }, 0) / data.length;
        // 环比
        const radio_m = ((avg_num - avg_num_m) / avg_num_m).toFixed(2);
        const totalData = {
          loading_farm: '合计',
          car_num, //车次
          avg_mileage, //平均运距
          goods_weight, //运输重量
          load_radio: (load_radio / data.length).toFixed(2),
          avg_num: (avg_num / data.length).toFixed(2),
          avg_num_m: (avg_num_m / data.length).toFixed(2),
          radio_m,
        };
        const dataList = [...data, totalData];
        setDataList(dataList);
        handleSelect(dataList[0], month, type);
      } else {
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    queryPigTransportMonthStatistics(dateRange, tabActive);
  }, []);

  const handleSelect = (item: any, month: any, type: string) => {
    setCurrentKey(item.loading_farm);
    getFeedTransportMonthList({
      startMonth: moment(month).format('YYYY-MM'),
      value: item.loading_farm,
      type: type,
    }).then((res) => {
      if (res.code === 200) {
        const data = res.data;
        //总车次
        const car_num = data.reduce((prev: any, next: any) => {
          return prev + next.car_num || 0;
        }, 0);
        //总车次
        const goods_num = data.reduce((prev: any, next: any) => {
          return prev + next.goods_num || 0;
        }, 0);

        const avg_num = data.reduce((prev: any, next: any) => {
          return prev + next.avg_num || 0;
        }, 0);
        const avg_num_m = data.reduce((prev: any, next: any) => {
          return prev + next.avg_num_m || 0;
        }, 0);
        // 满载率
        const load_radio = data.reduce((prev: any, next: any) => {
          return prev + next.load_radio || 0;
        }, 0);
        const radio_m = ((avg_num - avg_num_m) / avg_num_m).toFixed(2);
        const totalData = {
          loading_farm: '合计',
          car_num,
          load_radio: (load_radio / data.length).toFixed(2),
          goods_num,
          avg_num: (avg_num / data.length).toFixed(2),
          avg_num_m: (avg_num_m / data.length).toFixed(2),
          radio_m,
        };
        const dataList = [...data, totalData];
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
    queryPigTransportMonthStatistics(dateString, tabActive);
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
                  queryPigTransportMonthStatistics(dateRange, 'farm');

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
                  queryPigTransportMonthStatistics(dateRange, 'factory');

                  setTabActive('factory');
                }}
              >
                代工厂
              </div>
            </div>
            <div className={styles.leftTableHeader}>
              <div style={{ width: '10%' }} className={styles.normalTd}>
                猪场
              </div>
              <div style={{ width: '9%' }} className={styles.normalTd}>
                车次
              </div>
              <div style={{ width: '13%' }} className={styles.specialTd}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div style={{ width: '13%' }} className={styles.specialTd}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div style={{ width: '13%' }} className={styles.specialTd}>
                <div>运费金额</div>
                <div>(元)</div>
              </div>
              <div style={{ width: '12%' }} className={styles.normalTd}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '30%' }}>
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
              {dataList.map((item) => {
                return (
                  <div
                    className={classNames({
                      [styles.tableTr]: true,
                      [styles.tableTrActive]: currentKey === item.loading_farm,
                    })}
                    onClick={() => {
                      if (item.loading_farm === '合计') return;
                      handleSelect(item, dateRange, tabActive);
                    }}
                    style={{ color: item.loading_farm === '合计' ? '#00F6FF' : '#fff' }}
                  >
                    <div
                      className={classNames({
                        [styles.tableTd]: true,
                        [styles.tableTdActive]: currentKey === item.loading_farm,
                      })}
                      style={{ width: '10%' }}
                    >
                      {item.loading_farm}
                    </div>
                    <div className={styles.tableTd} style={{ width: '9%' }}>
                      {item.car_num}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      {item.avg_mileage}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      {item.goods_weight}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      -
                    </div>
                    <div className={styles.tableTd} style={{ width: '12%' }}>
                      {item.load_radio}
                      {item.load_radio ? '%' : ''}
                    </div>
                    <div className={styles.tableTd} style={{ width: '10%' }}>
                      {/* {item.avg_num_m} */}-
                    </div>
                    <div className={styles.tableTd} style={{ width: '10%' }}>
                      {/* {item.avg_num} */}-
                    </div>
                    <div
                      className={styles.tableTd}
                      style={{ width: '10%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
                    >
                      -
                      {/* {item.radio_m > 0 ? '+' : ''}
                      {item.radio_m}
                      {item.radio_m ? '%' : ''} */}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className={styles.middleBox}>
            <div className={styles.middleImg}>
              <img src={`${IMAGE_PATH}/screen/icon14_qw.png`} />
            </div>
            <div className={styles.middleText}>{currentKey}运输情况</div>
          </div>
          <div className={styles.rightFeedTableBox}>
            <div className={styles.rightTableHeader}>
              <div className={`${styles.theadTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                序号
              </div>
              <div className={styles.theadTd} style={{ width: '13%' }}>
                猪场
              </div>
              <div className={styles.specialTd} style={{ width: '13%' }}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div className={styles.specialTd} style={{ width: '13%' }}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div className={styles.specialTd} style={{ width: '13%' }}>
                <div>运费金额</div>
                <div>(元)</div>
              </div>
              <div className={styles.theadTd} style={{ width: '10%' }}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '30%' }}>
                <div className={styles.lastTop}>吨均运费(元)</div>
                <div className={styles.lastBottom}>
                  <div style={{ width: '33.3%' }}>{moment(dateRange).format('MM')}月</div>
                  <div style={{ width: '33.3%' }}>
                    {moment(dateRange).subtract(1, 'M').format('MM')}月
                  </div>
                  <div style={{ width: '33.3%' }}>同比</div>
                </div>
              </div>
            </div>
            <div className={styles.rightTableBody}>
              {dataSource.map((item, index) => {
                return (
                  <div
                    className={styles.tableTr}
                    style={{ color: item.unloading_farm === '合计' ? '#00F6FF' : '#fff' }}
                  >
                    <div className={`${styles.tableTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                      {index + 1}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      {item.unloading_farm}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      {item.car_num}
                    </div>
                    <div className={styles.tableTd} style={{ width: '13%' }}>
                      {item.load_radio}
                      {item.load_radio ? '%' : ''}
                    </div>
                    <div className={`${styles.tableTd}`} style={{ width: '13%' }}>
                      {item.goods_num}
                    </div>
                    <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                      {item.goods_num}
                    </div>
                    <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                      {item.avg_num_m}
                    </div>
                    <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                      {item.avg_num}
                    </div>
                    <div
                      className={`${styles.tableTd}`}
                      style={{ width: '10%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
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
