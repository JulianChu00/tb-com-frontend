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
import { limitDecimalPoint, priceFilterNoNum } from '@/utils/utils';

export default function MileageCost(props: any) {
  const { detailInfo, updateData, editable } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};
  const inputOnChange = (value: any, target: object, key: string) => {
    console.log(value);
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };

  return (
    <>
      <Divider>里程&费用信息</Divider>
      <Row className={styles.mileWarp}>
        <Col span={12}>
          <Descriptions title="里程信息" bordered column={2}>
            <Descriptions.Item label="运输全程里程" className={styles.rowStyle}>
              <InputNumber
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                min={0}
                maxLength={50}
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                width="100%"
                value={journeyInfo.fillInMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.fillInMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="重车车程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (journeyInfo.loadedVehicleMileage !== null &&
                    journeyInfo.loadedVehicleMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                value={journeyInfo.loadedVehicleMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.loadedVehicleMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (journeyInfo.loadedVehicleMileage !== null &&
                      journeyInfo.loadedVehicleMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="起点里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (journeyInfo.starPointMileage !== null && journeyInfo.starPointMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                value={journeyInfo.starPointMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.starPointMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (journeyInfo.starPointMileage !== null && journeyInfo.starPointMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="装货结束里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (journeyInfo.loadingMileage !== null && journeyInfo.loadingMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                value={journeyInfo.loadingMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.loadingMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (journeyInfo.loadingMileage !== null && journeyInfo.loadingMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="卸货结束里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (journeyInfo.unloadingMileage !== null && journeyInfo.unloadingMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                value={journeyInfo.unloadingMileage}
                onChange={(e) => {
                  inputOnChange(e, journeyInfo, 'journeyInfo.unloadingMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (journeyInfo.unloadingMileage !== null && journeyInfo.unloadingMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                value={journeyInfo.nodeRemark}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                onChange={(e) => {
                  inputOnChange(e.target.value, journeyInfo, 'journeyInfo.nodeRemark');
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
                // precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.roadToll !== null && freightInfo.roadToll >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.roadToll}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.roadToll');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (freightInfo.roadToll !== null && freightInfo.roadToll >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="洗消费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.washingConsumption !== null && freightInfo.washingConsumption >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.washingConsumption}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.washingConsumption');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (freightInfo.washingConsumption !== null && freightInfo.washingConsumption >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="食宿费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.boardAndLodging !== null && freightInfo.boardAndLodging >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.boardAndLodging}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.boardAndLodging');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (freightInfo.boardAndLodging !== null && freightInfo.boardAndLodging >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="核酸检测费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.nucleicAcidTestingFee !== null &&
                    freightInfo.nucleicAcidTestingFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.nucleicAcidTestingFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.nucleicAcidTestingFee');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    transportOrderInfo.operationStatus == '2' ||
                    (freightInfo.nucleicAcidTestingFee !== null &&
                      freightInfo.nucleicAcidTestingFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="其他费用" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                formatter={limitDecimalPoint}
                parser={priceFilterNoNum}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                value={freightInfo.otherFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.otherFee');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                value={freightInfo.nodeRemark}
                onChange={(e) => {
                  inputOnChange(e.target.value, freightInfo, 'freightInfo.nodeRemark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>
    </>
  );
}
