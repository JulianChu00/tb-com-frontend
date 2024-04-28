/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-18 14:46:00
 * @LastEditTime: 2024-04-24 15:21:04
 */
import { Modal, Row, Col, Image } from 'antd';
import React, { useState } from 'react';
import ImagePreview from '@/components/ImagePreview';

export default function SignModal(props: any) {
  const { signVisible, setSignVisible, signData } = props;
  const [imgIds, setImgIds] = useState([]);
  const [imgVisible, setImgVisible] = useState(false);
  const envHost = sessionStorage.getItem('host');
  const submitAttachmentIds = signData.submitAttachmentIds
    ? signData.submitAttachmentIds.split(';')
    : [];

  return (
    <Modal
      title="签收信息"
      destroyOnClose={true}
      centered={true}
      visible={signVisible}
      footer={null}
      onCancel={() => {
        setSignVisible(false);
      }}
    >
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />
      <div>
        <div>签收时间：{signData.signingTime}</div>
        <div>签收地点：{signData.signingAddress}</div>
        <Row>
          <Col span={3}>签收单：</Col>
          <Col span={20}>
            {signData.submitAttachmentIds ? (
              <Image
                preview={{ visible: false }}
                width={100}
                height={100}
                src={`${envHost}logistics/fileUploadBase/download?id=${submitAttachmentIds[0]}`}
                onClick={() => {
                  setImgIds(submitAttachmentIds);
                  setTimeout(() => {
                    setImgVisible(true);
                  }, 100);
                }}
              />
            ) : (
              ''
            )}
          </Col>
        </Row>
      </div>
    </Modal>
  );
}
