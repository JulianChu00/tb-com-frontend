import { Button, InputNumber, message, Modal, Space, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import styles from './flexibleSchedue.less';

import MergeCarTable from './MergeCarTable';
import { differenceBy, uniq, uniqBy } from 'lodash';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import FlexibleGoodsTable from './FlexibleGoodsTable';
import BasicMsgInputSimple from './BasicMsgInputSimple';
import styles2 from '../dispatchStyle.less';

interface ModalProps {
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
  orderDetail: any;
}
const MergeModal: React.FC<ModalProps> = (prop: any) => {
  const {
    isModalOpen,
    setIsModalOpen,
    orderDetail,
    goodsProps,
    handleOrderSplitSchedule,
    confirmLoading,
    disabled,
    defaultBatchInfo,
    setDefaultBatchInfo,
    allLevelLoadingFactory,
    orderStatusObj,
  } = prop;
  const { orderVehicle, orderGoods, orderInfo } = orderDetail || {};
  const isFeedOrder = orderInfo?.orderType == '1'; // 饲料订单
  const dispatchType = orderInfo?.dispatchType; //调度情况
  const [carInfo, setCarInfo] = useState([]);
  const [goodsInfo, setGoodsInfo] = useState([]);
  const [currentKey, setCurrentKey] = useState('1'); // 超载提示
  const [transportTimes, setTransportTimes] = useState(1); // 运输次数
  // 是否是查看多车多派
  const isViewMoreToMore =
    orderStatusObj.orderStatus && !['1', '4'].includes(orderStatusObj.orderStatus);
  const handleCancel = () => {
    setIsModalOpen(false);
    setGoodsInfo([]);
    setDefaultBatchInfo(null);
    Modal.destroyAll();
  };
  const handleOk = () => {
    const diffType = isFeedOrder ? 'goodsAvgWeight' : 'goodsNumber';
    const descType = isFeedOrder ? '重量' : '数量';
    const unitType = isFeedOrder ? 'KG' : '头';
    if (goodsInfo.some((val: any) => !val[diffType] || val[diffType] == 0 || !val.carNo)) {
      message.error('有必填项没填');
      return;
    }
    const newOrderVehicle =
      orderInfo.orderStatus == '2'
        ? orderVehicle.filter((val) => val.transportOrderNo)
        : orderVehicle;

    if (uniqBy(goodsInfo, 'carNo')?.length !== uniqBy(newOrderVehicle, 'carNo')?.length) {
      message.error('有车辆未选择分派运输任务，请核对');
      return;
    }
    const noSelected = differenceBy(
      uniqBy(orderGoods, 'goodsType'),
      uniqBy(goodsInfo, 'goodsType'),
      'goodsType',
    );
    if (noSelected?.length) {
      message.error({
        content: (
          <span>
            货物类型
            {noSelected?.map((val: any) => {
              return <span key={val.goodsType}>【{val.goodsType}】</span>;
            })}
            未选择，请核对
          </span>
        ),
      });
      return;
    }
    let valid = false;
    const errArr = [];
    for (let i = 0; i < orderGoods.length; i++) {
      const ele = orderGoods[i];
      if (errArr.findIndex((val) => val.includes(ele.goodsType)) > -1) continue;
      const sorceWeightSum = orderGoods.reduce((a: any, b: any) => {
        if (b.goodsType === ele.goodsType) {
          return a + Number(b[diffType]);
        } else {
          return a;
        }
      }, 0);
      const weightSum = goodsInfo.reduce((a: any, b: any) => {
        if (b.goodsType === ele.goodsType) {
          return a + Number(b[diffType]);
        } else {
          return a;
        }
      }, 0);
      if (weightSum > sorceWeightSum) {
        errArr.push(
          `货物【${ele.goodsType}】拆分总${descType}为${weightSum}${unitType}，超过原有货物总${descType}${sorceWeightSum}${unitType}，请核对`,
        );
        valid = true;
      }
    }
    if (valid) {
      message.error({
        content: (
          <>
            {errArr.map((val) => (
              <div key={val}>{val}</div>
            ))}
          </>
        ),
      });
      return;
    }
    const params = {
      ...orderDetail,
      carGoods: goodsInfo,
    };
    params.orderInfo.dispatchType = currentKey;
    handleOrderSplitSchedule(params);
  };
  const selectBefore = (
    <Button
      type="link"
      size="small"
      disabled={disabled || transportTimes <= 1}
      icon={<MinusOutlined />}
      onClick={() => {
        setTransportTimes(transportTimes - 1);
        setGoodsInfo(goodsInfo.filter((val: any) => val.loopNo < transportTimes));
      }}
    />
  );
  const selectAfter = (
    <Button
      type="link"
      size="small"
      disabled={disabled}
      icon={<PlusOutlined />}
      onClick={() => {
        setTransportTimes(transportTimes + 1);
      }}
    />
  );
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  const onGoodsChange = (goods: any, type: string) => {
    if (type === 'MoreToMore') {
      goods.forEach((val: any) => {
        val.carNo = goods[0].carNo;
      });
    }
    const batchNoArr = goods.map((val: any) => val.batchNum);
    const carGoods = goodsInfo.filter((val: any) => !uniq(batchNoArr).includes(val.batchNum));
    setGoodsInfo(carGoods.concat(goods));
  };
  const oneToMore = {
    ...goodsProps,
    currentKey,
    goodsTypeOptions:
      uniqBy(orderGoods, 'goodsType')?.map((val: any) => {
        return { dictLabel: val.goodsType, dictValue: val.goodsType };
      }) || [],
    onGoodsChange,
    disabled,
  };
  useEffect(() => {
    if (defaultBatchInfo?.length) {
      setGoodsInfo(defaultBatchInfo.reduce((a: any, b: any) => a.concat(b.orderGoods || []), []));
    }
    // 如果是查看查状态 需要判断单子类型 查看哪一个tab
    if (isViewMoreToMore) {
      setCurrentKey(dispatchType ? dispatchType.toString() : '1');
    } else {
      const length = uniqBy(orderVehicle, 'carNo')?.length;
      setCurrentKey(length > 1 ? '2' : '1');
    }
    setTransportTimes(defaultBatchInfo?.length || uniqBy(orderVehicle, 'carNo')?.length || 1);
  }, [defaultBatchInfo, orderVehicle]);
  return (
    <>
      <Modal
        className={styles.mergeModal}
        maskClosable={false}
        title={
          <div>
            灵活调度【
            <span style={{ color: 'red' }}>
              用于一辆车多次循环，执行运输任务、也支持一次调度安排多车运输任务
            </span>
            】
          </div>
        }
        visible={isModalOpen}
        destroyOnClose={true}
        width={1200}
        footer={
          <Space size="large">
            {disabled ? (
              <Button type="primary" onClick={handleCancel}>
                返 回
              </Button>
            ) : (
              <>
                <Button onClick={handleCancel}>取 消</Button>
                <Button
                  type="primary"
                  loading={confirmLoading}
                  onClick={() => {
                    handleOk();
                  }}
                >
                  确 认
                </Button>
              </>
            )}
          </Space>
        }
        onCancel={handleCancel}
      >
        <Tabs
          type="card"
          activeKey={currentKey}
          onChange={(key) => {
            setCurrentKey(key);
          }}
        >
          <Tabs.TabPane
            tab="一车多派"
            key="1"
            disabled={
              (dispatchType !== 1 && isViewMoreToMore) || uniqBy(orderVehicle, 'carNo')?.length > 1
            }
          >
            <Space className={styles.mb20}>
              <div>设置执行运输任务次数：</div>
              <InputNumber
                addonBefore={selectBefore}
                addonAfter={selectAfter}
                min={1}
                controls={false}
                step={1}
                value={transportTimes}
                disabled={disabled}
                onChange={(val) => setTransportTimes(val)}
              />
              <span style={{ color: 'red' }}>*每一车次都需要货物信息</span>
            </Space>
            <div className={styles.mb14}>调度车辆选择：</div>
            {/* 车辆编辑 */}
            <MergeCarTable
              disabled={true}
              defaultCar={uniqBy(orderVehicle, 'carNo')}
              onChange={onCarChange}
            />
            {/* 货物信息 */}
            <div className={styles.goodsWrap}>
              {Array(transportTimes)
                .fill(0)
                .map((val, idx) => {
                  return (
                    <div key={idx} className={styles.batchGoods}>
                      <div className={styles.batchNo}>{idx + 1}</div>
                      <div className={styles.batchTransportNo}>
                        运输单：{defaultBatchInfo?.[idx]?.batchNum || '-'}（
                        {defaultBatchInfo?.[idx]?.statusDesc || '-'}）
                      </div>
                      <FlexibleGoodsTable
                        {...oneToMore}
                        type="oneToMore"
                        loopNo={idx + 1}
                        status={defaultBatchInfo?.[idx]?.status}
                        batchNo={defaultBatchInfo?.[idx]?.batchNum || idx + 1}
                        defaultBatchInfo={defaultBatchInfo?.[idx]?.orderGoods}
                      />
                    </div>
                  );
                })}
            </div>
          </Tabs.TabPane>
          <Tabs.TabPane
            tab="多车多派"
            key="2"
            disabled={
              (dispatchType !== 2 && isViewMoreToMore) || uniqBy(orderVehicle, 'carNo')?.length <= 1
            }
          >
            {/* 货物信息 */}
            <div className={styles.goodsWrap}>
              {Array(transportTimes)
                .fill(0)
                .map((val, idx) => {
                  return (
                    <div key={idx} className={styles.batchGoods}>
                      <div className={styles.batchNo}>{idx + 1}</div>
                      <Space className={styles.batchTransportNo}>
                        <div className={styles.carNo}>
                          {defaultBatchInfo?.length
                            ? `${defaultBatchInfo?.[idx]?.carNo?.slice(0, 2)}·${defaultBatchInfo?.[
                                idx
                              ]?.carNo?.slice(2, defaultBatchInfo?.[idx]?.carNo.length)}`
                            : goodsInfo?.find((ite: any) => ite.carNo && ite.loopNo == idx + 1)
                                ?.carNo || '-'}
                        </div>
                        <div>
                          运输单：{defaultBatchInfo?.[idx]?.batchNum || '-'}（
                          {defaultBatchInfo?.[idx]?.statusDesc || '-'}）
                        </div>
                      </Space>
                      <FlexibleGoodsTable
                        {...oneToMore}
                        type="MoreToMore"
                        loopNo={idx + 1}
                        status={defaultBatchInfo?.[idx]?.status}
                        batchNo={defaultBatchInfo?.[idx]?.batchNum || idx + 1}
                        defaultBatchInfo={defaultBatchInfo?.[idx]?.orderGoods}
                      />
                    </div>
                  );
                })}
            </div>
          </Tabs.TabPane>
          {isViewMoreToMore ? (
            <Tabs.TabPane tab="一车多卸" key="3" disabled={dispatchType !== 3}>
              <MergeCarTable
                disabled={true}
                defaultCar={uniqBy(orderVehicle, 'carNo')}
                onChange={onCarChange}
              />
              <div className={styles.goodsWrap}>
                {Array.isArray(defaultBatchInfo)
                  ? defaultBatchInfo.map((it, idx) => {
                      return (
                        <div className={styles.batchGoods}>
                          <div className={styles.batchNo}>{idx + 1}</div>
                          <div className={styles.batchTransportNo}>
                            运输单：{it?.batchNum || '-'}（{it?.statusDesc || '-'}）
                          </div>
                          <div
                            className={styles2.dispatchWarp}
                            style={{ padding: '10px 10px 0 10px' }}
                          >
                            <BasicMsgInputSimple
                              editable={false}
                              allLevelLoadingFactory={allLevelLoadingFactory}
                              orderInfo={it.transportOrder}
                              transportOrder={it.transportOrder}
                            />
                          </div>
                          <FlexibleGoodsTable
                            {...oneToMore}
                            type="oneToMore"
                            loopNo={idx + 1}
                            status={defaultBatchInfo?.[idx]?.status}
                            batchNo={defaultBatchInfo?.[idx]?.batchNum || idx + 1}
                            defaultBatchInfo={defaultBatchInfo?.[idx]?.orderGoods}
                          />
                        </div>
                      );
                    })
                  : ''}
              </div>
            </Tabs.TabPane>
          ) : (
            ''
          )}
        </Tabs>
      </Modal>
    </>
  );
};

export default MergeModal;
