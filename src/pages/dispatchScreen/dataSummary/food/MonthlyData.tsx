/*
 * @fileTile:
 * @Description: 月度发运数据
 * @Autor: zsf
 * @Date: 2024-07-11 09:38:54
 * @LastEditTime: 2024-07-11 10:39:08
 */
import React, { useState } from 'react';
import styles from '../dataSummary.less';
import { getMomentDate } from '@/utils/utils';
import { Button, DatePicker, Table } from 'antd';
import moment from 'moment';
import { IMAGE_PATH } from '@/utils/common';

export default function MonthlyData() {
  const [dateRange, setDateRange] = useState(moment().format('YYYY-MM')); //选择猪场
  const [loading, setLoading] = useState(false); //表格
  const [dataList, setDataList] = useState([
    {
      name: '6月',
    },
    {
      name: '7月',
    },
    {
      name: '环比',
    },
  ]); //表格
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
    // queryPigTransportMonthStatistics(dateString);
  };
  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  const columns1 = [
    {
      title: '月份',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '发车数量',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
    {
      title: '车型4.2米',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
    {
      title: '车型6.8/7.6米',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
    {
      title: '车型8.6/9.6米',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
    {
      title: '车型13/15米',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
  ];
  const columns2 = [
    {
      title: '月份',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '实际结算里程(KM)',
      dataIndex: 'name',
      key: 'name',
      width: '18%',
    },
    {
      title: '运费结算(元)',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
    },
    {
      title: '配送吨位',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
    },
    {
      title: '配送吨位运费',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
    },
    {
      title: '最大装载量(吨)',
      dataIndex: 'name',
      key: 'name',
      width: '15%',
    },
    {
      title: '装载率(%)',
      dataIndex: 'name',
      key: 'name',
      width: '12%',
    },
  ];
  return (
    <div className={styles.MonthlyDataWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度发运数据</div>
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
        </div>
      </div>
      <div className={styles.monthlyDataContent}>
        <div className={styles.departureCondition}>
          <div className={styles.tableTitle}>发车情况</div>
          <Table
            dataSource={dataList}
            columns={columns1}
            className={styles.normalTableWarp}
            pagination={false}
            size="small"
            loading={loading}
            locale={locale}
            bordered
          />
        </div>
        <div className={styles.freightSituation}>
          <div className={styles.tableTitle}>运费情况</div>
          <Table
            dataSource={dataList}
            columns={columns2}
            className={styles.normalTableWarp}
            pagination={false}
            size="small"
            loading={loading}
            locale={locale}
            bordered
          />
        </div>
      </div>
    </div>
  );
}
