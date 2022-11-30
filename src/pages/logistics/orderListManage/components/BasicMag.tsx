/*
 * @fileTile: 调度信息-基础信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 10:41:31
 * @LastEditTime: 2022-07-14 11:21:38
 */
import React, { Fragment, useState, useEffect } from 'react';
import { getFormatDate, getMomentDate } from '@/utils/utils';
import { Divider, Descriptions, Input, DatePicker, InputNumber, Select, message } from 'antd';
import styles from '../dispatchStyle.less';
import type { Moment } from 'moment';
import { history } from 'umi';
import { getAllFeedUnit } from '@/services/Logistics';
const { Option } = Select;
interface BasicMagProps {
  detailInfo: object;
  updateData: (value: any, key: string) => void;
}
const BasicMag: React.FC<BasicMagProps> = (props: any) => {
  const { detailInfo, updateData, editable, from } = props;
  const orderInfo = detailInfo.orderInfo || {};
  console.log('orderInfo:', orderInfo);
  
  const [loadingPhoneTip, setloadingPhoneTip] = useState('联系方式必填且格式正确');
  const [phoneTip, setPhoneTip] = useState('联系方式必填且格式正确');
  const [allLoadingFarm, setAllLoadingFarm] = useState([]); // 所有装货场
  // const [allUnLoadingFarm, setAllUnLoadingFarm] = useState([]); // 所有卸货场
  const [currentLoadingFarm, setCurrentLoadingFarm] = useState({});
  const [currentUnLoadingFarm, setCurrentUnLoadingFarm] = useState({});
  /* if(orderInfo.id){
    setCurrentLoadingFarm({
      departmentCode: orderInfo.loadingFarmId,
      departmentName: orderInfo.loadingFarm,
    });
    setCurrentUnLoadingFarm({
      departmentCode: orderInfo.unloadingFarmId,
      departmentName: orderInfo.unloadingFarm,
    })
  } */
  const inputOnChange = (value: string | Moment | null | object, key: string) => {
    const obj = { ...orderInfo, [key]: value };
    updateData(obj, 'orderInfo');
  };
  const toOrderDetail = () => {
    history.push({
      pathname: '/logistics/order/dispatch',
      query: { orderNo: orderInfo.orderNo, from: 'orderList' },
    });
  };
  const phoneReg = /^(13[0-9]|14[01456879]|15[0-35-9]|16[2567]|17[0-8]|18[0-9]|19[0-35-9])\d{8}$/;
  // 选择装货场
  const changeLoadingFarm = (v, key) => {
    if (v) {
      const currentFarm: any = allLoadingFarm.find((item) => {
        return item.departmentCode === v;
      });
      setCurrentLoadingFarm(currentFarm || {});
      if (v === currentUnLoadingFarm.departmentCode) {
        message.error('装货场与卸货场不能一致');
        return;
      }
      inputOnChange(currentFarm, 'loadingFarmInfo');
    } else {
      setCurrentLoadingFarm({});
      inputOnChange({ loadingFarm: '' }, 'loadingFarmInfo');
    }
  };
  // 选择卸货场
  const changeUnLoadingFarm = (v, key) => {
    if (v) {
      const currentFarm: any = allLoadingFarm.find((item) => {
        return item.departmentCode === v;
      });
      setCurrentUnLoadingFarm(currentFarm || {});
      if (v === currentLoadingFarm.departmentCode) {
        message.error('卸货场与装货场不能一致');
        return;
      }
      inputOnChange(currentFarm, 'unloadingFarmInfo');
    } else {
      setCurrentUnLoadingFarm({});
      inputOnChange({ unloadingFarm: '' }, 'unloadingFarmInfo');
    }
  };

  // 获取所有养殖单元
  const getAllFarm = () => {
    getAllFeedUnit({
      feedUnitName: '', // 可选
    }).then((res: any) => {
      if (res.code == 200) {
        setAllLoadingFarm(res.data);
      }
    });
  };
  useEffect(() => {
    getAllFarm();
  }, []);
  return (
    <Fragment>
      <Divider>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {from == 'orderList' ? (
            <div>订单编号：{orderInfo.orderNo}</div>
          ) : (
            <div>
              订单编号：
              <span
                style={{
                  color: 'rgb(44, 101, 247)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
                onClick={toOrderDetail}
              >
                {orderInfo.orderNo}
              </span>
            </div>
          )}
          <div style={{ display: from == 'orderList' ? 'block' : 'none' }}>
            <span style={{ marginLeft: 8 }}>业务类型：</span>
            <span>
              <Select
                disabled={true}
                value={orderInfo.orderType}
                style={{ width: 140 }}
                className={`${styles.inputItem} ${
                  !editable || orderInfo.orderType ? '' : styles.error
                }`}
                allowClear
                onChange={(e) => {
                  inputOnChange(e, 'orderType');
                }}
              >
                <Option value="1">饲料运输订单</Option>
                <Option value="2">生猪运输订单</Option>
                <Option value="3">肥猪送宰订单</Option>
              </Select>
              <div
                style={{
                  fontSize: 10,
                  color: '#ff4d4f',
                  textAlign: 'center',
                  display: !editable || orderInfo.orderType ? 'none' : 'block',
                }}
              >
                业务类型必填
              </div>
            </span>
          </div>
        </div>
      </Divider>
      <div className={styles.basicMsgWarp}>
        <Descriptions title="" bordered column={4}>
          {/* <Descriptions.Item label="订单编号">
            <Input
              disabled
              maxLength={50}
              value={orderInfo.orderNo}
              placeholder="请输入"
              className={styles.inputItem}
            />
          </Descriptions.Item> */}
          <Descriptions.Item label="装货场">
            <Select
              showSearch
              disabled={!editable}
              value={orderInfo.loadingFarmInfo?.departmentCode || orderInfo.loadingFarmId}
              style={{ width: 180 }}
              allowClear
              options={allLoadingFarm}
              fieldNames={{ label: 'departmentName', value: 'departmentCode' }}
              onChange={(e) => {
                changeLoadingFarm(e, 'loadingFarmInfo');
              }}
              filterOption={(input, option) =>
                (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
            <div
              style={{
                fontSize: 10,
                color: '#ff4d4f',
                textAlign: 'center',
                display: !editable || orderInfo.loadingTime ? 'none' : 'block',
              }}
            >
              装货厂必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="卸货场">
            <Select
              showSearch
              disabled={!editable}
              value={orderInfo.unloadingFarmInfo?.departmentCode || orderInfo.unloadingFarmId}
              style={{ width: 180 }}
              allowClear
              options={allLoadingFarm}
              onChange={(e) => changeUnLoadingFarm(e, 'unloadingFarmInfo')}
              fieldNames={{ label: 'departmentName', value: 'departmentCode' }}
              filterOption={(input, option) =>
                (option?.departmentName ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
            <div
              style={{
                fontSize: 10,
                color: '#ff4d4f',
                textAlign: 'center',
                display: !editable || orderInfo.loadingTime ? 'none' : 'block',
              }}
            >
              卸货厂必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="装货时间">
            <DatePicker
              showTime
              disabled={!editable}
              value={getMomentDate(orderInfo.loadingTime)}
              onChange={(e) => {
                inputOnChange(getFormatDate(e), 'loadingTime');
              }}
              className={`${styles.inputItem} ${
                !editable || orderInfo.loadingTime ? '' : styles.error
              }`}
            />
            <div
              style={{
                fontSize: 10,
                color: '#ff4d4f',
                textAlign: 'center',
                display: !editable || orderInfo.loadingTime ? 'none' : 'block',
              }}
            >
              装货时间必填
            </div>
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
              className={`${styles.inputItem} ${
                !editable || (orderInfo.loadingPlace && orderInfo.loadingPlace.trim())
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
                  !editable || (orderInfo.loadingPlace && orderInfo.loadingPlace.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              装货地点必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="装货点联系人">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.loadingPointContact}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'loadingPointContact');
              }}
              className={`${styles.inputItem} ${
                !editable || (orderInfo.loadingPointContact && orderInfo.loadingPointContact.trim())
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
                  !editable ||
                  (orderInfo.loadingPointContact && orderInfo.loadingPointContact.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              装货点联系人必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="装货点联系方式">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.loadingPointTelephone}
              placeholder="请输入"
              onChange={(e) => {
                if (!e.target.value || phoneReg.test(e.target.value)) {
                  setloadingPhoneTip('联系方式必填');
                } else {
                  setloadingPhoneTip('只支持手机号码格式输入');
                }
                inputOnChange(e.target.value, 'loadingPointTelephone');
              }}
              className={`${styles.inputItem} ${
                !editable ||
                (orderInfo.loadingPointTelephone && phoneReg.test(orderInfo.loadingPointTelephone))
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
                  !editable ||
                  (orderInfo.loadingPointTelephone &&
                    phoneReg.test(orderInfo.loadingPointTelephone))
                    ? 'none'
                    : 'block',
              }}
            >
              {loadingPhoneTip}
            </div>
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
              className={`${styles.inputItem} ${
                !editable || (orderInfo.unloadingPlace && orderInfo.unloadingPlace.trim())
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
                  !editable || (orderInfo.unloadingPlace && orderInfo.unloadingPlace.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              卸货地点必填
            </div>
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
              className={`${styles.inputItem} ${
                !editable ||
                (orderInfo.unloadingPointContact && orderInfo.unloadingPointContact.trim())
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
                  !editable ||
                  (orderInfo.unloadingPointContact && orderInfo.unloadingPointContact.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              卸货点联系人必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="卸货点联系方式">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.unloadingPointTelephone}
              placeholder="请输入"
              onChange={(e) => {
                if (!e.target.value || phoneReg.test(e.target.value)) {
                  setPhoneTip('联系方式必填');
                } else {
                  setPhoneTip('只支持手机号码格式输入');
                }
                inputOnChange(e.target.value, 'unloadingPointTelephone');
              }}
              className={`${styles.inputItem} ${
                !editable ||
                (orderInfo.unloadingPointTelephone &&
                  phoneReg.test(orderInfo.unloadingPointTelephone))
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
                  !editable ||
                  (orderInfo.unloadingPointTelephone &&
                    phoneReg.test(orderInfo.unloadingPointTelephone))
                    ? 'none'
                    : 'block',
              }}
            >
              {phoneTip}
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="订单运费归属">
            <Input
              disabled={!editable}
              maxLength={50}
              value={orderInfo.freightAttribution}
              placeholder="请输入"
              onChange={(e) => {
                inputOnChange(e.target.value, 'freightAttribution');
              }}
              className={`${styles.inputItem} ${
                !editable || (orderInfo.freightAttribution && orderInfo.freightAttribution.trim())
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
                  !editable || (orderInfo.freightAttribution && orderInfo.freightAttribution.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              运费归属必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Input
              disabled
              maxLength={50}
              value={
                (orderInfo.dispatcherName || '') +
                (orderInfo.dispatcherName && orderInfo.dispatcher ? '/' : '') +
                (orderInfo.dispatcher || '')
              }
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
              className={`${styles.inputItem} ${
                !editable || orderInfo.urgentStatus ? '' : styles.error
              }`}
              onChange={(e) => {
                inputOnChange(e, 'urgentStatus');
              }}
              allowClear
            >
              <Option value="2">是</Option>
              <Option value="1">否</Option>
            </Select>
            <div
              style={{
                fontSize: 10,
                color: '#ff4d4f',
                textAlign: 'center',
                display:
                  !editable || (orderInfo.urgentStatus && orderInfo.urgentStatus.trim())
                    ? 'none'
                    : 'block',
              }}
            >
              是否加急必填
            </div>
          </Descriptions.Item>
          <Descriptions.Item label="备注说明 " span={3}>
            <Input
              disabled={!editable}
              maxLength={1000}
              value={orderInfo.remark}
              placeholder={editable ? '请输入' : ''}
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
