/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-12 08:54:42
 * @LastEditTime: 2024-03-01 14:36:23
 */
import React, { useState } from 'react';
import { Modal, Select, Space, message } from 'antd';
import {
  carrierPigAbnormalEdit,
  carrierFeedAbnormalEdit,
  customerFeedAbnormalEdit,
  customerPigAbnormalEdit,
} from '@/services/Expense';
const { Option } = Select;
export default function AbnormaModal(props: any) {
  const {
    abnormalVisible,
    setAbnormalVisible,
    orderTypeList,
    selectedRows,
    getSubmitParams,
    fromType,
    refreshData,
  } = props;
  const [submitParams, setSubmitParams] = useState({
    abnormalType: '',
    abnormalBizTypeCode: '',
  });
  const [abnormalBtnLoading, setAbnormalBtnLoading] = useState(false); //处理异常数据按钮

  const handleCancel = () => {
    setAbnormalVisible(false);
  };
  const handleOk = () => {
    const { abnormalType, abnormalBizTypeCode } = submitParams;
    if (!abnormalType) {
      message.warn('请选择需要处理的操作');
      return;
    }
    if (abnormalType == '2' && !abnormalBizTypeCode) {
      message.warn('请选择单据类型');
      return;
    }
    let params = {
      abnormalType: abnormalType,
      abnormalBizTypeCode: abnormalType == '1' ? '' : abnormalBizTypeCode,
      abnormalBizType:
        abnormalType == '1'
          ? ''
          : orderTypeList.find((it: any) => it.dictValue === abnormalBizTypeCode)?.dictLabel,
      ...getSubmitParams(),
    };
    const urlMap = {
      pigCarrier: carrierPigAbnormalEdit, //承运商-生猪
      feedCarrier: carrierFeedAbnormalEdit, //承运商-饲料
      pigCustomer: customerPigAbnormalEdit, //客户-生猪
      feedCustomer: customerFeedAbnormalEdit, //客户-饲料
      regionPigCarrier: carrierPigAbnormalEdit, //大区-承运商-生猪
      regionFeedCarrier: carrierFeedAbnormalEdit, //大区-承运商-饲料
      regionPigCustomer: customerPigAbnormalEdit, //大区-客户-生猪
      regionFeedCustomer: customerFeedAbnormalEdit, //大区-客户-饲料
    };
    setAbnormalBtnLoading(true);
    urlMap[fromType](params).then((res: any) => {
      if (res.code !== 200) {
        message.error(res.msg || '处理异常数据失败');
        setAbnormalBtnLoading(false);
        return;
      }
      message.success('处理异常数据成功');
      setAbnormalBtnLoading(false);
      handleCancel();
      refreshData();
    });
  };
  const handleChange = (val: string, name: string) => {
    setSubmitParams({
      ...submitParams,
      [name]: val,
    });
  };
  return (
    <Modal
      title="异常单据处理"
      visible={abnormalVisible}
      onCancel={handleCancel}
      onOk={handleOk}
      okButtonProps={{
        loading: abnormalBtnLoading,
        disabled: abnormalBtnLoading,
      }}
    >
      <p style={{ color: 'red' }}>对当前查询结果或者选择的数据进行异常数据更新操作！</p>
      <p style={{ color: 'red' }}>
        {Array.isArray(selectedRows) && selectedRows.length ? (
          <span>已选【{selectedRows.length}】,</span>
        ) : (
          ''
        )}
        <span>单据类型此处修订只影响结算单，知悉！！</span>
      </p>
      <Space>
        <Select
          style={{ width: 200 }}
          onChange={(e) => {
            handleChange(e, 'abnormalType');
          }}
          // value={submitParams.abnormalType}
          options={[
            {
              value: '1',
              label: '更新车辆信息到最新',
            },
            {
              value: '2',
              label: '更新单据类型',
            },
          ]}
          placeholder="请选择需要处理的操作"
        />
        {submitParams.abnormalType == '2' ? (
          <Select
            style={{ width: 200 }}
            onChange={(e) => {
              handleChange(e, 'abnormalBizTypeCode');
            }}
            // value={submitParams.abnormalBizTypeCode}
            placeholder="请选择单据类型"
          >
            {orderTypeList.map((it: any) => {
              return (
                <Option key={it.dictValue} value={it.dictValue}>
                  {it.dictLabel}
                </Option>
              );
            })}
          </Select>
        ) : (
          ''
        )}
      </Space>
    </Modal>
  );
}
