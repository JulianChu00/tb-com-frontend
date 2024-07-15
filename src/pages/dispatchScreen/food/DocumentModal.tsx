/*
 * @fileTile:
 * @Description: 单据处理情况明细弹窗
 * @Autor: zsf
 * @Date: 2024-07-15 11:07:39
 * @LastEditTime: 2024-07-15 13:09:23
 */
import React, { useState } from 'react';
import { Input, Table, message, Modal } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import styles from './food.less';
import { CloseCircleFilled } from '@ant-design/icons';
const DEFAULT_PAGE = {
  pageNum: 1,
  pageSize: 6,
};
export default function DocumentModal(props: any) {
  const { documentVisible, setDocumentVisible } = props;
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
      dataIndex: 'name',
      key: 'name',
      width: '3%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },

    {
      title: '日期',
      dataIndex: 'car_no',
      key: 'car_no',
      width: '10%',
    },
    {
      title: '装运单',
      dataIndex: 'create_time',
      key: 'create_time',
      width: '10%',
    },
    {
      title: '销售订单',
      dataIndex: 'goods_type',
      key: 'goods_type',
      width: '7%',
    },
    {
      title: '订单货物重量(吨)',
      dataIndex: 'goods_avg_weight',
      key: 'goods_avg_weight',
      width: '10%',
    },
    {
      title: '余额是否充足',
      dataIndex: 'goods_number',
      key: 'goods_number',
      width: '10%',
    },
    {
      title: '车牌号',
      dataIndex: 'load_radio',
      key: 'load_radio',
      width: '5%',
      render: (text: number) => {
        return <span>{text ? `${text.toFixed(2)}%` : ''}</span>;
      },
    },
    {
      title: '出厂时间',
      dataIndex: 'unloading_point_contact',
      key: 'unloading_point_contact',
      width: '10%',
    },
    {
      title: '签收时间',
      dataIndex: 'unloading_place',
      key: 'unloading_place',
      width: '10%',
    },
    {
      title: '司机提交里程(km)',
      dataIndex: 'status_desc',
      key: 'status_desc',
      width: '10%',
    },
    {
      title: '调度确认里程(km)',
      dataIndex: 'status_desc',
      key: 'status_desc',
      width: '10%',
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
              // onClick={() => {
              //   handleGoTransDetail(transport_order_no);
              // }}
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
  const handleCancel = () => {
    setDocumentVisible(false);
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
        pagination={{
          total: totalNum,
          current: pageParams.pageNum,
          pageSize: pageParams.pageSize,

          showSizeChanger: false,
          showTotal: () => `共${totalNum}条`,
          onChange: (page, pageSize) => {
            setPageParams({
              pageNum: page,
              pageSize: pageSize,
            });
          },
        }}
      />
    </Modal>
  );
}
