import { Button, InputNumber, Modal, Space, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import styles from './flexibleSchedue.less';

import MergeCarTable from './MergeCarTable';
import { uniq } from 'lodash';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import FlexibleGoodsTable from './FlexibleGoodsTable';
import { flexibleSchedule } from '@/services/Logistics';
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
  } = prop;
  const { orderVehicle, orderGoods } = orderDetail || {};
  const [carInfo, setCarInfo] = useState([]);
  const [goodsInfo, setGoodsInfo] = useState([]);
  const [loading, setLoading] = useState(false);
  // const [confirmLoading, setConfirmLoading] = useState(false);
  const [currentKey, setCurrentKey] = useState('1'); // 超载提示
  const [transportTimes, setTransportTimes] = useState(1); // 运输次数

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  const handleOk = () => {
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
      disabled={transportTimes <= 1}
      icon={<MinusOutlined />}
      onClick={() => setTransportTimes(transportTimes - 1)}
    />
  );
  const selectAfter = (
    <Button
      type="link"
      size="small"
      icon={<PlusOutlined />}
      onClick={() => setTransportTimes(transportTimes + 1)}
    />
  );
  // 选择车辆后回调
  const onCarChange = (car: any) => {
    setCarInfo(car);
  };
  const onGoodsChange = (goods: any) => {
    const batchNoArr = goods.map((val) => val.batchNum);
    const carGoods = goodsInfo.filter((val) => !uniq(batchNoArr).includes(val.batchNum));
    setGoodsInfo(carGoods.concat(goods));
  };
  const oneToMore = {
    ...goodsProps,
    currentKey,
    goodsTypeOptions:
      orderGoods?.map((val: any) => {
        return { dictLabel: val.goodsType, dictValue: val.goodsType };
      }) || [],
    onGoodsChange,
  };
  const MoreToMore = {
    ...goodsProps,
    currentKey,
    goodsTypeOptions:
      orderGoods?.map((val: any) => {
        return { dictLabel: val.goodsType, dictValue: val.goodsType };
      }) || [],
    onGoodsChange,
  };
  useEffect(() => {
    if (orderVehicle?.length == 1) {
      setCurrentKey('1');
    } else {
      setCurrentKey('2');
    }
  }, [orderVehicle]);

  return (
    <>
      <Modal
        className={styles.mergeModal}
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
        width={1000}
        footer={
          <Space size="large">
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
          </Space>
        }
        // onOk={handleOk}
        onCancel={handleCancel}
      >
        <Tabs
          type="card"
          activeKey={currentKey}
          onChange={(key) => {
            setCurrentKey(key);
          }}
        >
          <Tabs.TabPane tab="一车多派" key="1" disabled={orderVehicle?.length > 1}>
            <Space className={styles.mb20}>
              <div>设置执行运输任务次数：</div>
              <InputNumber
                addonBefore={selectBefore}
                addonAfter={selectAfter}
                min={1}
                controls={false}
                step={1}
                value={transportTimes}
                onChange={(val) => setTransportTimes(val)}
              />
              <span style={{ color: 'red' }}>*每一车次都需要货物信息</span>
            </Space>
            <div className={styles.mb14}>调度车辆选择：</div>
            {/* 车辆编辑 */}
            <MergeCarTable defaultCar={orderVehicle} onChange={onCarChange} />
            {/* 货物信息 */}
            {String(transportTimes)
              .repeat(transportTimes)
              .split('')
              .map((val, idx) => {
                return (
                  <div key={idx} className={styles.batchGoods}>
                    <div className={styles.batchNo}>{idx + 1}</div>
                    <FlexibleGoodsTable {...oneToMore} batchNo={idx + 1} />
                  </div>
                );
              })}
          </Tabs.TabPane>
          <Tabs.TabPane tab="多车多派" key="2" disabled={orderVehicle?.length <= 1}>
            {/* 货物信息 */}
            <FlexibleGoodsTable {...MoreToMore} />
          </Tabs.TabPane>
        </Tabs>
      </Modal>
    </>
  );
};

export default MergeModal;
