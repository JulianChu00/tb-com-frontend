/*
 * @fileTile:
 * @Description: 月度大区运费
 * @Autor: zsf
 * @Date: 2024-07-11 10:41:39
 * @LastEditTime: 2024-07-16 10:41:20
 */
import React, { useState, useEffect } from 'react';
import styles from '../dataSummary.less';
import { Table } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { getFoodMonthDeptFreight } from '@/services/Screen';
import moment from 'moment';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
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

const getRowSpanData = (dataSource, field1) => {
  // 先按照字段排序 以免合并行数据时发生错乱
  // let data = dataSource.sort((a, b) => {
  //   return compareFunc(a[field1], b[field1]);
  // });

  const new_list = dataSource.map((item, index) => {
    return {
      ...item,
      index,
    };
  });
  let zones = new_list.map((item) => item[field1]);
  let obj = {};
  zones.forEach((item) => {
    obj[item] = obj[item] + 1 || 1;
  });

  // 按照字段名称合并行
  let dataList = new_list.map((item, index) => {
    let weizhi = zones.findIndex((cur) => {
      return cur == item[field1];
    });

    if (weizhi == index) {
      if (obj[item[field1]] > 1) {
        item.rowSpan = obj[item[field1]];
      }
    } else {
      item.rowSpan = 0;
    }
    return item;
  });
  return dataList;
};
const defaultColumns = [
  {
    title: '大区',
    dataIndex: 'dept_name',
    key: 'dept_name',
    width: 200,
    fixed: 'left',
    onCell: (record: any) => {
      if (record.rowSpan || record.rowSpan == 0) {
        return { rowSpan: record.rowSpan };
      }
      return { rowSpan: 1 };
    },
  },
  {
    title: '月份',
    dataIndex: 'month',
    key: 'month',
    width: 60,
    fixed: 'left',
  },
  {
    title: '发车数量',
    dataIndex: 'cnt',
    key: 'cnt',
    width: 80,
    fixed: 'left',

    render: (text: any, record: any) => {
      const { cnt, month } = record;
      return getColumnItem(cnt, month);
    },
  },
  {
    title: (
      <>
        实际结算
        <br />
        里程(KM)
      </>
    ),
    dataIndex: 'mileage',
    key: 'mileage',
    align: 'center',
    className: 'specialTd',
    width: 100,
    render: (text: any, record: any) => {
      const { mileage, month } = record;
      return getColumnItem(mileage, month);
    },
  },
  {
    title: '结算运费(元)',
    dataIndex: 'amount',
    key: 'amount',
    className: 'specialTd',
    align: 'center',
    width: 100,
    render: (text: any, record: any) => {
      const { mileage, month } = record;
      return getColumnItem(mileage, month);
    },
  },
  {
    title: '配送吨位',
    dataIndex: 'weight',
    key: 'weight',
    align: 'center',
    className: 'specialTd',
    width: 100,
    render: (text: any, record: any) => {
      const { weight, month } = record;
      return getColumnItem(weight, month);
    },
  },
  {
    title: (
      <>
        配送吨均
        <br />
        运费(元)
      </>
    ),
    dataIndex: 'amount_avg_ton',
    key: 'amount_avg_ton',
    align: 'center',
    className: 'specialTd',
    width: 100,
    render: (text: any, record: any) => {
      const { amount_avg_ton, month } = record;
      return getColumnItem(amount_avg_ton, month);
    },
  },
  {
    title: (
      <>
        最大装载
        <br />
        量(吨)
      </>
    ),
    dataIndex: 'gross_weight',
    key: 'gross_weight',
    align: 'center',
    className: 'specialTd',
    width: 100,
    render: (text: any, record: any) => {
      const { gross_weight, month } = record;
      return getColumnItem(gross_weight, month);
    },
  },
  {
    title: '装载率(%)',
    dataIndex: 'load_radio',
    key: 'load_radio',
    align: 'center',
    className: 'specialTd',
    width: 100,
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

export default function RegionData(props: any) {
  const { deptNoStr, refreshFlag, isOpenDatePanel, currentMonth } = props;

  const [loading, setLoading] = useState(false); //表格
  const [dataList, setDataList] = useState([]); //表格
  const [columns, setColumns] = useState(defaultColumns); //表格动态列
  const queryFoodMonthDeptFreight = () => {
    setLoading(true);
    getFoodMonthDeptFreight({
      // startMonth: moment(currentMonth).format('YYYY-MM'),
      startMonth: '2024-05',
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    }).then((res: any) => {
      if (res.code === 200) {
        console.log(res, 'dsds');
        if (res.data && res.data.data.length) {
          const cols = res.data.cols || [];
          const data = res.data.data || [];
          const new_cols = cols.map((item) => {
            return {
              title: item,
              isCarType: true,
              dataIndex: item,
              key: item,
              // width: (33 / cols.length).toFixed(2) + '%',
              width: 120,
            };
          });

          let index = 3; // 插入位置，索引从0开始
          // 使用splice和扩展运算符来插入数组a
          let defaultColumnsCopy = [...defaultColumns]; // 或者使用 b.slice(0)
          // 使用splice和扩展运算符来插入数组a到bCopy的指定位置
          defaultColumnsCopy.splice(index, 0, ...new_cols);
          const dataArr = getRowSpanData(data, 'dept_name');
          setDataList(dataArr);
          setColumns(defaultColumnsCopy);
          setLoading(false);
        } else {
          setDataList([]);
          setLoading(false);
          setColumns(defaultColumns);
        }
      } else {
        setDataList([]);
        setLoading(false);
        setColumns(defaultColumns);
      }
    });
  };
  useEffect(() => {
    // 日期有变化时，重新获取数据
    if (!isOpenDatePanel) {
      queryFoodMonthDeptFreight();
    }
  }, [isOpenDatePanel, deptNoStr, currentMonth]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryFoodMonthDeptFreight();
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

  return (
    <div className={styles.regionDataWarp}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>月度各大区运费数据</div>
      </div>
      <div className={styles.tableContent}>
        <Table
          dataSource={dataList}
          columns={columns.map((item, index) => {
            if (item.isCarType) {
              return {
                ...item,
                render: (text: string, record: any) => {
                  const { values, month } = record;
                  return getColumnItem(
                    Array.isArray(values) && values.length > 0 ? values[index - 3] : '',
                    month,
                  );
                },
              };
            } else {
              return {
                ...item,
                render: (text: string, record: any, index: number) => {
                  if (['dept_name', 'month'].includes(item.dataIndex)) {
                    return <span>{record[item.dataIndex]}</span>;
                  }
                  return getColumnItem(record[item.dataIndex], record.month);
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
          scroll={{ y: 500, x: 1000 }}
        />
      </div>
    </div>
  );
}
