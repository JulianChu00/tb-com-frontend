import { Modal, Row, Col, Image } from 'antd';
import React, { useState } from 'react';
import ImagePreview from '@/components/ImagePreview';

export default function SignModal(props: any) {
  const { signVisible, setSignVisible } = props;
  const [imgIds, setImgIds] = useState([]);
  const [imgVisible, setImgVisible] = useState(false);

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
        <div>签收时间：2023-12-23 23:23:00</div>
        <div>签收地点：清华力合</div>
        <Row>
          <Col span={3}>签收单：</Col>
          <Col span={20}>
            <Image
              preview={{ visible: false }}
              width={100}
              height={100}
              // src={`${envHost}logistics/fileUploadBase/download?id=${attachmentArr?.[0]}`}
              src="https://zos.alipayobjects.com/rmsportal/jkjgkEfvpUPVyRjUImniVslZfWPnJuuZ.png"
              // onClick={() => {
              //   setImgIds(attachmentArr);
              //   setTimeout(() => {
              //     setVisible(true);
              //   }, 100);
              // }}
            />
          </Col>
        </Row>
      </div>
    </Modal>
  );
}
