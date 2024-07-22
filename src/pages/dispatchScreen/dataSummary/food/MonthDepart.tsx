/*
 * @fileTile:
 * @Description: 月度发车
 * @Autor: zsf
 * @Date: 2024-07-16 11:30:34
 * @LastEditTime: 2024-07-22 19:46:28
 */

import React, { useState, useEffect } from 'react';
import styles from '../dataSummary.less';
import { getMomentDate } from '@/utils/utils';
import { Button, DatePicker, message, Table, Tooltip } from 'antd';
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
export default function MonthDepart(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;
  const [loading, setLoading] = useState(false); //表格
  const [columns, setColumns] = useState(columns1); //表格
  const [dataList, setDataList] = useState([]); //表格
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
        message.error(res.msg || '月度发车情况请求失败');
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

  return (
    <div className={styles.regionDataWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度发车情况（此处统计调度人员已确认的单据）</div>
       
      </div>
      <div className={styles.monthlyDataContent}>
        <div className={styles.departureCondition}>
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
      </div>
    </div>
  );
}
