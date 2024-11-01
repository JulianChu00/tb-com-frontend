import { Badge, DatePicker } from 'antd';
import React, { useEffect, useState } from 'react';
import styles from './index.less';
import { getFeedTransportDataNotice } from '@/services/Common';
import moment from 'moment';
import { Loading } from '@/components/Loading';
export default function TransportSum() {
  // moment 获取 昨天
  const [dateValue, setDateValue] = useState(moment().subtract(1, 'days'));
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(false);
  const queryData = (date: any) => {
    setLoading(true);
    getFeedTransportDataNotice({
      startTime: moment(date).format('YYYY-MM-DD 00:00:00'),
      endTime: moment(date).format('YYYY-MM-DD 23:59:59'),
      // startTime: '2023-10-01 00:00:00',
      // endTime: '2024-10-17 23:59:59',
    }).then((res: any) => {
      if (res.code === 200) {
        setLoading(false);
        setDataList(res.data);
      } else {
        setLoading(false);
        setDataList([]);
      }
    });
  };
  useEffect(() => {
    queryData(dateValue);
  }, []);
  const handleChange = (date: any) => {
    setDateValue(date);
    queryData(date);
  };
  return (
    <div className={styles.transportSumWarp}>
      <div className={styles.header}>
        <div>
          <span className={styles.title}>各大区饲料业务单据数据汇总</span>
          <span className={styles.subTitle}>默认查询前一天24小时的数据汇总</span>
        </div>
        <div>
          <span>日期：</span>
          <DatePicker
            onChange={handleChange}
            className={styles.datePicker}
            value={dateValue}
            allowClear={false}
          />
        </div>
      </div>
      {loading ? (
        <Loading show={loading} />
      ) : (
        <div className={styles.boxContainer}>
          {dataList.map((item: any, index: number) => {
            return (
              <div className={styles.box} key={index}>
                <div className={styles.boxHeader}>{item.dept_name}</div>
                <div className={styles.boxContent}>
                  <div className={styles.boxRow}>
                    <Badge
                      status="processing"
                      text={
                        <>
                          <span>订单数量 </span>
                          <span className={styles.boxNum}>{item.cnt || '-'}</span>
                        </>
                      }
                    />
                    <Badge
                      status="processing"
                      text={
                        <>
                          <span>未签收运单数 </span>
                          <span className={styles.boxNum}>{item.un_sign_cnt || '-'}</span>
                        </>
                      }
                    />
                  </div>
                  <div className={styles.boxRow}>
                    <Badge
                      status="processing"
                      text={
                        <>
                          <span>运单数量 </span>
                          <span className={styles.boxNum}>{item.transport_cnt || '-'}</span>
                        </>
                      }
                    />
                    <Badge
                      status="processing"
                      text={
                        <>
                          <span>未初审运单数 </span>
                          <span className={styles.boxNum}>{item.un_audit_cnt || '-'}</span>
                        </>
                      }
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
