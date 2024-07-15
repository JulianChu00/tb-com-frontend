/*
 * @fileTile:
 * @Description: 月度大区运费
 * @Autor: zsf
 * @Date: 2024-07-11 10:41:39
 * @LastEditTime: 2024-07-15 16:45:40
 */
import React, { useState } from 'react';
import styles from '../dataSummary.less';
import { Table } from 'antd';
import { IMAGE_PATH } from '@/utils/common';

export default function RegionData() {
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
  const columns = [
    {
      title: '大区',
      dataIndex: 'name',
      key: 'name',
      width: '7%',
    },
    {
      title: '月份',
      dataIndex: 'name',
      key: 'name',
      width: '6%',
    },
    {
      title: '发车数量',
      dataIndex: 'name',
      key: 'name',
      width: '9%',
    },
    {
      title: (
        <>
          车型
          <br />
          4.2米
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      width: '8%',
      align: 'center',
      className: 'specialTd',
    },
    {
      title: (
        <>
          车型
          <br />
          6.8/7.6米
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: (
        <>
          车型
          <br />
          8.6/9.6米
        </>
      ),

      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: (
        <>
          车型
          <br />
          13/15米
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: (
        <>
          实际结算
          <br />
          里程(KM)
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: '结算运费(元)',
      dataIndex: 'name',
      key: 'name',
      className: 'specialTd',
      align: 'center',
      width: '8%',
    },
    {
      title: '配送吨位',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: (
        <>
          配送吨位
          <br />
          运费(元)
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '8%',
    },
    {
      title: (
        <>
          最大装载
          <br />
          量(吨)
        </>
      ),
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '7%',
    },
    {
      title: '装载率(%)',
      dataIndex: 'name',
      key: 'name',
      align: 'center',
      className: 'specialTd',
      width: '7%',
    },
  ];
  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  return (
    <div className={styles.regionDataWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区运费数据</div>
      </div>
      <div className={styles.tableContent}>
        <Table
          dataSource={dataList}
          columns={columns}
          className={styles.normalTableWarp}
          pagination={false}
          size="small"
          loading={loading}
          locale={locale}
          bordered
          scroll={{ y: 500 }}
        />
      </div>
    </div>
  );
}
