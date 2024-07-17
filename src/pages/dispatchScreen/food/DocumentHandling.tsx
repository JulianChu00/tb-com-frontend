/*
 * @fileTile:
 * @Description: 单据处理情况
 * @Autor: zsf
 * @Date: 2024-07-12 13:54:39
 * @LastEditTime: 2024-07-16 19:06:33
 */
import React, { useEffect, useState } from 'react';
import styles from './food.less';
import BoxHeader from '../components/BoxHeader';
import { RightCircleFilled } from '@ant-design/icons';
import DocumentModal from './DocumentModal';
import { getFoodOrderProcess } from '@/services/Screen';
import moment from 'moment';
export default function DocumentHandling(props: any) {
  const { dateRange, isOpenDatePanel, refreshFlag } = props;
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const [documentVisible, setDocumentVisible] = useState(false); //当前选中的大区
  const [documentData, setDocumentData] = useState<any[]>([]); //卡片数据
  const [currentCard, setCurrentCard] = useState('');
  const queryData = (dept?: any) => {
    getFoodOrderProcess({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: dept,
    }).then((res: any) => {
      if (res.code === 200) {
        const {
          sales_cnt,
          delivery_cnt,
          weight,
          out_factory_cnt,
          sign_cnt,
          confirm_cnt,
          settle_cnt,
          mileage,
          driver_cnt,
          balance_cnt,
        } = res.data;
        setDocumentData([
          {
            label: '销售订单',
            number: sales_cnt,
          },
          {
            label: '装运单',
            number: delivery_cnt,
          },
          {
            label: '订单货物总重(吨)',
            number: weight,
          },
          {
            label: '补余额订单数',
            number: balance_cnt,
          },
          {
            label: '出厂数',
            number: out_factory_cnt,
          },
          {
            label: '签收数',
            number: sign_cnt,
          },
          {
            label: '司机运输已完成',
            number: driver_cnt,
          },
          {
            label: '司机提交里程数',
            number: mileage,
          },
          {
            label: '调度已确认数',
            number: confirm_cnt,
          },
          {
            label: '结算完成',
            number: settle_cnt,
          },
        ]);
      } else {
        setDocumentData([]);
      }
    });
  };
  useEffect(() => {
    if (!isOpenDatePanel || refreshFlag) {
      queryData();
    }
  }, [dateRange, isOpenDatePanel, refreshFlag]);
  const handleDetail = (item: any) => {
    setDocumentVisible(true);
    setCurrentCard(item.label);
  };
  return (
    <div className={styles.documentHandlingIndex}>
      {documentVisible ? (
        <DocumentModal
          documentVisible={documentVisible}
          setDocumentVisible={setDocumentVisible}
          currentCard={currentCard}
          dateRange={dateRange}
        />
      ) : (
        ''
      )}
      <BoxHeader
        title="单据处理情况"
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
      <div className={styles.documentHandlingContent}>
        {documentData.map((item, index) => {
          return (
            <div
              key={item.label}
              onClick={() => {
                handleDetail(item);
              }}
              className={item.label === '补余额订单数' ? styles.balanceCard : styles.normalCard}
            >
              <div className={styles.cardTop}>
                <div className={styles.cardNum}>{item.number || 0}</div>
                <div className={styles.cardIcon}>
                  <RightCircleFilled />
                </div>
              </div>
              <div className={styles.cardTitle}>{item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
