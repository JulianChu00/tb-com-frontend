/*
 * @fileTile: 里程&费用信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2022-07-14 15:08:59
 */
import React from 'react';
import { Descriptions, Divider, Row, Col, Input, InputNumber } from 'antd';
import styles from '../dispatchStyle.less';

export default function MileageCost(props: any) {
  const { detailInfo, updateData, editable } = props;
  const transportOrderMileageNode = detailInfo.transportOrderMileageNode || {};
  const transportOrderFeeNode = detailInfo.transportOrderFeeNode || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...transportOrderMileageNode, [key]: value };
    updateData(obj, 'orderInfo');
  };
  return (
    <>
      <Divider dashed>里程&费用信息</Divider>
      <Row className={styles.mileWarp}>
        <Col span={12}>
          <Descriptions title="里程信息" bordered column={2}>
            <Descriptions.Item label="运输全程里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="重车车程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="起点里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="装货结束里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="卸货结束里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                value={transportOrderMileageNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
        <Col span={12}>
          <Descriptions title="费用信息" bordered column={2} className={styles.rowStyle}>
            <Descriptions.Item label="过路费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="洗消费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="食宿费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="核酸检测费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="其他费用" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                width="100%"
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                value={transportOrderFeeNode.loadingPlace}
                onChange={(e) => {
                  inputOnChange(e.target.value, 'remark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>
    </>
  );
}
