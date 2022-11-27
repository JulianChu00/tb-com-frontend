/*
 * @fileTile: 里程&费用信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 14:30:23
 * @LastEditTime: 2022-07-14 15:08:59
 */
import React, { useState, useEffect } from 'react';
import { Descriptions, Divider, Row, Col, Input, InputNumber, Select } from 'antd';
import styles from '../dispatchStyle.less';
import { queryAllCompany } from '@/services/Freight';

export default function MileageCost(props: any) {
  const [allCompany, setAllCompany] = useState([]);
  const { detailInfo, updateData } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};

  // 同步mileageAndFeeInfo
  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };
  // select【运输单运费归属】获取freightAttribution
  const changeCompany = (value: any) => {
    const currentOption = allCompany.find((item) => {
      return item.depId === value;
    });
    const freightAttributionObj = {
      freightAttributionId: value,
      freightAttribution: currentOption?.depName,
    };
    emitTransportOrderInfo(freightAttributionObj, transportOrderInfo, 'freightAttributionObj');
  };
  // 同步transportOrderInfo
  const emitTransportOrderInfo = (value: any, target: object, key: string) => {
    const obj = { ...target, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  // 获取运输单运费归属下拉
  const getCompanyOptions = () => {
    queryAllCompany().then((res: any) => {
      if (res.code == 200) {
        setAllCompany(res.data);
      }
    });
  };
  useEffect(() => {
    getCompanyOptions();
  }, []);

  return (
    <>
      <Divider>里程&费用信息</Divider>
      <Descriptions bordered column={4}>
        <Descriptions.Item label="运输单运费归属">
          <Select
            showSearch
            disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
            value={
              transportOrderInfo.freightAttributionObj?.freightAttributionId ||
              transportOrderInfo.freightAttributionId
            }
            style={{ width: 280 }}
            options={allCompany}
            fieldNames={{ label: 'depName', value: 'depId' }}
            filterOption={(input, option) => {
              return option?.['depName'].toLowerCase().includes(input.toLowerCase());
            }}
            onChange={(e) => {
              changeCompany(e);
            }}
          />
        </Descriptions.Item>
        <Descriptions.Item label="死亡数" className={styles.rowStyle}>
          <InputNumber
            disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
            value={transportOrderInfo.deathQuantity}
            min={0}
            maxLength={50}
            onChange={(e) => {
              emitTransportOrderInfo(e, transportOrderInfo, 'deathQuantity');
            }}
          />
        </Descriptions.Item>
        <Descriptions.Item label="缺少数" className={styles.rowStyle}>
          <InputNumber
            disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
            value={transportOrderInfo.lackQuantity}
            min={0}
            maxLength={50}
            onChange={(e) => {
              emitTransportOrderInfo(e, transportOrderInfo, 'lackQuantity');
            }}
          />
        </Descriptions.Item>
        <Descriptions.Item label="损耗数" className={styles.rowStyle}>
          <InputNumber
            disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
            value={transportOrderInfo.lossQuantity}
            min={0}
            maxLength={50}
            onChange={(e) => {
              emitTransportOrderInfo(e, transportOrderInfo, 'lossQuantity');
            }}
          />
        </Descriptions.Item>
      </Descriptions>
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
            <Descriptions.Item label="导航里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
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
                /* TODO: */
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
            <Descriptions.Item label="结算里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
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
                /* TODO: */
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
            <Descriptions.Item label="垫付过路费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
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
            <Descriptions.Item label="垫付油费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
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
                // TODO:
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
            <Descriptions.Item label="重车过桥过路费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.heavycrossingFee !== null && freightInfo.heavycrossingFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.heavycrossingFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.heavycrossingFee');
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
                    (freightInfo.heavycrossingFee !== null && freightInfo.heavycrossingFee >= 0)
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
            <Descriptions.Item label="维修费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.maintenanceFee !== null && freightInfo.maintenanceFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.maintenanceFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.maintenanceFee ');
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
                    (freightInfo.maintenanceFee !== null && freightInfo.maintenanceFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="餐补费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.mealsupplementFee !== null && freightInfo.mealsupplementFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.mealsupplementFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.mealsupplementFee ');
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
                    (freightInfo.mealsupplementFee !== null && freightInfo.mealsupplementFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="住宿费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.hotelFee !== null && freightInfo.hotelFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.hotelFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.hotelFee');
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
                    (freightInfo.hotelFee !== null && freightInfo.hotelFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="闲置（隔离）费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.idleFee !== null &&
                    freightInfo.idleFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.idleFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.idleFee');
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
                    (freightInfo.idleFee !== null &&
                      freightInfo.idleFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="尿素费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.ureaFee !== null &&
                    freightInfo.ureaFee >= 0)
                    ? ''
                    : styles.error
                }`}
                value={freightInfo.ureaFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.ureaFee');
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
                    (freightInfo.ureaFee !== null &&
                      freightInfo.ureaFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="罚款" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                disabled={
                  transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'
                }
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  transportOrderInfo.operationStatus == '2' ||
                  (freightInfo.ureaFee !== null &&
                    freightInfo.ureaFee >= 0)
                    ? ''
                    : styles.error
                }`}
                // TODO:
                value={freightInfo.ureaFee}
                onChange={(e) => {
                  inputOnChange(e, freightInfo, 'freightInfo.ureaFee');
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
                    (freightInfo.ureaFee !== null &&
                      freightInfo.ureaFee >= 0)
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
