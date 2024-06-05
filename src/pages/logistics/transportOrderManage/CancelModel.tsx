/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-01-12 09:13:22
 * @LastEditTime: 2024-04-19 16:15:41
 */
import React, { useEffect, useState } from 'react';
import { Input, message, Modal } from 'antd';
import { MAX_LENGTH } from '@/utils/common';
import { WarningOutlined } from '@ant-design/icons';
import { getTransportStatus } from '@/services/Logistics';
const { TextArea } = Input;
export default function CancelModel(props: any) {
  const [cancelReason, setCancelReason] = useState('');
  const [isExists, setIsExists] = useState('0'); // 0 不存在运输单已完成并且信息已上传
  const {
    cancelModalVisible,
    orderDetail,
    transportOrderNo,
    differentUser,
    setCancelModalVisible,
    cancelOk,
    formPage
  } = props;
  const cancelCancel = () => {
    setCancelModalVisible(false);
  };
  // 获取运输单状态
  const getTransStatus = () => {
    getTransportStatus({ orderNo: orderDetail?.transportOrderInfo?.orderNo }).then((res: any) => {
      if (res.code != 200) {
        message.error(res.msg);
        return;
      }
      setIsExists(res.data.isExists);
    });
  };
  useEffect(() => {
    if(!formPage){
      getTransStatus();

    }
  }, []);

  return (
    <Modal
      title="确认取消运输单"
      visible={cancelModalVisible}
      onOk={() => cancelOk(cancelReason)}
      onCancel={cancelCancel}
    >
      <p>
        取消运输单后司机将无法继续上传数据和其他操作，运输单也不可编辑且不生成结算单。请确保操作订单【
        <span style={{ color: '#00a1ff' }}>{transportOrderNo}</span>】。
      </p>
      {differentUser ? (
        <p>
          当前订单创建人为【
          <span style={{ color: 'red' }}>
            {orderDetail?.transportOrderInfo?.dispatcherName}-
            {orderDetail?.transportOrderInfo?.dispatcher}
          </span>
          】。
        </p>
      ) : (
        ''
      )}
      {isExists == '1' ? (
        <p style={{ color: 'rgba(183,0,59,1)' }}>
          <WarningOutlined />
          &nbsp;当前单据司机已上传运输数据，请确认是否取消！！！
        </p>
      ) : null}
      <p>请再次核对是否取消，确认请点击【确认】，若误操作请【取消】！</p>
      <TextArea
        placeholder="输入取消原因"
        value={cancelReason}
        autoSize
        maxLength={MAX_LENGTH}
        showCount
        onChange={(e) => setCancelReason(e.target.value)}
      />
    </Modal>
  );
}
