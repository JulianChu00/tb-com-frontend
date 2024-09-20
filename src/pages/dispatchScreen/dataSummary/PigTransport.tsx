/*
 * @fileTile:
 * @Description: 猪只运输情况
 * @Autor: zsf
 * @Date: 2024-06-14 09:48:31
 * @LastEditTime: 2024-09-09 16:58:30
 */
import React, { useState, useEffect } from 'react';
import styles from './dataSummary.less';
import { Space, DatePicker, Table, message, Button } from 'antd';
import { IMAGE_PATH, DATE_RANGE } from '@/utils/common';
import classNames from 'classnames';
import { exportData, getMomentDate } from '@/utils/utils';
import moment from 'moment';
import { getPigTransportMonthStatistics, getPigTransportMonthByGoodsType } from '@/services/Screen';
import { Loading } from '@/components/Loading';
import CustomIcon from '@/utils/CustomIcon';

export default function PigTransport(props: any) {
  const { deptNoStr, refreshFlag } = props;
  //  总日期筛选
  const [dateRange, setDateRange] = useState(moment().format('YYYY-MM')); //选择猪场
  const [currentKey, setCurrentKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [dataList, setDataList] = useState([]); //主表格数据
  const [dataSource, setDataSource] = useState<any[]>([]); //子表格数据
  const [sortBy, setSortBy] = useState('ASC'); //子表格数据排序
  const [exportLoading, setExportLoading] = useState(false); //子表格数据排序
  const queryPigTransportMonthStatistics = (month: any) => {
    setLoading(true);
    getPigTransportMonthStatistics({
      startMonth: moment(month).format('YYYY-MM'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      // moment获取上个月
      if (res.code === 200) {
        const data = res.data;
        if (Array.isArray(data) && data.length) {
          setDataList(data);
          handleSelect(data[0], month);
        } else {
          setDataList([]);
          setDataSource([]);
          setCurrentKey('');
        }
        setLoading(false);
      } else {
        message.error(res.msg || '查询运输情况失败');
        setDataList([]);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    queryPigTransportMonthStatistics(dateRange);
  }, [deptNoStr, refreshFlag]);

  const handleSelect = (item: any, month: any) => {
    setCurrentKey(item.name);
    getPigTransportMonthByGoodsType({
      startMonth: moment(month).format('YYYY-MM'),
      goodsType: item.name,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res) => {
      if (res.code === 200) {
        const data = res.data;
        // data按照car_num升序排列
        const new_data = data.sort((a: any, b: any) => {
          return a.car_num - b.car_num;
        });
        setDataSource(new_data);
        setLoading(false);
      } else {
        setDataSource([]);
        message.error(res.msg || '查询运输明细失败');
        setLoading(false);
      }
    });
  };
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
    queryPigTransportMonthStatistics(dateString);
  };
  const handleSort = () => {
    const value = sortBy === 'ASC' ? 'DESC' : 'ASC';
    setSortBy(value);
    let new_dataSource = dataSource.filter((item) => item.name !== '合计');
    const total_data = dataSource.find((item) => item.name === '合计');
    let new_data = new_dataSource;
    if (value === 'ASC') {
      // data按照car_num升序排列
      new_data = new_dataSource.sort((a: any, b: any) => {
        return a.carNum - b.carNum;
      });
    } else {
      // data按照car_num降序排列
      new_data = new_dataSource.sort((a: any, b: any) => {
        return b.carNum - a.carNum;
      });
    }
    const dataList = [...new_data, total_data];
    setDataSource(dataList);
  };
  // 导出
  const handleDownload = () => {
    setExportLoading(true);
    exportData(
      '/logistics/bigPlatformPig/exportPigTransportMonthStatistics',
      { startMonth: moment(dateRange).format('YYYY-MM') },
      setExportLoading,
      `猪只运输情况汇总_${moment(dateRange).format('YYYY-MM')}`,
    );
  };
  return (
    <div className={styles.pigTransportWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>猪只运输情况汇总(默认展示当月)</div>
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
        <div className={`${styles.tableWarp} ${styles.pigTableWarp}`}>
          <Loading show={loading} tip="加载中..." />
        </div>
      ) : (
        <div className={`${styles.tableWarp} ${styles.pigTableWarp}`}>
          <div className={styles.leftTableBox}>
            <div className={styles.leftTableHeader}>
              <div style={{ width: '15%' }} className={styles.normalTd}>
                猪只类型
              </div>
              <div style={{ width: '10%' }} className={styles.normalTd}>
                车次
              </div>
              <div style={{ width: '15%' }} className={styles.normalTd}>
                满载率
              </div>
              <div style={{ width: '15%' }} className={styles.normalTd}>
                总头数
              </div>
              <div className={styles.lastTd} style={{ width: '45%' }}>
                <div className={styles.lastTop}>平均头数</div>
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
              <div className={styles.leftPigTableBody}>
                {dataList.map((item) => {
                  return (
                    <div
                      key={item.name}
                      className={classNames({
                        [styles.tableTr]: true,
                        [styles.tableTrActive]: currentKey === item.name,
                      })}
                      onClick={() => {
                        if (item.name === '合计') return;
                        handleSelect(item, dateRange);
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
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={item.carNum ? item.carNum.toString() : ''}
                      >
                        {item.carNum || 0}
                      </div>

                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={`${item.loadRadio} ${item.loadRadio ? '%' : ''}`}
                      >
                        {item.loadRadio || 0}
                        {item.loadRadio ? '%' : ''}
                      </div>

                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.goodsNum ? item.goodsNum.toString() : ''}
                      >
                        {item.goodsNum || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.avgNum ? item.avgNum.toString() : ''}
                      >
                        {item.avgNum || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.avgNumM ? item.avgNumM.toString() : ''}
                      >
                        {item.avgNumM || 0}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{
                          width: '15%',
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
              <div className={styles.leftPigTableBodyNo}>
                <img src={`${IMAGE_PATH}/screen/nodata.png`} />
                <div>暂无数据</div>
              </div>
            )}
          </div>
          <div className={styles.middleBox}>
            <div className={styles.middleImg}>
              <img src={`${IMAGE_PATH}/screen/icon14_qw.png`} />
            </div>
            <div className={styles.middleText}>{currentKey}运输情况</div>
          </div>
          <div className={styles.rightTableBox}>
            <div className={styles.rightTableHeader}>
              <div className={`${styles.theadTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                序号
              </div>
              <div className={styles.theadTd} style={{ width: '22%' }}>
                装车地点
              </div>
              <div
                className={styles.theadTd}
                style={{ width: '10%', cursor: 'pointer' }}
                onClick={handleSort}
              >
                车次
                <CustomIcon
                  type="icon-a-lujing1"
                  style={{ transform: sortBy === 'DESC' ? 'scaleY(-1)' : '' }}
                />
              </div>
              <div className={styles.theadTd} style={{ width: '10%' }}>
                满载率
              </div>
              <div className={styles.theadTd} style={{ width: '14%' }}>
                装车头数
              </div>
              <div className={styles.lastTd} style={{ width: '36%' }}>
                <div className={styles.lastTop}>车均头数</div>
                <div className={styles.lastBottom}>
                  <div style={{ width: '30%' }}>{moment(dateRange).format('MM')}月</div>
                  <div style={{ width: '30%' }}>
                    {moment(dateRange).subtract(1, 'M').format('MM')}月
                  </div>
                  <div style={{ width: '40%' }}>环比</div>
                </div>
              </div>
            </div>
            {Array.isArray(dataSource) && dataSource.length ? (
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
                      <div className={styles.tableTd} style={{ width: '22%' }} title={item.name}>
                        {item.name}
                      </div>
                      <div className={styles.tableTd} style={{ width: '10%' }} title={item.carNum}>
                        {item.carNum || 0}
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
                        className={`${styles.tableTd}`}
                        style={{ width: '14%' }}
                        title={item.goodsNum}
                      >
                        {item.goodsNum || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10.8%' }}
                        title={item.avgNum}
                      >
                        {item.avgNum || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10.8%' }}
                        title={item.avgNumM}
                      >
                        {item.avgNumM || 0}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{
                          width: '14.4%',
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
              <div className={styles.leftPigTableBodyNo}>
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
