import React, { useEffect, useState } from 'react';
import styles from './dataSummary.less';
import { Input, Table } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import moment from 'moment';
import { getGpsAlarm } from '@/services/Screen';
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
];
export default function TableGroup(props: any) {
  const { refreshFlag, dateRange, isOpenDatePanel } = props;
  const [warnDataSource, setWarnDataSource] = useState([]);
  const [loading, setLoading] = useState(false);
  const columnsTransport = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: '5%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '时间',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '猪只类型',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '货量(吨)',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '头数',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '客户姓名',
      dataIndex: 'name',
      key: 'name',
      width: '10%',
    },
    {
      title: '配送地址',
      dataIndex: 'name',
      key: 'name',
      width: '35%',
    },
    {
      title: '当前状态',
      dataIndex: 'name',
      key: 'name',
      width: '5%',
    },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      width: '5%',

      render: (record: any, index: number) => {
        return (
          <div className={styles.actionWarp}>
            <span>详情</span>
          </div>
        );
      },
    },
  ];
  const columnsWarn = [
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
      title: '预警开始时间',
      dataIndex: 'alarmStartTime',
      key: 'alarmStartTime',
    },
    {
      title: '预警结束时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '预警类型',
      dataIndex: 'alarmType',
      key: 'alarmType',
    },
    {
      title: '异常地点',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: '预警内容',
      dataIndex: 'alarmContent',
      key: 'alarmContent',
    },
    // {
    //   title: '处理状态',
    //   dataIndex: 'name',
    //   key: 'name',
    // },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      render: (record: any, index: number) => {
        const { webShareUrl } = record;

        return (
          <div className={styles.actionWarp}>
            {webShareUrl ? (
              <span
                onClick={() => {
                  handleGoDetail(webShareUrl);
                }}
              >
                详情
              </span>
            ) : (
              '-'
            )}
          </div>
        );
      },
    },
  ];
  const columnsGPS = [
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
      title: '车牌号',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '地点',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '上报时间',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '上报人',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      render: (record: any, index: number) => {
        return (
          <div className={styles.actionWarp}>
            <span>详情</span>
          </div>
        );
      },
    },
  ];
  const handleGoDetail = (url: string) => {
    window.open(url);
  };
  const queryData = () => {
    setLoading(true);
    const params = {
      limitSize: 20,
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
    };
    getGpsAlarm({ ...params }).then((res: any) => {
      if (res.code === 200) {
        setWarnDataSource(res.data);
        setLoading(false);
      } else {
        setWarnDataSource([]);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryData();
    }
  }, [refreshFlag, dateRange, isOpenDatePanel]);
  const handleSearchCar = (e: any) => console.log(e);
  return (
    <div className={styles.dataSummaryBottomWarp}>
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入你想查询的车牌号"
          className={styles.searchInput}
          onChange={handleSearchCar}
        />
        <SearchOutlined className={styles.searchBtn} />
      </div>
      <div className={styles.tableHeader}>
        <div>运输单</div>
        {/* <div className={styles.paginationWarp}>
          <Pagination size="small" showQuickJumper defaultCurrent={3} total={500} />
        </div> */}
      </div>
      <Table
        dataSource={dataSource}
        columns={columnsTransport}
        className={styles.warnTableWarp}
        size="small"
        bordered
      />
      <div className={styles.tableHeader}>预警</div>
      <Table
        dataSource={warnDataSource}
        columns={columnsWarn}
        className={styles.warnTableWarp}
        size="small"
        bordered
      />
      <div className={styles.tableHeader}>GPS上报</div>
      <Table
        dataSource={dataSource}
        columns={columnsGPS}
        className={styles.warnTableWarp}
        size="small"
        bordered
      />
    </div>
  );
}
