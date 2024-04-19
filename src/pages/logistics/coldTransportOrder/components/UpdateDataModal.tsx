import { Modal, DatePicker, message } from 'antd';
import React, { useState } from 'react';
const { RangePicker } = DatePicker;
export default function UpdateDataModal(props: any) {
  const { updateVisible, setUpdateVisible } = props;
  const [date, setDate] = useState([]);
  const handleOk = () => {
    if (date && date.length) {
      setUpdateVisible(false);
    } else {
      message.warn('请选择时间');
    }
  };
  const handleChange = (dates: any, dateString: any) => {
    setDate(dateString);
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
        <RangePicker onChange={handleChange} />
      </div>
    </Modal>
  );
}
