/*
 * @fileTile:
 * @Description: 月度发运数据
 * @Autor: zsf
 * @Date: 2024-07-11 09:38:54
 * @LastEditTime: 2024-07-15 16:14:04
 */
import React, { useState, useEffect } from 'react';
import styles from '../dataSummary.less';
import { getMomentDate } from '@/utils/utils';
import { Button, DatePicker, Table } from 'antd';
import moment from 'moment';
import { IMAGE_PATH } from '@/utils/common';
import { getFoodMonthTransportTotal, getFoodMonthFreightTotal } from '@/services/Screen';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
const columns1 = [
  {
    title: '月份',
    dataIndex: 'month',
    key: 'month',
    width: '10%',
  },
  {
    title: '发车数量',
    dataIndex: 'cnt',
    key: 'cnt',
    width: '10%',
  },
];
export default function MonthlyData(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;
  const [loading, setLoading] = useState(false); //表格
  const [columns, setColumns] = useState(columns1); //表格
  const [dataList, setDataList] = useState([]); //表格
  const [freightList, setFreightList] = useState([]);
  const [freightLoading, setFreightLoading] = useState(false);
  // 发车情况
  const queryFoodMonthTransportTotal = () => {
    setLoading(true);
    getFoodMonthTransportTotal({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      // startMonth: '2024-05',
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        // 取出car_type_desc不等于1的数据作为列数据
        const cols = res.data?.cols || [];
        const columns_copy = cols.map((item, index) => {
          return {
            title: item,
            dataIndex: item,
            key: item,
            width: (80 / cols.length).toFixed(2) + '%',
            isCarType: true,
          };
        });
        const newColumns = columns1.concat(columns_copy);
        setColumns(newColumns);
        setDataList(res.data.data);
        setLoading(false);
      } else {
        setLoading(false);
        setDataList([]);
        setColumns(columns1);
      }
    });
    queryFoodMonthFreightTotal();
  };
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
      }
    });
  };

  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryFoodMonthTransportTotal();
    }
  }, [isOpenDatePanel, deptNoStr, currentMonth]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodMonthTransportTotal();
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
        <div>月度发运数据</div>
      </div>
      <div className={styles.monthlyDataContent}>
        <div className={styles.departureCondition}>
          <div className={styles.tableTitle}>发车情况</div>
          <Table
            dataSource={dataList}
            columns={columns.map((item, index) => {
              if (item.isCarType) {
                return {
                  ...item,
                  render: (text: string, record: any) => {
                    const { values, month } = record;
                    return getColumnItem(
                      Array.isArray(values) && values.length > 0 ? values[index - 2] : '',
                      month,
                    );
                  },
                };
              } else {
                return {
                  ...item,
                  render: (text: string, record: any, index: number) => {
                    if (item.dataIndex === 'cnt') {
                      return getColumnItem(record[item.dataIndex], record.month);
                    }
                    return <span>{record[item.dataIndex]}</span>;
                  },
                };
              }
            })}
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
    </div>
  );
}
