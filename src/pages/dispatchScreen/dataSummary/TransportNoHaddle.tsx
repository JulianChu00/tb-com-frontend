/*
 * @fileTile:
 * @Description: 运单处理
 * @Autor: zsf
 * @Date: 2024-06-14 11:23:32
 * @LastEditTime: 2024-07-10 14:16:53
 */
import React, { useEffect, useState } from 'react';
import styles from './dataSummary.less';
import CustomIcon from '@/utils/CustomIcon';
import { Avatar, Space, message } from 'antd';
import { getBigPlatformPigWayBill } from '@/services/Screen';
import moment from 'moment';
import { Loading } from '@/components/Loading';
import { IMAGE_PATH } from '@/utils/common';

export default function TransportNoHaddle(props: any) {
  const {
    setShowPigTransport,
    showPigTransport,
    refreshFlag,
    dateRange,
    isOpenDatePanel,
    deptNoStr,
    activeTab,
  } = props;

  const [initDataList, setInitDataList] = useState([]);
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transportOrder, setTransportOrder] = useState({});
  const queryBigPlatformPigWayBill = () => {
    setLoading(true);
    // moment获取当天
    getBigPlatformPigWayBill({
      startDate: moment(dateRange[0]).format('YYYY-MM-DD'),
      endDate: moment(dateRange[1]).format('YYYY-MM-DD'),
      deptNoStr: deptNoStr ? deptNoStr.toString() : '',
      bizType: activeTab,
    }).then((res: any) => {
      if (res.code === 200) {
        const list = res.data?.list || [];
        // 取list前两个
        const showList = list.slice(0, 2);
        setTransportOrder(res.data?.transportOrder);
        setInitDataList(res.data?.list);
        setLoading(false);
        if (showPigTransport) {
          setDataList(res.data?.list);
        } else {
          setDataList(showList);
        }

      } else {
        setTransportOrder({});
        setDataList([]);
        setInitDataList([]);
        setLoading(false);
        message.error(res.msg || '查询运单处理失败');
      }
    });
  };
  useEffect(() => {
    if (showPigTransport) {
      setDataList(initDataList);
    } else {
      // 截取数组前两个 不改变原数组
      // const initDataList = [1, 2, 3, 4, 5];
      const showDataList = initDataList.slice(0, 2);
      setDataList(showDataList);
    }
  }, [showPigTransport]);
  useEffect(() => {
    // 切换类型时 重新查询
    if (!isOpenDatePanel && activeTab) {
      queryBigPlatformPigWayBill();
    }
  }, [isOpenDatePanel, activeTab, deptNoStr]);
  useEffect(() => {
    // 点击刷新按钮 刷新数据
    if (refreshFlag) {
      queryBigPlatformPigWayBill();
    }
  }, [refreshFlag]);

  return (
    <div className={styles.transportNoHaddle} style={{ width: showPigTransport ? '100%' : 520 }}>
      <div className={styles.headerBoxWarp}>
        <div className={styles.boxIconWarp}></div>
        <div>当天实时运单处理</div>
        <div
          className={styles.rightAction}
          onClick={() => {
            setShowPigTransport(() => !showPigTransport);
          }}
        >
          {showPigTransport ? '收起' : '展开'}
          <img
            src={`${IMAGE_PATH}/screen/arrowDown.png`}
            style={{
              transform: showPigTransport ? 'rotate(90deg)' : 'rotate(-90deg)',
              marginLeft: 6,
            }}
          />
          {/* <CustomIcon
            type="icon-zhankai"
            style={{ transform: showPigTransport ? 'rotate(180deg)' : '' }}
          /> */}
        </div>
      </div>
      {loading ? (
        <div className={styles.contentBox}>
          <Loading show={loading} tip="加载中" />
        </div>
      ) : (
        <div className={styles.contentBox}>
          <div className={styles.driverBillBox}>
            <div className={`${styles.border_corner} ${styles.border_corner_left_top}`}></div>
            <div className={`${styles.border_corner} ${styles.border_corner_right_top}`}></div>
            <div className={`${styles.border_corner} ${styles.border_corner_left_bottom}`}></div>
            <div className={`${styles.border_corner} ${styles.border_corner_right_bottom}`}></div>
            <div className={styles.contentBoxHeader}>
              <Space className={styles.leftText}>
                <CustomIcon type="icon-lujing" />
                司机运单处理
              </Space>
              <div>
                <span>运单总数：</span>
                <span className={styles.rightNum}>{transportOrder?.totalCnt || 0}</span>
              </div>
            </div>
            <div className={styles.contentBoxFooter}>
              <div>
                <div>待接单/发车</div>
                <div className={styles.contentBoxFooterNum}>
                  {transportOrder?.unProcessCnt || 0}
                </div>
              </div>
              <div>
                <div>运输中</div>
                <div className={styles.contentBoxFooterNum}>
                  {transportOrder?.transportingCnt || 0}
                </div>
              </div>
              <div>
                <div>运输完成</div>
                <div className={styles.contentBoxFooterNum}>
                  {transportOrder?.completedCnt || 0}
                </div>
              </div>
              <div>
                <div>数据上传</div>
                <div className={styles.contentBoxFooterNum}>{transportOrder?.loadedCnt || 0}</div>
              </div>
            </div>
          </div>
          <div className={styles.contentBoxBody}>
            {dataList.map((item) => {
              return (
                <BoxCard data={item} key={item.dispatcher} showPigTransport={showPigTransport} />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
function BoxCard(props: any) {
  const { data, showPigTransport } = props;
  return (
    <div className={styles.boxBodyCard} style={{ marginRight: showPigTransport ? '10px' : 0 }}>
      <div className={styles.contentBoxHeader}>
        <Space className={styles.leftText}>
          <Avatar size="small" src={`${IMAGE_PATH}/screen/touxiang.png`} />
          {data.dispatcher_name}
        </Space>
        <div style={{ color: '#00C8FF' }}>
          <span>订单总数：</span>
          <span className={styles.rightNum}>{data.totalCnt || 0}</span>
        </div>
      </div>
      <div className={styles.contentBoxFooter}>
        <div>
          <div className={styles.cardMiniText}>新增订单</div>
          <div>{data.orderCnt || 0}</div>
        </div>
        <div>
          <div className={styles.cardMiniText}>调度派车</div>
          <div>{data.dispatcherCnt || 0}</div>
        </div>
        <div>
          <div className={styles.cardMiniText}>结算确认</div>
          <div>{data.settleCnt || 0}</div>
        </div>
      </div>
    </div>
  );
}
