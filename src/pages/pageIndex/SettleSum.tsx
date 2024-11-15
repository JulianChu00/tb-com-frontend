/*
 * @Author: zsf
 * @Date: 2024-10-28 13:14:06
 * @fileName:
 * @LastEditTime: 2024-11-15 09:08:01
 * @Description:
 */
import React, { useEffect, useState } from 'react';
import { Table, Badge } from 'antd';
import { getFeedUnsignDetail, getFeedUnsignDetailByDept } from '@/services/Common';
import _ from 'lodash';
import moment from 'moment';
import * as dd from 'dingtalk-jsapi';
import styles from './index.less';

export default function SettleSum(props: any) {
  const { fromPage, date, deptNo, yHeight } = props;
  const [dataList, setDataList] = useState([]);
  const [isMobile, setIsmobile] = useState(false);
  const [loading, setLoading] = useState(false);
  const showDate = () => {
    const date = _.get(props, 'location.query.date', '');
    if (!date) return '';
    return moment(date).format('MM月DD日');
  };

  const queryData = () => {
    setLoading(true);
    const param = _.get(props, 'location.query.param', '');
    getFeedUnsignDetail({
      param,
    }).then((res: any) => {
      if (res.code === 200) {
        setDataList(res.data);
        setLoading(false);
      } else {
        setDataList([]);
        setLoading(false);
      }
    });
  };
  const queryDataByDept = () => {
    setLoading(true);
    const param = {
      deptNo,
      startTime: moment(date).format('YYYY-MM-DD 00:00:00'),
      endTime: moment(date).format('YYYY-MM-DD 23:59:59'),
    };
    getFeedUnsignDetailByDept({
      ...param,
    }).then((res: any) => {
      if (res.code === 200) {
        setDataList(res.data);
        setLoading(false);
      } else {
        setDataList([]);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    if (fromPage === 'TransportSum') {
      queryDataByDept();
    } else {
      queryData();
    }

    if (dd.env.platform === 'android' || dd.env.platform === 'ios') {
      setIsmobile(true);
    }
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
      width: '10%',
    },
    {
      key: 'unloading_farm_desc',
      dataIndex: 'unloading_farm_desc',
      title: '卸货场',
      width: '35%',
    },
    {
      key: 'unloading_point_contact',
      dataIndex: 'unloading_point_contact',
      title: '签收人',
      width: '15%',
    },
    {
      key: 'unloading_point_telephone',
      dataIndex: 'unloading_point_telephone',
      title: '签收人手机号',
      width: '15%',
    },
  ];
  const showCarCode = (carCode: string) => {
    if (!carCode) return '无';
    const first = carCode.substring(0, 2);
    const last = carCode.substring(carCode.length - 5);
    return `${first}·${last}`;
  };

  return (
    <>
      {isMobile ? (
        <div className={styles.settleSumWarp}>
          <div className={styles.settleSumTitle}>{showDate()}饲料单据汇总-未签收</div>
          <div className={styles.settleSumSubTitle}>(合计{dataList.length}条)</div>
          <div className={styles.settleSumContent}>
            {dataList.map((item: any, index: number) => {
              return (
                <div className={styles.settleSumBox} key={index}>
                  <span className={styles.indexCircle}>{index + 1}</span>
                  <div>
                    <span className={styles.plateNumber}>{showCarCode(item.car_no)}</span>
                    <span className={styles.dirverName}>{item.driver_name}</span>
                  </div>
                  <div className={styles.unloadingBox}>
                    <span className={styles.unloadingTag}>卸</span>
                    <span>{item.unloading_farm_desc}</span>
                  </div>
                  <div className={styles.unloadingBox}>
                    <span className={styles.signTag}>签</span>
                    <span className={styles.signText}>
                      {item.unloading_point_contact}/{item.unloading_point_telephone}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div
          style={
            fromPage === 'TransportSum' ? { width: '100%' } : { width: '50%', margin: '0 auto' }
          }
        >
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
            loading={loading}
            rowKey={(record: any) =>
              `${record.car_no}${record.driver_name}${record.unloading_farm_desc}${record.unloading_farm_desc}${record.transport_order_no}`
            }
            scroll={{ y: yHeight || document.body.clientHeight - 130 }}
          />
        </div>
      )}
    </>
  );
}
