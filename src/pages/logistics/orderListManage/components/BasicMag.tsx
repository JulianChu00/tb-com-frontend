/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2022-07-14 11:21:38
 */
import React, { Fragment } from 'react';
import { getMomentDate } from '@/utils/utils';
import { Divider, Descriptions, Input, DatePicker, InputNumber, Select } from 'antd';
import styles from '../dispatchStyle.less';
import type { Moment } from 'moment';
const { Option } = Select;
interface BasicMagProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const BasicMag: React.FC<BasicMagProps> = (props: any) => {
  const { detailInfo, updateData, editable } = props;
  const orderInfo = detailInfo.orderInfo || {};
  const inputOnChange = (value: string | Moment | null, key: string) => {
    const obj = { ...orderInfo, [key]: value };
    updateData(obj, 'orderInfo');
  };
  return (
    <Fragment>
      <Divider dashed>订单信息</Divider>
      <div className={styles.basicMsgWarp}>
        <Descriptions title="" bordered column={4}>
          <Descriptions.Item label="订单编号">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.orderNo}
              placeholder="请输入"
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="装货时间">
            <DatePicker
              showTime
              disabled={!editable}
              value={getMomentDate(orderInfo.loadingTime)}
              onChange={(e) => {
                inputOnChange(e, 'loadingTime');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="装货地点">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.loadingPlace}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'loadingPlace');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="卸货地点">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.unloadingPlace}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'unloadingPlace');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="卸货点联系人">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.unloadingPointContact}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'unloadingPointContact');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="卸货点联系方式">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.unloadingPointTelephone}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'unloadingPointTelephone');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="运费归属">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.freightAttribution}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'freightAttribution');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.createBy}
              placeholder="请输入"
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            <DatePicker
              showTime
              disabled
              value={getMomentDate(orderInfo.createTime)}
              className={styles.inputItem}
            />
          </Descriptions.Item>
          <Descriptions.Item label="是否加急">
            <Select
              disabled={!editable}
              value={orderInfo.urgentStatus}
              className={styles.inputItem}
              onChange={(e) => {
                inputOnChange(e, 'urgentStatus');
              }}
              allowClear
            >
              <Option value="0">加急</Option>
              <Option value="1">不加急</Option>
            </Select>
          </Descriptions.Item>
          <Descriptions.Item label="备注说明 " span={3}>
            <Input
              disabled={!editable}
              maxLength={1000}
              value={orderInfo.remark}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'remark');
              }}
              className={styles.inputItem}
            />
          </Descriptions.Item>
        </Descriptions>
      </div>
    </Fragment>
  );
};
BasicMag.defaultProps = {
  detailInfo: {},
};

export default BasicMag;
