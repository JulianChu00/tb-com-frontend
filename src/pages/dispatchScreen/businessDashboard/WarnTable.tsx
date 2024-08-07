import React, { useEffect, useRef, useState } from 'react';

import { Badge, Divider, Space, Table, Tag } from 'antd';
import { MenuFoldOutlined } from '@ant-design/icons';
import styles from './index.less';
import moment from 'moment';
import { getGpsAlarm } from '@/services/Screen';
import { openNewRoute } from '@/utils/utils';
import { useSubscribe, useUnsubscribe } from '@/utils/pubsubHook';
import { IMAGE_PATH } from '@/utils/common';
import { isFoodRole } from '../common';
let searchWarnData: any = null;
const unsubscribe = useUnsubscribe();

export default function WarnTable(props: any) {
  const isColdChain = isFoodRole();

  const { dateRange, refreshFlag, isOpenDatePanel, onCloseBottom, isShowBottom } = props;
  const [dataSource, setDataSource] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryData();
    }
    // 清理函数，移除事件监听
  }, [dateRange, isOpenDatePanel, refreshFlag]);

  useEffect(() => {
    unsubscribe(searchWarnData);
    searchWarnData = useSubscribe('searchWarnData', function (msg: any, result: any) {
      const { data } = result;
      queryData(data.plate_number);
    });
    // 清理函数，移除事件监听
  }, []);

  const queryData = (plateNumber?: string) => {
    setLoading(true);
    const params = {
      pageNum: 1,
      pageSize: 50,
      plateNumber,
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      bizType: isColdChain ? '食品' : '',
    };
    getGpsAlarm({ ...params }).then((res: any) => {
      if (res.code === 200) {
        setDataSource(res.rows);
        setTotal(res.total);
        setLoading(false);
      } else {
        setDataSource([]);
        setLoading(false);
        setTotal(0);
      }
    });
  };

  const columns = [
    {
      title: '序号',
      dataIndex: 'name',
      key: 'name',
      width: '3%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '预警开始时间',
      dataIndex: 'alarmStartTime',
      key: 'alarmStartTime',
      ellipsis: true,
      width: '9%',
      render: (text: string, record: any, index: number) => {
        return <span>{isColdChain ? record.gpsTime : text}</span>;
      },
    },
    {
      title: '预警结束时间',
      dataIndex: 'createTime',
      key: 'createTime',
      ellipsis: true,
      width: '9%',
    },
    {
      title: '车辆',
      dataIndex: 'vehicleNo',
      key: 'vehicleNo',
      ellipsis: true,
      width: '5%',
      render: (text: string, record: any, index: number) => {
        return <span>{isColdChain ? record.vehicleName : text}</span>;
      },
    },
    {
      title: '预警类型',
      dataIndex: 'alarmType',
      key: 'alarmType',
      ellipsis: true,
      width: '8%',
      render: (text: string, record: any, index: number) => {
        return <span>{isColdChain ? record.alarmStr : text}</span>;
      },
    },
    {
      title: '预警内容',
      dataIndex: 'alarmContent',
      key: 'alarmContent',
      width: '37%',
      render: (text: string, record: any, index: number) => {
        return <span>{isColdChain ? record.stateStr : text}</span>;
      },
    },
    {
      title: '异常地点',
      dataIndex: 'address',
      key: 'address',
      width: '22%',
      render: (text: string, record: any, index: number) => {
        return <span>{isColdChain ? record.adree : text}</span>;
      },
    },
    // {
    //   title: '处理状态',
    //   dataIndex: 'address',
    //   key: 'address',
    //   ellipsis: true,
    //   render: (record: any, index: number) => {
    //     return index === 0 ? (
    //       <TagItem color="#FFA514" title="未处理" />
    //     ) : (
    //       <TagItem color="#52FF86" title="已处理" />
    //     );
    //   },
    // },
    {
      title: '操作',
      dataIndex: 'address',
      key: 'address',
      width: '5%',

      render: (text: string, record: any, index: number) => {
        const { webShareUrl, missionNo } = record;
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
              ''
            )}
            {webShareUrl ? <Divider type="vertical" /> : ''}

            <span
              onClick={() => {
                handleGoTransport(missionNo);
              }}
            >
              处理
            </span>
          </div>
        );
      },
    },
    {
      title: <MenuFoldOutlined className={styles.menuFoldOutlined} onClick={onCloseBottom} />,
      dataIndex: 'a',
      key: 'a',
      align: 'right',
      width: '2%',
    },
  ];
  const columnsFood = [
    {
      title: '车牌号',
      dataIndex: 'vehicleNo',
      key: 'vehicleNo',
      ellipsis: true,
      width: '9%',
    },
    {
      title: '时间',
      dataIndex: 'createTime',
      key: 'createTime',
      ellipsis: true,
      width: '9%',
    },
    {
      title: '温度1',
      dataIndex: 'vehicleNo',
      key: 'vehicleNo',
      ellipsis: true,
      width: '5%',
    },
    {
      title: '温度2',
      dataIndex: 'alarmType',
      key: 'alarmType',
      ellipsis: true,
      width: '8%',
    },
    {
      title: '温度3',
      dataIndex: 'alarmContent',
      key: 'alarmContent',
      width: '37%',
    },
    {
      title: '温度4',
      dataIndex: 'address',
      key: 'address',
      width: '22%',
    },
    {
      title: '预警内容',
      dataIndex: 'address',
      key: 'address',
      width: '22%',
    },
    {
      title: '车辆状态',
      dataIndex: 'address',
      key: 'address',
      width: '22%',
    },

    {
      title: '异常地点',
      dataIndex: 'address',
      key: 'address',
      width: '22%',
    },
    {
      title: <MenuFoldOutlined className={styles.menuFoldOutlined} onClick={onCloseBottom} />,
      dataIndex: 'a',
      key: 'a',
      align: 'right',
      width: '2%',
    },
  ];
  const handleGoDetail = (url: string) => {
    window.open(url);
  };
  const handleGoTransport = (transportNo: string) => {
    openNewRoute(
      `/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportNo}&from=transportOrder`,
    );
  };
  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  if (isShowBottom) {
    return (
      <Table
        dataSource={dataSource}
        // columns={isColdChain?columnsFood:columns}
        columns={columns}
        className={isShowBottom ? styles.warnTableWarp : styles.warnTableWarpHidden}
        pagination={false}
        size="small"
        loading={loading}
        scroll={{ y: 233 }}
        locale={locale}
      />
    );
  }
  return (
    <div className={styles.contentBottomIcon}>
      {dataSource.length ? (
        <Badge count={total} className={styles.breathingText} overflowCount={999999999} />
      ) : (
        ''
      )}
      <img src={`${IMAGE_PATH}/screen/fanye02.png`} onClick={onCloseBottom} />
    </div>
  );
}
