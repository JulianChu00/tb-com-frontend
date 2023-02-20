/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-02-20 10:18:49
 * @LastEditTime: 2023-02-20 17:30:33
 */
import React, { useState, useEffect } from 'react';
import { Modal, Select, Form } from 'antd';
import { getDriverList } from '@/services/Basic';
import axios from 'axios';
let timeout: ReturnType<typeof setTimeout> | null;
let currentValue: string;

const fetch = (value: string, callback: Function) => {
  if (timeout) {
    clearTimeout(timeout);
    timeout = null;
  }
  currentValue = value;

  const fake = () => {
    const params = {
      pageNum: 1,
      pageSize: 20,
      name: value,
    };
    getDriverList(params).then((res: any) => {
      if (res.success) {
        callback(res.data);
      }
    });
  };
  timeout = setTimeout(fake, 300);
};

export default function OtherDriverModal(props: any) {
  const { otherDriverVisible, setOtherDriverModal, updateDriver } = props;
  const handleOk = () => {
    updateDriver(selectItem);
    handleCancel();
  };
  const handleCancel = () => {
    setOtherDriverModal(false);
  };
  const [selectItem, setSelectItem] = useState({}); //选择的司机
  const [driverList, setDriverList] = useState([]); //司机列表
  const [value, setValue] = useState<string>();

  const handleSearch = (newValue: string) => {
    if (newValue) {
      fetch(newValue, setDriverList);
    } else {
      setDriverList([]);
    }
  };

  const handleChange = (newValue: string) => {
    setValue(newValue);
    const currentDriver = driverList.find((it: any) => it.driverId === newValue) || {};
    setSelectItem(currentDriver);
  
  };

  return (
    <Modal title="选择司机" visible={otherDriverVisible} onOk={handleOk} onCancel={handleCancel}>
      <Form labelCol={{ span: 8 }} wrapperCol={{ span: 16 }} autoComplete="off">
        <Form.Item
          label="司机姓名"
          name="driverName"
          rules={[{ required: true, message: '请选择司机' }]}
        >
          <Select
            showSearch
            value={value}
            defaultActiveFirstOption={false}
            showArrow={false}
            filterOption={false}
            onSearch={handleSearch}
            onChange={handleChange}
            notFoundContent={null}
            options={(driverList || []).map((d: any) => ({
              ...d,
              value: d.driverId,
              label: d.name,
            }))}
            placeholder="模糊查询司机姓名和手机号"
          />
        </Form.Item>

        <Form.Item label="司机手机号">{selectItem?.phone}</Form.Item>
        <Form.Item label="所属公司">{selectItem?.company}</Form.Item>
      </Form>
    </Modal>
  );
}
