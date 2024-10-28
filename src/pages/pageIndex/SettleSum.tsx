import React, { useEffect, useState } from 'react';
import { Table } from 'antd';
import { getFeedUnsignDetail } from '@/services/Common';
import _ from 'lodash';
import moment from 'moment';
export default function SettleSum(props: any) {
  const [dataList, setDataList] = useState([]);
  const showDate = () => {
    const date = _.get(props, 'location.query.date', '');
    if (!date) return '';
    return moment(date).format('MM月DD日');
  };

  const queryData = () => {
    const param = _.get(props, 'location.query.param', '');
    getFeedUnsignDetail({
      param,
    }).then((res: any) => {
      if (res.code === 200) {
        setDataList(res.data);
      } else {
        setDataList([]);
      }
    });
  };
  useEffect(() => {
    queryData();
  }, []);
  const columns = [
    {
      key: 'index',
      dataIndex: 'index',
      title: '序号',
      width: '10%',
      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      key: 'car_no',
      dataIndex: 'car_no',
      title: '车牌号',
      width: '15%',
    },
    {
      key: 'driver_name',
      dataIndex: 'driver_name',
      title: '司机',
      width: '15%',
    },
    {
      key: 'unloading_farm_desc',
      dataIndex: 'unloading_farm_desc',
      title: '卸货场',
      width: '45%',
    },
    {
      key: 'unloading_point_contact',
      dataIndex: 'unloading_point_contact',
      title: '签收人',
      width: '15%',
    },
  ];

  return (
    <div style={{ width: '50%', margin: '0 auto' }}>
      <div
        style={{
          width: '100%',
          textAlign: 'center',
          lineHeight: '60px',
          fontWeight: 'bold',
          color: '#2586FF',
          fontSize: 20,
        }}
      >
        {showDate()}饲料单据汇总-未签收
      </div>
      <Table
        dataSource={dataList}
        columns={columns}
        pagination={false}
        bordered
        scroll={{ y: document.body.clientHeight - 115 }}
      />
    </div>
  );
}
