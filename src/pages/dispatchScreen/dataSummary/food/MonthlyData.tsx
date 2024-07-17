/*
 * @fileTile:
 * @Description: 月度发运数据
 * @Autor: zsf
 * @Date: 2024-07-11 09:38:54
 * @LastEditTime: 2024-07-16 11:16:52
 */
import React, { useState, useEffect } from 'react';
import styles from '../dataSummary.less';
import { message, Table } from 'antd';
import moment from 'moment';
import { IMAGE_PATH } from '@/utils/common';
import { getFoodMonthFreightTotal } from '@/services/Screen';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';

export default function MonthlyData(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;
  const [freightList, setFreightList] = useState([]);
  const [freightLoading, setFreightLoading] = useState(false);

  // 发车情况
  const queryFoodMonthFreightTotal = () => {
    setFreightLoading(true);
    getFoodMonthFreightTotal({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      // startMonth: '2024-05',
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        setFreightList(res.data);
        setFreightLoading(false);
      } else {
        setFreightLoading(false);
        message.error(res.msg || '月度运费情况请求失败');
      }
    });
  };

  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryFoodMonthFreightTotal();
    }
  }, [isOpenDatePanel, deptNoStr, currentMonth]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodMonthFreightTotal();
    }
  }, [refreshFlag]);

  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  const getColumnItem = (value: any, name: string) => {
    return (
      <span style={{ color: name === '环比' ? (value > 0 ? '#FF2C2C' : '#00FF55') : '#fff' }}>
        {value || 0}
        {name === '环比' ? (value ? '%' : '') : ''}
        {name === '环比' ? (
          value > 0 ? (
            <ArrowUpOutlined />
          ) : value < 0 ? (
            <ArrowDownOutlined />
          ) : (
            ''
          )
        ) : (
          ''
        )}
      </span>
    );
  };
  const columns2 = [
    {
      title: '月份',
      dataIndex: 'month',
      key: 'month',
      width: '10%',
    },
    {
      title: '实际结算里程(KM)',
      dataIndex: 'mileage',
      key: 'mileage',
      width: '18%',
      render: (text: any, record: any) => {
        const { mileage, month } = record;
        return getColumnItem(mileage, month);
      },
    },
    {
      title: '运费结算(元)',
      dataIndex: 'amount',
      key: 'amount',
      width: '15%',
      render: (text: any, record: any) => {
        const { amount, month } = record;
        return getColumnItem(amount, month);
      },
    },
    {
      title: '配送吨位',
      dataIndex: 'weight',
      key: 'weight',
      width: '15%',
      render: (text: any, record: any) => {
        const { weight, month } = record;
        return getColumnItem(weight, month);
      },
    },
    {
      title: '配送吨位运费',
      dataIndex: 'amount_avg_ton',
      key: 'amount_avg_ton',
      width: '15%',
      render: (text: any, record: any) => {
        const { amount_avg_ton, month } = record;
        return getColumnItem(amount_avg_ton, month);
      },
    },
    {
      title: '最大装载量(吨)',
      dataIndex: 'gross_weight',
      key: 'gross_weight',
      width: '15%',
      render: (text: any, record: any) => {
        const { gross_weight, month } = record;
        return getColumnItem(gross_weight, month);
      },
    },
    {
      title: '装载率(%)',
      dataIndex: 'load_radio',
      key: 'load_radio',
      width: '12%',
      render: (text: any, record: any) => {
        const { load_radio, month } = record;
        return (
          <span
            style={{ color: month === '环比' ? (load_radio > 0 ? '#FF2C2C' : '#00FF55') : '#fff' }}
          >
            {load_radio}
            {load_radio ? '%' : ''}
            {month === '环比' ? (
              load_radio > 0 ? (
                <ArrowUpOutlined />
              ) : load_radio < 0 ? (
                <ArrowDownOutlined />
              ) : (
                ''
              )
            ) : (
              ''
            )}
          </span>
        );
      },
    },
  ];
  return (
    <div className={styles.MonthlyDataWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度运费情况</div>
      </div>
      <div className={styles.monthlyDataContent}>
        <Table
          dataSource={freightList}
          columns={columns2}
          className={styles.normalTableWarp}
          pagination={false}
          size="small"
          loading={freightLoading}
          locale={locale}
          bordered
        />
      </div>
    </div>
  );
}
