/*
 * @fileTile:
 * @Description: 猪只运输情况
 * @Autor: zsf
 * @Date: 2024-06-14 09:48:31
 * @LastEditTime: 2024-07-02 15:18:55
 */
import React, { useState, useEffect } from 'react';
import styles from './dataSummary.less';
import { Space, DatePicker, Table, message } from 'antd';
import { IMAGE_PATH, DATE_RANGE } from '@/utils/common';
import classNames from 'classnames';
import { getMomentDate } from '@/utils/utils';
import moment from 'moment';
import { getPigTransportMonthStatistics, getPigTransportMonthByGoodsType } from '@/services/Screen';
import { Loading } from '@/components/Loading';
import CustomIcon from '@/utils/CustomIcon';
import e from 'express';

interface DataType {
  avg_num: number;
  avg_num_m: number;
  car_num: number;
  goods_num: number;
  goods_type: string;
  load_radio: number;
  radio_m: number;
}
export default function PigTransport() {
  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: 50,
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '装车地点',
      dataIndex: 'time',
      key: 'time',
      ellipsis: true,
    },
    {
      title: '车次',
      dataIndex: 'time',
      key: 'time',
      ellipsis: true,
    },
    {
      title: '装车头数',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: '车均头数',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
  ];
  //  总日期筛选
  const [dateRange, setDateRange] = useState(moment().format('YYYY-MM')); //选择猪场
  const [currentKey, setCurrentKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [dataList, setDataList] = useState<DataType[]>([]); //主表格数据
  const [dataSource, setDataSource] = useState<any[]>([]); //子表格数据
  const [sortBy, setSortBy] = useState('ASC'); //子表格数据排序
  const queryPigTransportMonthStatistics = (month: any) => {
    setLoading(true);
    getPigTransportMonthStatistics({
      startMonth: moment(month).format('YYYY-MM'),
    }).then((res: any) => {
      // moment获取上个月
      if (res.code === 200) {
        const data = res.data;
        //总车次
        const car_num = data.reduce((prev: any, next: any) => {
          return prev + (next.car_num || 0);
        }, 0);
        //上月总车次
        const car_num_m = data.reduce((prev: any, next: any) => {
          return prev + (next.car_num_m || 0);
        }, 0);
        // 总头数
        const goods_num = data.reduce((prev: any, next: any) => {
          return prev + (next.goods_num || 0);
        }, 0);
        // 总头数-上月
        const goods_num_m = data.reduce((prev: any, next: any) => {
          return prev + (next.goods_num_m || 0);
        }, 0);
        // 满载率
        const load_radio = data.reduce((prev: any, next: any) => {
          return prev + next.load_radio || 0;
        }, 0);
        // 平均头数=总头数/车次
        // 本月平均头数
        const avg_num = car_num ? (goods_num / car_num).toFixed(2) : 0;
        // 平均头数_上月=总头数/车次()上月
        const avg_num_m = car_num_m ? (goods_num_m / car_num_m).toFixed(2) : 0;
        // 环比
        const radio_m = avg_num_m ? (((Number(avg_num) - Number(avg_num_m)) / Number(avg_num_m)) * 100).toFixed(2) : 0;
        const totalData = {
          goods_type: '合计',
          car_num, //车次
          goods_num, //总头数
          load_radio: '-',
          avg_num,
          avg_num_m, //上期
          radio_m,
        };
        const dataList = [...data, totalData];
        setDataList(data.length ? dataList : []);
        if (Array.isArray(data) && data.length) {
          setDataList(dataList);
          handleSelect(dataList[0], month);
        } else {
          setDataList([]);
          setDataSource([]);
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
  }, []);

  const handleSelect = (item: any, month: any) => {
    setCurrentKey(item.goods_type);
    getPigTransportMonthByGoodsType({
      startMonth: moment(month).format('YYYY-MM'),
      goodsType: item.goods_type,
    }).then((res) => {
      if (res.code === 200) {
        const data = res.data;
        //总车次
        const car_num = data.reduce((prev: any, next: any) => {
          return prev + (next.car_num || 0);
        }, 0);
        //总车次
        const goods_num = data.reduce((prev: any, next: any) => {
          return prev + (next.goods_num || 0);
        }, 0);
        //总车次
        const car_num_m = data.reduce((prev: any, next: any) => {
          return prev + (next.car_num_m || 0);
        }, 0);
        //总车次
        const goods_num_m = data.reduce((prev: any, next: any) => {
          return prev + (next.goods_num_m || 0);
        }, 0);
        const avg_num = car_num ? (goods_num / car_num).toFixed(2) : 0;
        const avg_num_m = car_num_m ? (goods_num_m / car_num_m).toFixed(2) : 0;
        // 满载率
        const load_radio = data.reduce((prev: any, next: any) => {
          return prev + (next.load_radio || 0);
        }, 0);
        const radio_m = avg_num_m ? (((Number(avg_num) - Number(avg_num_m)) / Number(avg_num_m)) * 100).toFixed(2) : 0;
        const totalData = {
          loading_farm: '合计',
          car_num,
          load_radio: '-',
          goods_num,
          avg_num,
          avg_num_m,
          radio_m,
        };
        // data按照car_num升序排列
        const new_data = data.sort((a: any, b: any) => {
          return a.car_num - b.car_num;
        });
        const dataList = [...new_data, totalData];
        setDataSource(dataList);
        setLoading(false);
      } else {
        setDataSource([]);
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
    let new_dataSource = dataSource.filter((item) => item.loading_farm !== '合计');
    const total_data = dataSource.find((item) => item.loading_farm === '合计');
    let new_data = new_dataSource;
    if (value === 'ASC') {
      // data按照car_num升序排列
      new_data = new_dataSource.sort((a: any, b: any) => {
        return a.car_num - b.car_num;
      });
    } else {
      // data按照car_num降序排列
      new_data = new_dataSource.sort((a: any, b: any) => {
        return b.car_num - a.car_num;
      });
    }
    const dataList = [...new_data, total_data];
    setDataSource(dataList);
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
            getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
          />
          {/* <div className={styles.exportBtn}>导出</div> */}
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
                      key={item.goods_type}
                      className={classNames({
                        [styles.tableTr]: true,
                        [styles.tableTrActive]: currentKey === item.goods_type,
                      })}
                      onClick={() => {
                        if (item.goods_type === '合计') return;
                        handleSelect(item, dateRange);
                      }}
                      style={{ color: item.goods_type === '合计' ? '#00F6FF' : '#fff' }}
                    >
                      <div
                        className={classNames({
                          [styles.tableTd]: true,
                          [styles.tableTdActive]: currentKey === item.goods_type,
                        })}
                        style={{ width: '15%' }}
                        title={item.goods_type}
                      >
                        {item.goods_type}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '10%' }}
                        title={item.car_num ? item.car_num.toString() : ''}
                      >
                        {item.car_num}
                      </div>
                      {item.goods_type === '合计' ? (
                        <div
                          className={styles.tableTd}
                          style={{ width: '15%' }}
                          title={`${item.load_radio} ${item.load_radio ? '%' : ''}`}
                        >
                          -
                        </div>
                      ) : (
                        <div
                          className={styles.tableTd}
                          style={{ width: '15%' }}
                          title={`${item.load_radio} ${item.load_radio ? '%' : ''}`}
                        >
                          {item.load_radio}
                          {item.load_radio ? '%' : ''}
                        </div>
                      )}

                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.goods_num ? item.goods_num.toString() : ''}
                      >
                        {item.goods_num}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.avg_num ? item.avg_num.toString() : ''}
                      >
                        {item.avg_num}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '15%' }}
                        title={item.avg_num_m ? item.avg_num_m.toString() : ''}
                      >
                        {item.avg_num_m}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '15%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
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
                      key={item.loading_farm}
                      className={styles.tableTr}
                      style={{ color: item.loading_farm === '合计' ? '#00F6FF' : '#fff' }}
                    >
                      <div
                        className={`${styles.tableTd} ${styles.firstTd}`}
                        style={{ width: '8%' }}
                      >
                        {index + 1}
                      </div>
                      <div
                        className={styles.tableTd}
                        style={{ width: '22%' }}
                        title={item.loading_farm}
                      >
                        {item.loading_farm}
                      </div>
                      <div className={styles.tableTd} style={{ width: '10%' }} title={item.car_num}>
                        {item.car_num}
                      </div>
                      {item.loading_farm === '合计' ? (
                        <div
                          className={styles.tableTd}
                          style={{ width: '10%' }}
                          title={`${item.load_radio}${item.load_radio ? '%' : ''}`}
                        >
                          -
                        </div>
                      ) : (
                        <div
                          className={styles.tableTd}
                          style={{ width: '10%' }}
                          title={`${item.load_radio}${item.load_radio ? '%' : ''}`}
                        >
                          {item.load_radio}
                          {item.load_radio ? '%' : ''}
                        </div>
                      )}

                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '14%' }}
                        title={item.goods_num}
                      >
                        {item.goods_num}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10.8%' }}
                        title={item.avg_num}
                      >
                        {item.avg_num}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '10.8%' }}
                        title={item.avg_num_m}
                      >
                        {item.avg_num_m}
                      </div>
                      <div
                        className={`${styles.tableTd}`}
                        style={{ width: '14.4%', color: item.radio_m > 0 ? '#00FF55' : '#FF3434' }}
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
