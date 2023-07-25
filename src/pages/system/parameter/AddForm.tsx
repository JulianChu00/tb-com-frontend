/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-07-17 16:14:57
 * @LastEditTime: 2023-07-17 16:22:27
 */
import React, { useState } from 'react';
import { Modal, Cascader } from 'antd';
const data = [
  {
    value: 'zhejiang',
    label: 'Zhejiang',
    children: [
      {
        value: 'hangzhou',
        label: 'Hangzhou',
        children: [
          {
            value: 'xihu',
            label: 'West Lake',
          },
        ],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: 'Jiangsu',
    children: [
      {
        value: 'nanjing',
        label: 'Nanjing',
        children: [
          {
            value: 'zhonghuamen',
            label: 'Zhong Hua Men',
          },
        ],
      },
    ],
  },
];
export default function AddForm(props: any) {
  const { addFormVisible, setAddFormVisible, refreshData } = props;
  const [options, setOptions] = useState(data);
  const handleOk = () => {
    handleCancel();
    refreshData();
  };
  const handleCancel = () => {
    setAddFormVisible(false);
  };
  const onChange = (value: string[]) => {
    console.log(value);
  };
  return (
    <Modal title="编辑关联信息" visible={addFormVisible} onOk={handleOk} onCancel={handleCancel}>
      <div>
        <span>关联大区和人员：</span>
        <Cascader
          style={{ width: 300 }}
          options={options}
          onChange={onChange}
          placeholder="请选择"
        />
      </div>
    </Modal>
  );
}
