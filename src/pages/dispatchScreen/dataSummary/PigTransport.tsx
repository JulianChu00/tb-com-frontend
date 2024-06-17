/*
 * @fileTile:
 * @Description: 猪只运输情况
 * @Autor: zsf
 * @Date: 2024-06-14 09:48:31
 * @LastEditTime: 2024-06-17 15:55:04
 */
import React, { useState } from 'react';
import styles from './dataSummary.less';
import { Space, DatePicker, Table } from 'antd';
import { IMAGE_PATH, DATE_RANGE } from '@/utils/common';
import classNames from 'classnames';
import { getMomentDate } from '@/utils/utils';
import moment from 'moment';
const { RangePicker } = DatePicker;
const dataList = [
  {
    name: '仔猪',
    key: '仔猪',
  },
  {
    name: '种猪',
    key: '种猪',
  },
  {
    name: '肥猪',
    key: '肥猪',
  },
  {
    name: '风味猪',
    key: '风味猪',
  },
  {
    name: '合计',
    key: '合计',
  },
];
const dataSource = [
  {
    key: '1',
    name: '胡彦斌',
    age: 32,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '2',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '3',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '4',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '5',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '6',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '7',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '8',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '9',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '10',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '11',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '12',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '13',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
  {
    key: '14',
    name: '胡彦祖',
    age: 42,
    address: '西湖区湖底公园1号',
    time: '2024-02-03 12:00:00',
  },
];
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
  const [isOpenDatePanel, setIsOpenDatePanel] = useState(false); //日期面板是否开启

  //  总日期筛选
  const [dateRange, setDateRange] = useState(moment().format('YYYY/MM')); //选择猪场
  const [currentKey, setCurrentKey] = useState('');
  const handleSelect = (item: any) => {
    setCurrentKey(item.key);
  };
  // 切换日期
  const handleChangeDate = (date: any, dateString: any) => {
    setDateRange(dateString);
  };
  // 日期面板关闭后(希望关闭后才触发接口查询)
  const handleOpenChange = (open: boolean) => {
    setIsOpenDatePanel(open);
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
            onOpenChange={handleOpenChange}
            format={'YYYY/MM'}
            picker="month"
            getPopupContainer={() => document.getElementById('rangePicker')} //不然全屏模式下打不开
          />
          <div className={styles.exportBtn}>导出</div>
        </div>
      </div>
      <div className={styles.tableWarp}>
        <div className={styles.leftTableBox}>
          <div className={styles.tableHeader}>
            <div>猪只类型</div>
            <div>车次</div>
            <div>总头数</div>
            <div className={styles.lastTd}>
              <div className={styles.lastTop}>平均头数</div>
              <div className={styles.lastBottom}>
                <div>4月</div>
                <div>3月</div>
                <div>同比</div>
              </div>
            </div>
          </div>
          {dataList.map((item) => {
            return (
              <div
                className={classNames({
                  [styles.tableTr]: true,
                  [styles.tableTrActive]: currentKey === item.key,
                })}
                onClick={() => {
                  handleSelect(item);
                }}
              >
                <div
                  className={classNames({
                    [styles.tableTd]: true,
                    [styles.tableTdActive]: currentKey === item.key,
                  })}
                >
                  {item.name}
                </div>
                <div className={styles.tableTd}>22</div>
                <div className={styles.tableTd}>33</div>
                <div className={styles.tableTd}>44</div>
                <div className={styles.tableTd}>55</div>
                <div className={styles.tableTd}>66</div>
               
              </div>
            );
          })}
        </div>
        <div className={styles.middleBox}>
          <div className={styles.middleImg}>
            <img src={`${IMAGE_PATH}/screen/icon14_qw.png`} />
          </div>
          <div className={styles.middleText}>仔猪运输情况</div>
        </div>
        <div className={styles.rightTableBox}>
          <div className={styles.tableHeader}>
            <div className={`${styles.theadTd} ${styles.firstTd}`} style={{ width: '8%' }}>
              序号
            </div>
            <div className={styles.theadTd} style={{ width: '22%' }}>
              装车地点
            </div>
            <div className={styles.theadTd} style={{ width: '20%' }}>
              车次
            </div>
            <div className={styles.theadTd} style={{ width: '20%' }}>
              装车头数
            </div>
            <div className={styles.lastTd}>
              <div className={styles.lastTop}>车均头数</div>
              <div className={styles.lastBottom}>
                <div>4月</div>
                <div>3月</div>
                <div>同比</div>
              </div>
            </div>
          </div>
          <div className={styles.tableBody}>
            {dataSource.map((item, index) => {
              return (
                <div className={styles.tableTr}>
                  <div className={`${styles.tableTd} ${styles.firstTd}`} style={{ width: '8%' }}>
                    {index + 1}
                  </div>
                  <div className={styles.tableTd} style={{ width: '22%' }}>
                    22
                  </div>
                  <div className={styles.tableTd} style={{ width: '20%' }}>
                    33
                  </div>
                  <div className={styles.tableTd} style={{ width: '20%' }}>
                    44
                  </div>
                  <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                    55
                  </div>
                  <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                    66
                  </div>
                  <div className={`${styles.tableTd}`} style={{ width: '10%' }}>
                    77
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
