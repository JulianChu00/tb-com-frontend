import React, { useEffect, useRef, useState } from 'react';
import styles from './dataSummary.less';
import { Input, Table, message } from 'antd';
import { DownOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons';
import moment from 'moment';
import {
  getGpsAlarm,
  getPigTransportList,
  getPigCarUploadList,
  getFeedTransportList,
} from '@/services/Screen';
import { openNewRoute } from '@/utils/utils';
import { IMAGE_PATH } from '@/utils/common';
const DEFAULT_PAGE = {
  pageNum: 1,
  pageSize: 6,
};
export default function TableGroup(props: any) {
  function usePrevious(value) {
    const ref = useRef();

    useEffect(() => {
      ref.current = value;
    });

    return ref.current;
  }
  const { refreshFlag, dateRange, isOpenDatePanel, activeTab, deptNoStr } = props;
  // 预警
  const [warnDataSource, setWarnDataSource] = useState([]);
  const [warnTotal, setWarnTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [warnPage, setWarnPage] = useState({
    ...DEFAULT_PAGE,
  });

  const [plateNumber, setPlateNumber] = useState('');
  // 运输单
  const [transportPage, setTransportPage] = useState({
    ...DEFAULT_PAGE,
  });
  const [transportLoading, setTransportLoading] = useState(true);
  const [transportDataSource, setTransportDataSource] = useState([]);
  const [transportTotal, setTransportTotal] = useState(0);
  // gps上报
  const [gpsPage, setGpsPage] = useState({
    ...DEFAULT_PAGE,
  });
  const [gpsLoading, setGpsLoading] = useState(true);
  const [gpsDataSource, setGpsDataSource] = useState([]);
  const [gpsTotal, setGpsTotal] = useState(0);
  const previousActiveTab = usePrevious(activeTab);

  const columnsTransport = [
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
      title: '车牌号',
      dataIndex: 'car_no',
      key: 'car_no',
      width: '10%',
    },
    {
      title: '时间',
      dataIndex: 'create_time',
      key: 'create_time',
      width: '10%',
    },
    {
      title: '猪只类型',
      dataIndex: 'goods_type',
      key: 'goods_type',
      width: '10%',
    },
    {
      title: '货量(吨)',
      dataIndex: 'goods_avg_weight',
      key: 'goods_avg_weight',
      width: '10%',
    },
    {
      title: '头数',
      dataIndex: 'goods_number',
      key: 'goods_number',
      width: '10%',
    },
    {
      title: '满载率',
      dataIndex: 'load_radio',
      key: 'load_radio',
      width: '10%',
      render: (text: number) => {
        return <span>{text ? `${text.toFixed(2)}%` : ''}</span>;
      },
    },
    {
      title: '客户姓名',
      dataIndex: 'unloading_point_contact',
      key: 'unloading_point_contact',
      width: '10%',
    },
    {
      title: '配送地址',
      dataIndex: 'unloading_place',
      key: 'unloading_place',
      width: '17%',
    },
    {
      title: '当前状态',
      dataIndex: 'status_desc',
      key: 'status_desc',
      width: '5%',
    },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      width: '5%',

      render: (text: string, record: any, index: number) => {
        const { transport_order_no } = record;
        return (
          <div className={styles.actionWarp}>
            {transport_order_no ? (
              <span
                onClick={() => {
                  handleGoTransDetail(transport_order_no);
                }}
              >
                详情
              </span>
            ) : (
              ''
            )}
          </div>
        );
      },
    },
  ];
  const columnsTransportFeed = [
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
      title: '时间',
      dataIndex: 'create_time',
      key: 'create_time',
      width: '10%',
    },
    {
      title: '猪场',
      dataIndex: 'unloading_farm_desc',
      key: 'unloading_farm_desc',
      width: '20%',
    },
    {
      title: '货量(吨)',
      dataIndex: 'goodsList',
      key: 'goodsList',
      width: '10%',
      render: (text: any, record: any, index: number) => {
        const { goodsList } = record;

        return <GoodsPanel goodsList={goodsList} index={index} />;
      },
    },

    {
      title: '满载率',
      dataIndex: 'load_radio',
      key: 'load_radio',
      width: '10%',
      render: (text: number) => {
        return <span>{text ? `${text.toFixed(2)}%` : ''}</span>;
      },
    },
    {
      title: '客户姓名',
      dataIndex: 'unloading_point_contact',
      key: 'unloading_point_contact',
      width: '15%',
    },
    {
      title: '配送地址',
      dataIndex: 'unloading_place',
      key: 'unloading_place',
      width: '20%',
    },
    {
      title: '当前状态',
      dataIndex: 'status_desc',
      key: 'status_desc',
      width: '5%',
    },
    {
      title: '操作',
      dataIndex: 'name',
      key: 'name',
      width: '5%',

      render: (text: string, record: any, index: number) => {
        const { transport_order_no } = record;
        return (
          <div className={styles.actionWarp}>
            {transport_order_no ? (
              <span
                onClick={() => {
                  handleGoTransDetail(transport_order_no);
                }}
              >
                详情
              </span>
            ) : (
              ''
            )}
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
      width: '3%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '车牌号',
      dataIndex: 'vehicleNo',
      key: 'vehicleNo',
      width: '5%',
    },
    {
      title: '预警开始时间',
      dataIndex: 'alarmStartTime',
      key: 'alarmStartTime',
      width: '10%',
    },
    {
      title: '预警结束时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: '10%',
    },
    {
      title: '预警类型',
      dataIndex: 'alarmType',
      key: 'alarmType',
      width: '10%',
    },
    {
      title: '异常地点',
      dataIndex: 'address',
      key: 'address',
      width: '20%',
    },
    {
      title: '预警内容',
      dataIndex: 'alarmContent',
      key: 'alarmContent',
      width: '37%',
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
      width: '5%',
      render: (text: string, record: any) => {
        const webShareUrl = record.webShareUrl || '';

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
      width: '3%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '车牌号',
      dataIndex: 'plate_number',
      key: 'plate_number',
      width: '20%',
    },
    {
      title: '地点',
      dataIndex: 'address',
      key: 'address',
      width: '32%',
    },
    {
      title: '上报时间',
      dataIndex: 'upload_time',
      key: 'upload_time',
      width: '25%',
    },
    {
      title: '上报人',
      dataIndex: 'create_by',
      key: 'create_by',
      width: '20%',
    },
    // {
    //   title: '操作',
    //   dataIndex: 'name',
    //   key: 'name',
    //   render: (record: any, index: number) => {
    //     return (
    //       <div className={styles.actionWarp}>
    //         <span>详情</span>
    //       </div>
    //     );
    //   },
    // },
  ];

  const handleGoDetail = (url: string) => {
    window.open(url);
  };
  const handleGoTransDetail = (transportNo: string) => {
    openNewRoute(
      `/#/logistics/transportOrder/transportOrderDetail?transportOrderNo=${transportNo}&from=transportOrder`,
    );
  };
  // 预警
  const queryData = (pageObj: any) => {
    setLoading(true);
    const params = {
      ...pageObj,
      plateNumber,
      bizType: activeTab,
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
    };
    getGpsAlarm({ ...params }).then((res: any) => {
      if (res.code === 200) {
        setWarnTotal(res.total);
        setWarnDataSource(res.rows);
        setLoading(false);
      } else {
        setWarnDataSource([]);
        setWarnTotal(0);
        setLoading(false);
        message.error(res.msg || '查询预警列表失败');
      }
    });
  };
  // 饲料运输单
  const queryFeedTransportList = (pageObj: any) => {
    setTransportLoading(true);
    getFeedTransportList({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      plateNumber,
      bizType: activeTab,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',

      ...pageObj,
    }).then((res: any) => {
      if (res.code === 200) {
        setTransportDataSource(res.rows);
        setTransportTotal(res.total);
        setTransportLoading(false);
      } else {
        setTransportDataSource([]);
        setTransportLoading(false);
        setTransportTotal(0);
        message.error(res.msg || '查询运输单列表失败');
      }
    });
  };
  // 运输单
  const queryPigTransportList = (pageObj: any) => {
    setTransportLoading(true);
    getPigTransportList({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      plateNumber,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
      ...pageObj,
    }).then((res: any) => {
      if (res.code === 200) {
        setTransportDataSource(res.rows);
        setTransportTotal(res.total);
        setTransportLoading(false);
      } else {
        setTransportDataSource([]);
        setTransportLoading(false);
        setTransportTotal(0);
        message.error(res.msg || '查询运输单列表失败');
      }
    });
  };
  // gps上报
  const queryPigCarUploadList = (pageObj: any) => {
    setGpsLoading(true);
    const params = {
      ...pageObj,
      plateNumber,
      bizType: activeTab,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',

      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
    };
    getPigCarUploadList({ ...params }).then((res: any) => {
      if (res.code === 200) {
        setGpsTotal(res.total);
        setGpsDataSource(res.rows);
        setGpsLoading(false);
      } else {
        setGpsDataSource([]);
        setGpsTotal(0);
        setGpsLoading(false);
        message.error(res.msg || '查询GPS列表失败');
      }
    });
  };
  // useEffect(() => {
  //   if (activeTab) {
  //     if (!isOpenDatePanel || refreshFlag || deptNoStr.length) {
  //       // 切换了类型 需要初始化数据
  //       if (previousActiveTab !== activeTab) {
  //         setWarnPage({ ...DEFAULT_PAGE });
  //         setTransportPage({ ...DEFAULT_PAGE });
  //         setGpsPage({ ...DEFAULT_PAGE });
  //         handleSearchCar(DEFAULT_PAGE);
  //       } else {
  //         // 只切换了日期、刷新
  //         handleSearchCar();
  //       }
  //     }
  //   }
  // }, [refreshFlag, dateRange, isOpenDatePanel, activeTab, deptNoStr]);

  useEffect(() => {
    if (refreshFlag) {
      handleSearchCar();
    }
  }, [refreshFlag]);

  useEffect(() => {
    if (!isOpenDatePanel) {
      if (previousActiveTab !== activeTab) {
        setWarnPage({ ...DEFAULT_PAGE });
        setTransportPage({ ...DEFAULT_PAGE });
        setGpsPage({ ...DEFAULT_PAGE });
        handleSearchCar(DEFAULT_PAGE);
      } else {
        handleSearchCar();
      }
    }
  }, [isOpenDatePanel, activeTab, deptNoStr]);

  const handleSearchCar = (page?: any) => {
    queryData(page || warnPage);
    if (activeTab === '猪只') {
      queryPigTransportList(page || transportPage);
    } else if (activeTab === '饲料') {
      queryFeedTransportList(page || transportPage);
    }
    queryPigCarUploadList(page || gpsPage);
  };
  const handleOnchange = (e: any) => {
    setPlateNumber(e.target.value);
  };
  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  return (
    <div className={styles.dataSummaryBottomWarp}>
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入你想查询的车牌号"
          className={styles.searchInput}
          onChange={handleOnchange}
        />
        <SearchOutlined
          className={styles.searchBtn}
          onClick={() => {
            handleSearchCar(DEFAULT_PAGE);
          }}
        />
      </div>
      <div className={styles.tableHeader}>
        <div>运输单</div>
        {/* <div className={styles.paginationWarp}>
          <Pagination size="small" showQuickJumper defaultCurrent={3} total={500} />
        </div> */}
      </div>
      <Table
        dataSource={transportDataSource}
        columns={activeTab === '饲料' ? columnsTransportFeed : columnsTransport}
        className={styles.warnTableWarp}
        size="small"
        bordered
        loading={transportLoading}
        locale={locale}
        pagination={{
          total: transportTotal,
          current: transportPage.pageNum,
          pageSize: transportPage.pageSize,

          showSizeChanger: false,
          showTotal: () => `共${transportTotal}条`,
          onChange: (page, pageSize) => {
            setTransportPage({
              pageNum: page,
              pageSize: pageSize,
            });
            if (activeTab === '猪只') {
              queryPigTransportList({
                pageNum: page,
                pageSize: pageSize,
              });
            } else if (activeTab === '饲料') {
              queryFeedTransportList({
                pageNum: page,
                pageSize: pageSize,
              });
            }
          },
        }}
      />
      <div className={styles.tableHeader}>预警</div>
      <Table
        dataSource={warnDataSource}
        columns={columnsWarn}
        className={styles.warnTableWarp}
        size="small"
        bordered
        loading={loading}
        locale={locale}
        pagination={{
          total: warnTotal,
          current: warnPage.pageNum,
          showSizeChanger: false,
          pageSize: warnPage.pageSize,
          showTotal: () => `共${warnTotal}条`,
          onChange: (page, pageSize) => {
            setWarnPage({
              pageNum: page,
              pageSize: pageSize,
            });
            queryData({
              pageNum: page,
              pageSize: pageSize,
            });
          },
        }}
      />
      <div className={styles.tableHeader}>GPS上报</div>
      <Table
        dataSource={gpsDataSource}
        columns={columnsGPS}
        className={styles.warnTableWarp}
        size="small"
        bordered
        loading={gpsLoading}
        locale={locale}
        pagination={{
          total: gpsTotal,
          current: gpsPage.pageNum,
          showSizeChanger: false,
          pageSize: gpsPage.pageSize,
          showTotal: () => `共${gpsTotal}条`,
          onChange: (page, pageSize) => {
            setGpsPage({
              pageNum: page,
              pageSize: pageSize,
            });
            queryPigCarUploadList({
              pageNum: page,
              pageSize: pageSize,
            });
          },
        }}
      />
    </div>
  );
}
function GoodsPanel(props: any) {
  const { goodsList, index } = props;
  const [showGoodsIndex, setShowGoodsIndex] = useState(-1); //显示完整货物信息

  if (!goodsList || goodsList.length === 0) return null;
  return (
    <div className={showGoodsIndex === index ? styles.showGoodsItem : styles.goodsItem}>
      <div>
        {goodsList.map((item: any, index: number) => {
          return (
            <div key={index}>
              <div>
                【{item.goodsType}】/{' '}
                {item.goodsAvgWeight ? (item.goodsAvgWeight / 1000).toFixed(2) : 0}
              </div>
            </div>
          );
        })}
      </div>
      {Array.isArray(goodsList) && goodsList.length > 1 ? (
        <div className={styles.showGoodsIcon}>
          {showGoodsIndex === index ? (
            <DownOutlined
              onClick={() => {
                setShowGoodsIndex(-1);
              }}
              style={{ color: '#007bff' }}
            />
          ) : (
            <RightOutlined
              onClick={() => {
                setShowGoodsIndex(index);
              }}
              style={{ color: '#007bff' }}
            />
          )}
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
