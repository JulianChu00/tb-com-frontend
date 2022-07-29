//里程&费用信息
import React from 'react';
import { Descriptions, Divider, Row, Col, Input, InputNumber } from 'antd';
import styles from '../coldTransportPageStyle.less';


interface MileageProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const MileageCost: React.FC<MileageProps> = (props: any) => {
  const { detailInfo,updateData} = props;
  const mileageAndFeeInfo = detailInfo.mileageAndFeeInfo || {};
  const transportOrderInfo= detailInfo.transportOrderInfo||{};
  const journeyInfo = mileageAndFeeInfo.journeyInfo || {};
  const freightInfo = mileageAndFeeInfo.freightInfo || {};
  const inputOnChange = (value: any, target: object, key: string) => {
    const subObj = { ...target, [key.split('.')[1]]: value };
    const obj = { ...mileageAndFeeInfo, [key.split('.')[0]]: subObj };
    updateData(obj, 'mileageAndFeeInfo');
  };
  return (
    <>
      <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>里程&费用信息</Divider>
      <Row className={styles.mileWarp}>
        <Col span={12}>
          <Descriptions title="里程信息" bordered column={2}>
            <Descriptions.Item label="运输全程里程" className={styles.rowStyle}>
              <InputNumber
                // disabled={transportOrderInfo.status == '5'}
                min={0}
                maxLength={50}
                precision={2}
                width="100%"
                value={mileageAndFeeInfo.yunshuquanchenlichen}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.fillInMileage');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage >= 0)
                    ? ''
                    : styles.error
                }`}
              />
               <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (journeyInfo.fillInMileage !== null && journeyInfo.fillInMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                全程里程必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="重车车程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                precision={2}
                value={mileageAndFeeInfo.chongchelichen}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (journeyInfo.loadedVehicleMileage !== null &&
                    journeyInfo.loadedVehicleMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.loadedVehicleMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (journeyInfo.loadedVehicleMileage !== null &&
                      journeyInfo.loadedVehicleMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                重车车程必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="靠台里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                className={`${
                  transportOrderInfo.status == '5' ||
                  (journeyInfo.starPointMileage !== null && journeyInfo.starPointMileage >= 0)
                    ? ''
                    : styles.error
                }`}
                value={mileageAndFeeInfo.kaotailichen}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.starPointMileage');
                }}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (journeyInfo.starPointMileage !== null && journeyInfo.starPointMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                靠台里程必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="卸货结束里程" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.xiehuojieshulichen}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.loadingMileage');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (journeyInfo.unloadingMileage !== null && journeyInfo.unloadingMileage >= 0)
                    ? ''
                    : styles.error
                }`}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (journeyInfo.unloadingMileage !== null && journeyInfo.unloadingMileage >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                卸货结束里程必填且不小于零
              </div>
            </Descriptions.Item>
           
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                value={mileageAndFeeInfo.beizhuxinxi}
                // disabled={transportOrderInfo.status == '5'}
                onChange={(e) => {
                  inputOnChange(e.target.value, mileageAndFeeInfo, 'mileageAndFeeInfo.nodeRemark');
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
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.guolufei}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.roadToll');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (freightInfo.roadToll !== null && freightInfo.roadToll >= 0)
                    ? ''
                    : styles.error
                }`}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (freightInfo.roadToll !== null && freightInfo.roadToll >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                过路费必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="洗消费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.xixiaofei}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.washingConsumption');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (freightInfo.washingConsumption !== null && freightInfo.washingConsumption >= 0)
                    ? ''
                    : styles.error
                }`}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (freightInfo.washingConsumption !== null && freightInfo.washingConsumption >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                洗消费必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="食宿费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.shisufei}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.boardAndLodging');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (freightInfo.boardAndLodging !== null && freightInfo.boardAndLodging >= 0)
                    ? ''
                    : styles.error
                }`}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (freightInfo.boardAndLodging !== null && freightInfo.boardAndLodging >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                食宿费必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="核酸检测费" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.hesuanjiancefei}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.nucleicAcidTestingFee');
                }}
                className={`${
                  transportOrderInfo.status == '5' ||
                  (freightInfo.nucleicAcidTestingFee !== null &&
                    freightInfo.nucleicAcidTestingFee >= 0)
                    ? ''
                    : styles.error
                }`}
              />
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display:
                    transportOrderInfo.status == '5' ||
                    (freightInfo.nucleicAcidTestingFee !== null &&
                      freightInfo.nucleicAcidTestingFee >= 0)
                      ? 'none'
                      : 'block',
                }}
              >
                核酸检测费必填且不小于零
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="其他费用" className={styles.rowStyle}>
              <InputNumber
                min={0}
                maxLength={50}
                precision={2}
                // disabled={transportOrderInfo.status == '5'}
                width="100%"
                value={mileageAndFeeInfo.qitafeiyong}
                onChange={(e) => {
                  inputOnChange(e, mileageAndFeeInfo, 'mileageAndFeeInfo.otherFee');
                }}
              />
            </Descriptions.Item>
            <Descriptions.Item label="备注信息">
              <Input
                maxLength={1000}
                // disabled={transportOrderInfo.status == '5'}
                value={mileageAndFeeInfo.beizhuxinxiy}
                onChange={(e) => {
                  inputOnChange(e.target.value, mileageAndFeeInfo, 'mileageAndFeeInfo.nodeRemark');
                }}
              />
            </Descriptions.Item>
          </Descriptions>
        </Col>
      </Row>
    </>
  );
}
MileageCost.defaultProps = {
  detailInfo: {},
};

export default MileageCost;