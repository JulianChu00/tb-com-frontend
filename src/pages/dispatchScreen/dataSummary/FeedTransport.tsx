/*
 * @fileTile:
 * @Description: 饲料运输情况
 * @Autor: zsf
 * @Date: 2024-06-25 10:21:52
 * @LastEditTime: 2024-09-09 16:58:05
 */

import React, { useState, useEffect } from 'react';
import styles from './dataSummary.less';
import { Space, DatePicker, Table, Button, message } from 'antd';
import { IMAGE_PATH, DATE_RANGE } from '@/utils/common';
import classNames from 'classnames';
import { exportData, getMomentDate } from '@/utils/utils';
import moment from 'moment';
import { getFeedTransportMonthStatistics, getFeedTransportMonthList } from '@/services/Screen';
import { Loading } from '@/components/Loading';
export default function PigTransport(props: any) {
  const { deptNoStr, refreshFlag } = props;
  //  总日期筛选
  const [dateRange, setDateRange] = useState(moment().format('YYYY-MM')); //选择猪场
  const [currentKey, setCurrentKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [subLoading, setSubLoading] = useState(false);
  const [dataList, setDataList] = useState([]); //主表格数据
  const [dataSource, setDataSource] = useState<any[]>([]); //子表格数据
  const [tabActive, setTabActive] = useState('farm'); //子表格数据
  const [exportLoading, setExportLoading] = useState(false); //子表格数据排序
  const queryFeedTransportMonthStatistics = (month: any, type: string) => {
    setLoading(true);
    getFeedTransportMonthStatistics({
      startMonth: moment(month).format('YYYY-MM'),
      type: type,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      // moment获取上个月
      if (res.code === 200) {
        const data = res.data;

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
        setDataList([]);
        setDataSource([]);
        message.error(res.msg || '饲料运输情况查询失败');
      }
    });
  };
  useEffect(() => {
    queryFeedTransportMonthStatistics(dateRange, tabActive);
  }, [deptNoStr, refreshFlag]);

  const handleSelect = (item: any, month: any, type: string) => {
    setCurrentKey(item.name);
    setSubLoading(true);
    getFeedTransportMonthList({
      startMonth: moment(month).format('YYYY-MM'),
      value: item.name,
      type: type,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res) => {
      if (res.code === 200) {
        const data = res.data;
        setDataSource(data);
        setLoading(false);
        setSubLoading(false);
      } else {
        setLoading(false);
        setSubLoading(false);
        message.error(res.msg || '运输情况明细查询失败');
      }
    });
  };
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
    queryFeedTransportMonthStatistics(dateString, tabActive);
  };
  const handleDownload = () => {
    const nameMap = {
      farm: '猪场',
      factory: '代工厂',
    };
    setExportLoading(true);
    exportData(
      '/logistics/bigPlatformPig/exportFeedTransportMonthStatistics',
      {
        startMonth: moment(dateRange).format('YYYY-MM'),
        type: tabActive,
      },
      setExportLoading,
      `饲料运输情况汇总（${nameMap[tabActive]}维度）_${moment(dateRange).format('YYYY-MM')}`,
    );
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
            popupClassName={styles.datePickerPopup}
            getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
          />
          <Button
            className={styles.exportBtn}
            disabled={exportLoading}
            loading={exportLoading}
            onClick={handleDownload}
          >
            导出
          </Button>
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
              <div style={{ width: '18%' }} className={styles.normalTd}>
                {tabActive === 'farm' ? '猪场' : '代工厂'}
              </div>
              <div style={{ width: '9%' }} className={styles.normalTd}>
                车次
              </div>
              <div style={{ width: '10%' }} className={styles.specialTd}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div style={{ width: '10%' }} className={styles.specialTd}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div style={{ width: '10%' }} className={styles.specialTd}>
                <div>运费金额</div>
                <div>(元)</div>
              </div>
              <div style={{ width: '10%' }} className={styles.normalTd}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '33%' }}>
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
            {Array.isArray(dataList) && dataList.length ? (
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
                        style={{ width: '18%' }}
                        title={item.name}
                      >
                        {item.name}
                      </div>
                      <div className={styles.tableTd} style={{ width: '9%' }} title={item.carNum}>
                        {item.carNum || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={item.avgMileage}
                      >
                        {item.avgMileage || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={item.goodsWeight}
                      >
                        {item.goodsWeight || 0}
                      </div>
                      <div className={styles.tableTd} style={{ width: '10%' }} title={item.amount}>
                        {item.amount || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={`${item.loadRadio}${item.loadRadio ? '%' : ''}`}
                      >
                        {item.loadRadio || 0}
                        {item.loadRadio ? '%' : ''}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '11%' }}
                        title={item.amountPreTon}
                      >
                        {item.amountPreTon || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '11%' }}
                        title={item.amountPreTonM}
                      >
                        {item.amountPreTonM || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{
                          width: '11%',
                          color: item.radioM ? (item.radioM > 0 ? '#00FF55' : '#FF3434') : '#fff',
                        }}
                        title={
                          item.radioM
                            ? `${item.radioM > 0 ? '+' : ''}${item.radioM}${item.radioM ? '%' : ''}`
                            : '-'
                        }
                      >
                        {item.radioM > 0 ? '+' : ''}
                        {item.radioM || '-'}
                        {item.radioM ? '%' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={styles.leftFeedTableBodyNo}>
                <img src={`${IMAGE_PATH}/screen/nodata.png`} />
                <div>暂无数据</div>
              </div>
            )}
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
              <div className={styles.theadTd} style={{ width: '19%' }}>
                猪场
              </div>
              <div className={styles.specialTd} style={{ width: '10%' }}>
                <div>平均运距</div>
                <div>(km)</div>
              </div>
              <div className={styles.specialTd} style={{ width: '10%' }}>
                <div>运输重量</div>
                <div>(吨)</div>
              </div>
              <div className={styles.specialTd} style={{ width: '10%' }}>
                <div>运费金额</div>
                <div>(元)</div>
              </div>
              <div className={styles.theadTd} style={{ width: '10%' }}>
                满载率
              </div>
              <div className={styles.lastTd} style={{ width: '33%' }}>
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
            {subLoading ? (
              <div className={styles.rightTableBody}>
                <Loading show={subLoading} tip="加载中" />
              </div>
            ) : Array.isArray(dataSource) && dataSource.length ? (
              <div className={styles.rightTableBody}>
                {dataSource.map((item, index) => {
                  return (
                    <div
                      key={`${item.name}${index}`}
                      className={styles.tableTr}
                      style={{ color: item.name === '合计' ? '#00F6FF' : '#fff' }}
                    >
                      <div
                        className={`${styles.tableTd} ${styles.firstTd}`}
                        style={{ width: '8%' }}
                      >
                        {index + 1}
                      </div>
                      <div className={styles.tableTd} style={{ width: '19%' }} title={item.name}>
                        {item.name}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={item.avgMileage}
                      >
                        {item.avgMileage || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10%' }}
                        title={item.goodsWeight}
                      >
                        {item.goodsWeight || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10%' }}
                        title={item.amount}
                      >
                        {item.amount || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10%' }}
                        title={`${item.loadRadio} ${item.loadRadio ? '%' : ''}`}
                      >
                        {item.loadRadio || 0}
                        {item.loadRadio ? '%' : ''}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '11%' }}
                        title={item.amountPreTon}
                      >
                        {item.amountPreTon || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '11%' }}
                        title={item.amountPreTonM}
                      >
                        {item.amountPreTonM || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{
                          width: '11%',
                          color: item.radioM ? (item.radioM > 0 ? '#00FF55' : '#FF3434') : '#fff',
                        }}
                        title={
                          item.radioM
                            ? `${item.radioM > 0 ? '+' : ''}${item.radioM}${item.radioM ? '%' : ''}`
                            : '-'
                        }
                      >
                        {item.radioM > 0 ? '+' : ''}
                        {item.radioM || '-'}
                        {item.radioM ? '%' : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={styles.leftFeedTableBodyNo}>
                <img src={`${IMAGE_PATH}/screen/nodata.png`} />
                <div>暂无数据</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
