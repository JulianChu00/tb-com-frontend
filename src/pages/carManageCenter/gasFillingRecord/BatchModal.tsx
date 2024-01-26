/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-01-24 09:33:22
 * @LastEditTime: 2024-01-25 16:10:35
 */
import React, { useState } from 'react';
import { Modal, Input, Button, message } from 'antd';
import { auditFuelRecord } from '@/services/CarCenter';
import { ExclamationCircleOutlined } from '@ant-design/icons';
const { confirm } = Modal;
export default function BatchModal(props: any) {
  const { batchHandleVisible, setBatchHandleVisible, refreshData, selectRowKey } = props;
  const [reason, setReason] = useState('');
  const handleCancel = () => {
    setBatchHandleVisible(false);
  };

  const handleSubmit = (type: number) => {
    if (type === 3 && !reason) {
      message.error('请填写驳回理由');
      return;
    }
    const titleMap = {
      2: '通过',
      3: '驳回',
    };
    confirm({
      title: '提示',
      icon: <ExclamationCircleOutlined />,
      content: `确定${titleMap[type]}吗?`,
      onOk() {
        auditFuelRecord({
          idList: selectRowKey,
          remark: reason,
          auditStatus: type,
        }).then((res: any) => {
          if (res.code !== 200) {
            message.error(res.msg || '处理失败');
            return;
          }
          handleCancel();
          refreshData();
        });
      },
      onCancel() {
        console.log('Cancel');
      },
    });
  };
  return (
    <Modal
      visible={batchHandleVisible}
      onCancel={handleCancel}
      footer={[
        <Button
          onClick={() => {
            handleSubmit(2);
          }}
        >
          通过
        </Button>,
        <Button
          danger
          onClick={() => {
            handleSubmit(3);
          }}
        >
          驳回
        </Button>,
      ]}
    >
      <p>请确认是否对勾选的数据进行批量处理，驳回需要输入理由</p>
      <p style={{ color: 'red' }}>*修改申请处理通过后，列表会自动更新最新的数据</p>
      <Input.TextArea
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
        }}
        placeholder="请输入驳回理由"
        maxLength={100}
        showCount
        rows={3}
      />
    </Modal>
  );
}
