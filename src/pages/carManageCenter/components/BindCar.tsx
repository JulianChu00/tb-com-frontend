/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-12-19 08:53:26
 * @LastEditTime: 2023-12-21 15:28:54
 */
import React, { useEffect, useState } from 'react';
import { Modal, Table, Select, Form, Space, Button } from 'antd';
import MergeCarTable from '@/pages/logistics/orderListManage/components/MergeCarTable';
interface BindCarProps {
  visible: boolean;
  setVisible: (val: boolean) => void;
  fillLoading: boolean;
  onFillFinish: (val: any) => void;
  onCarChange?: (val: any) => void;
}
const BindCar: React.FC<BindCarProps> = (props) => {
  const { visible, setVisible, fillLoading, onFillFinish, onCarChange } = props;

  return (
    <Modal
      title={
        <div>
          绑定车辆【
          <span style={{ color: 'rgb(226, 23, 23)' }}>为当前加油卡或ETC卡指定对应的车辆</span>】
        </div>
      }
      width={900}
      onCancel={() => setVisible(false)}
      visible={visible}
      destroyOnClose={true}
      footer={null}
    >
      <Form name="basic" onFinish={onFillFinish} autoComplete="off">
        <Form.Item label="" name="orderVehicle">
          {/* 车辆编辑 */}
          <MergeCarTable onChange={onCarChange} />
        </Form.Item>
        <div style={{ color: 'rgb(226, 23, 23)', marginBottom: 24 }}>
          *注意：此处仅支持选择自有车辆，非固定车辆点击确认会提示！
        </div>
        <Form.Item style={{ textAlign: 'center' }}>
          <Space>
            <Button onClick={() => setVisible(false)}>取消</Button>
            <Button type="primary" htmlType="submit" loading={fillLoading}>
              确认
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};
export default BindCar;
