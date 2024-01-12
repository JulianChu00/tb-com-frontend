import React from 'react';
import { Modal, Select, Space } from 'antd';
const { Option } = Select;
export default function AbnormaModal(props: any) {
  const { abnormalVisible, setAbnormalVisible, orderTypeList } = props;

  const handleCancel = () => {
    setAbnormalVisible(false);
  };
  const handleOk = () => {
    handleCancel();
  };
  const handleChange = () => {};
  return (
    <Modal title="异常单据处理" visible={abnormalVisible} onCancel={handleCancel} onOk={handleOk}>
      <p style={{ color: 'red' }}>对当前查询结果或者选择的数据进行异常数据更新操作！</p>
      <p style={{ color: 'red' }}>已选【1】，单据类型此处修订只影响结算单，知悉！！</p>
      <Space>
        <Select
          style={{ width: 200 }}
          onChange={handleChange}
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
        />
        <Select style={{ width: 200 }} onChange={handleChange}>
          {orderTypeList.map((it: any) => {
            return (
              <Option key={it.dictValue} value={it.dictValue}>
                {it.dictLabel}
              </Option>
            );
          })}
        </Select>
      </Space>
    </Modal>
  );
}
