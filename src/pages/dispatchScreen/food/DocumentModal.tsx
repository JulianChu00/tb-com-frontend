/*
 * @fileTile:
 * @Description: 单据处理情况明细弹窗
 * @Autor: zsf
 * @Date: 2024-07-15 11:07:39
 * @LastEditTime: 2024-07-18 10:56:35
 */
import React, { useEffect, useState } from 'react';
import { Input, Table, message, Modal, Pagination } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import styles from './food.less';
import { CloseCircleFilled } from '@ant-design/icons';
import moment from 'moment';
import { getFoodOrderProcessDetail } from '@/services/Screen';
import { openNewRoute } from '@/utils/utils';
const DEFAULT_PAGE = {
  pageNum: 1,
  pageSize: 10,
};
export default function DocumentModal(props: any) {
  const { documentVisible, setDocumentVisible, deptNoStr, dateRange, currentCard } = props;
  const [dataSource, setDataSource] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalNum, setTotalNum] = useState(0);

  // gps上报
  const [pageParams, setPageParams] = useState({
    ...DEFAULT_PAGE,
  });
  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: '3%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },

    {
      title: '日期',
      dataIndex: 'delivery_date',
      key: 'delivery_date',
      width: '10%',
    },
    {
      title: '装运单',
      dataIndex: 'delivery_no',
      key: 'delivery_no',
      width: '10%',
    },
    {
      title: '销售订单',
      dataIndex: 'sales_order_no',
      key: 'sales_order_no',
      width: '7%',
    },
    {
      title: '订单货物重量(吨)',
      dataIndex: 'weight',
      key: 'weight',
      width: '10%',
    },
    {
      title: '余额是否充足',
      dataIndex: 'aa',
      key: 'aa',
      width: '8%',
    },
    {
      title: '车牌号',
      dataIndex: 'plate_number',
      key: 'plate_number',
      width: '7%',
    },
    {
      title: '出厂时间',
      dataIndex: 'off_site_time',
      key: 'off_site_time',
      width: '10%',
    },
    {
      title: '签收时间',
      dataIndex: 'signing_time',
      key: 'signing_time',
      width: '10%',
    },
    {
      title: '司机提交里程(km)',
      dataIndex: 'submit_mileage',
      key: 'submit_mileage',
      width: '10%',
    },
    {
      title: '调度确认里程(km)',
      dataIndex: 'settle_mileage',
      key: 'settle_mileage',
      width: '10%',
    },
    {
      title: '操作',
      dataIndex: 'action',
      key: 'action',
      width: '5%',
      render: (text: string, record: any, index: number) => {
        const { delivery_no, transport_order_no } = record;
        return (
          <div className={styles.actionWarp}>
            {delivery_no ? (
              <span
                onClick={() => {
                  handleGoTransDetail(delivery_no, transport_order_no);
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
  const handleGoTransDetail = (deliveryNo: string, transportOrderNo: string) => {
    openNewRoute(
      `/#/logistics/coldTransportOrder/detail?deliveryNo=${deliveryNo}&transportOrderNo=${transportOrderNo}`,
    );
  };
  const handleCancel = () => {
    setDocumentVisible(false);
  };
  const queryData = (page: any) => {
    setLoading(true);
    getFoodOrderProcessDetail({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      type: currentCard,
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',

      ...page,
    }).then((res: any) => {
      console.log(res, 'dsdsds');
      if (res.code === 200) {
        setTotalNum(res.total);
        setDataSource(res.rows);
        setLoading(false);
      } else {
        setLoading(false);
        setTotalNum(0);
        setDataSource([]);
      }
    });
  };
  useEffect(() => {
    queryData(pageParams);
  }, []);
  const locale = {
    emptyText: (
      <div className={styles.emptyWarp}>
        <img src={`${IMAGE_PATH}/screen/nodata.png`} />
        <div>暂无记录</div>
      </div>
    ),
  };
  return (
    <Modal
      title={<div className={styles.documentHeaderTitle}>单据处理情况明细</div>}
      visible={documentVisible}
      onCancel={handleCancel}
      footer={null}
      width="85%"
      className={styles.documentModal}
      closeIcon={<CloseCircleFilled className={styles.documentHeaderIcon} />}
    >
      <Table
        dataSource={dataSource}
        columns={columns}
        className={styles.normalTableWarp}
        size="small"
        bordered
        loading={loading}
        locale={locale}
        scroll={{ y: 500 }}
        pagination={false}
      />
      <Pagination
        size="small"
        current={pageParams.pageNum}
        pageSize={pageParams.pageSize}
        total={totalNum}
        className={styles.paginationWarp}
        showTotal={(total) => {
          return <span style={{ color: '#fff' }}>总计{total}条</span>;
        }}
        onChange={(page, pageSize) => {
          setPageParams({
            pageNum: page,
            pageSize,
          });
          queryData({
            pageNum: page,
            pageSize,
          });
        }}
      />
    </Modal>
  );
}
