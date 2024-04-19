/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 16:00:52
 * @LastEditTime: 2024-04-19 10:18:50
 */
import { Modal, DatePicker, message, Select } from 'antd';
import React, { useState } from 'react';
const { RangePicker } = DatePicker;
export default function UpdateDataModal(props: any) {
  const { updateVisible, setUpdateVisible, carCodeList } = props;
  const [params, setParams] = useState({
    date: [],
    carCodeList: [],
  });
  const handleOk = () => {
    if (date && date.length) {
      setUpdateVisible(false);
    } else {
      message.warn('请选择时间');
    }
  };
  const handleChange = (value: any, name: string) => {
    setParams({
      ...params,
      [name]: value,
    });
  };
  return (
    <Modal
      title="更新数据"
      destroyOnClose={true}
      centered={true}
      visible={updateVisible}
      onCancel={() => {
        setUpdateVisible(false);
      }}
      onOk={handleOk}
    >
      <div>
        <span>选择时间：</span>
        <RangePicker
          onChange={(dates, dateString) => {
            handleChange(dateString, 'date');
          }}
          style={{ width: 200 }}
        />
      </div>
      <div style={{marginTop:10}}>
        <span>选择车牌：</span>
        <Select
          style={{ width: 200 }}
          onChange={(e) => {
            handleChange(e, 'carCodeList');
          }}
          options={carCodeList}
          fieldNames={{
            label: 'plateNumber',
            value: 'plateNumber',
          }}
          mode="multiple"
        />
      </div>
    </Modal>
  );
}
