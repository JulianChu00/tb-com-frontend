/*
 * @fileTile:
 * @Description: 时效跟踪&耗时分析
 * @Autor: zsf
 * @Date: 2024-07-12 14:49:38
 * @LastEditTime: 2024-08-07 17:52:55
 */
import React, { useEffect, useState } from 'react';
import styles from './food.less';
import BoxHeader from '../components/BoxHeader';
import moment from 'moment';
import { getFoodTimeTrackingAnalysis } from '@/services/Screen';
import { Pagination } from 'antd';
import { toHoursAndMinutes } from '@/utils/utils';
import { IMAGE_PATH } from '@/utils/common';
import { Loading } from '@/components/Loading';
const columns = [
  {
    title: '装运单',
    width: '22%',
  },
  {
    title: '车牌号',
    width: '11%',
  },
  {
    title: '车型',
    width: '17%',
  },
  {
    title: '客户姓名',
    width: '20%',
  },
  {
    title: '签收地址',
    width: '30%',
  },
];
export default function AgingTracking(props: any) {
  const { currentMonth, isOpenDatePanel, refreshFlag, deptNoStr } = props;
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const [pageParams, setPageParams] = useState({
    pageNum: 1,
    pageSize: 10,
  });
  const [totalData, setTotalData] = useState(0);

  const queryData = (page: any) => {
    setLoading(true);
    getFoodTimeTrackingAnalysis({
      startMonth: moment(currentMonth).format('YYYY-MM'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
      ...page,
    }).then((res: any) => {
      if (res.code === 200) {
        const data = res.rows.map((item) => {
          const nodeList = item.nodeList || [];
          // 遍历数组，直到倒数第二个元素
          for (let i = 0; i < nodeList.length - 1; i++) {
            // 检查后一个元素是否存在
            if (nodeList[i + 1]) {
              // 假设我们要移动的是'value'属性
              // 如果后一个元素有'value'属性，就将它放到前一个元素的'nextValue'属性中
              if (nodeList[i + 1].nodeName !== undefined) {
                nodeList[i].costTimeNew = nodeList[i + 1].costTime;
              }
            }
          }
          return {
            ...item,
            nodeList,
          };
        });
        setDataList(res.rows);
        setTotalData(res.total);
        setLoading(false);
      } else {
        setDataList([]);
        setTotalData(0);
        setLoading(false);
      }
    });
  };
  useEffect(() => {
    if (!isOpenDatePanel) {
      queryData(pageParams);
    }
  }, [currentMonth, isOpenDatePanel, deptNoStr]);
  useEffect(() => {
    // 点刷新按钮时，重新获取数据
    if (refreshFlag) {
      queryData(pageParams);
    }
  }, [refreshFlag]);
  // 切换大区查询
  const queyrDataByDept = (deptNo: string) => {
    queryData(pageParams, deptNo);
  };

  return (
    <div className={styles.agingTrackingIndex}>
      <BoxHeader
        title="时效跟踪&耗时分析"
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queyrDataByDept}
      />
      {loading ? (
        <div className={styles.listCardWarp}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : (
        <div className={styles.listCardWarp}>
          {Array.isArray(dataList) && dataList.length ? (
            dataList.map((item: any, index: number) => {
              return (
                <div className={styles.listCardBox} key={item.sales_order_no}>
                  <div className={`${styles.border_corner} ${styles.border_corner_left_top}`}></div>
                  <div
                    className={`${styles.border_corner} ${styles.border_corner_right_top}`}
                  ></div>
                  <div
                    className={`${styles.border_corner} ${styles.border_corner_left_bottom}`}
                  ></div>
                  <div
                    className={`${styles.border_corner} ${styles.border_corner_right_bottom}`}
                  ></div>
                  <div className={styles.leftOrderContent}>
                    <div className={styles.leftHeader}>SAP销售单号：{item.sales_order_no}</div>
                    <div className={styles.leftRowTH}>
                      {columns.map((item) => {
                        return (
                          <div style={{ width: item.width }} key={item.title}>
                            {item.title}
                          </div>
                        );
                      })}
                    </div>
                    <div className={styles.leftRowTr}>
                      <div style={{ width: '22%' }}>{item.delivery_no}</div>
                      <div style={{ width: '11%' }}>{item.plate_number}</div>
                      <div style={{ width: '17%' }}>{item.car_type_desc}</div>
                      <div style={{ width: '20%' }}>{item.customer_name}</div>
                      <div style={{ width: '30%' }}>{item.signing_address}</div>
                    </div>
                  </div>
                  <div className={styles.rightOrderContent}>
                    {Array.isArray(item.nodeList) && item.nodeList.length > 0
                      ? item.nodeList.map((node: any, nodeIndex: number) => {
                          return (
                            <div key={node.nodeName} className={styles.nodeCard}>
                              <div className={styles.nodeConetent}>
                                <div className={styles.nodeCircle}></div>
                                <div className={styles.nodeName}>{node.nodeName}</div>
                                <div className={styles.nodeTime}>
                                  {node.nodeTime ? moment(node.nodeTime).format('YYYY-MM-DD') : ''}
                                  <br />
                                  {node.nodeTime &&
                                  moment(node.nodeTime).format('HH:mm:ss') !== '00:00:00'
                                    ? moment(node.nodeTime).format('HH:mm:ss')
                                    : ''}
                                </div>
                              </div>
                              {/*  最后一个数据不需要箭头指向线*/}
                              {nodeIndex === item.nodeList.length - 1 ? (
                                ''
                              ) : (
                                <div className={styles.intervalLine}>
                                  <div className={styles.intervalNum}>
                                    {toHoursAndMinutes(node.costTimeNew)}
                                  </div>
                                  <div className={styles.intervalNumLine}></div>
                                  <div className={styles.intervalArrow}></div>
                                </div>
                              )}
                            </div>
                          );
                        })
                      : ''}
                  </div>
                </div>
              );
            })
          ) : (
            <NoData />
          )}
        </div>
      )}

      {totalData ? (
        <Pagination
          size="small"
          current={pageParams.pageNum}
          pageSize={pageParams.pageSize}
          total={totalData}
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
      ) : (
        ''
      )}
    </div>
  );
}
function NoData(props: any) {
  return (
    <div className={styles.listCardWarp}>
      <img src={`${IMAGE_PATH}/screen/nodata.png`} />
      <span>暂无数据</span>
    </div>
  );
}
