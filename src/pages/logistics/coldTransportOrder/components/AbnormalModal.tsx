/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-09 11:36:16
 * @LastEditTime: 2024-04-09 14:26:38
 */
import React, { useState } from 'react';
import { Row, div, Modal, Image, Col } from 'antd';
import ImagePreview from '@/components/ImagePreview';
import styles from './abnormalStyle.less';
export default function AbnormalModal(props: any) {
  const { abnormalVisible, setAbnormalVisible } = props;
  const [imgIds, setImgIds] = useState([]);
  const [imgVisible, setImgVisible] = useState(false);
  return (
    <Modal
      title="异常提醒"
      destroyOnClose={true}
      centered={true}
      visible={abnormalVisible}
      footer={null}
      onCancel={() => {
        setAbnormalVisible(false);
      }}
      width="60%"
      className={styles.abnormalModal}
      style={{ top: '-100px' }}
    >
      <ImagePreview imgIds={imgIds} imgVisible={imgVisible} setImgVisible={setImgVisible} />

      <div className={styles.abnormalWarpRow}>
        <div className={styles.abnormalContent}>
          <div className={styles.abnormalContentTitle}>运输单异常提醒</div>
          <div className={styles.abnormalContentList}>
            <Row className={styles.abnormalContentItem}>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                签收单1
              </Col>
              <Col span={16}>
                货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：
              </Col>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                <Image
                  preview={{ visible: false }}
                  width={50}
                  height={50}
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
        </div>
        <div className={styles.abnormalContent}>
          <div className={styles.abnormalContentTitle}>签收单异常提醒</div>
          <div className={styles.abnormalContentList}>
            <Row className={styles.abnormalContentItem}>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                签收单1
              </Col>
              <Col span={16}>
                货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：
              </Col>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                <Image
                  preview={{ visible: false }}
                  width={50}
                  height={50}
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
        </div>
      </div>
      <div className={styles.abnormalWarpRow}>
        <div className={styles.abnormalContent}>
          <div className={styles.abnormalContentTitle}>时效跟踪异常提醒</div>
          <div className={styles.abnormalContentList}>
            <Row className={styles.abnormalContentItem}>
              <Col span={20}>
                货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：
              </Col>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                <Image
                  width={50}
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
        </div>
        <div className={styles.abnormalContent}>
          <div className={styles.abnormalContentTitle}>货物清单异常提醒</div>
          <div className={styles.abnormalContentList}>
            <Row className={styles.abnormalContentItem}>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                客户1
              </Col>
              <Col span={16}>
                货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：货物数量不一致：
              </Col>
              <Col span={4} className={styles.abnormalContentItemLeft}>
                <Image
                  preview={{ visible: false }}
                  width={50}
                  height={50}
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
        </div>
      </div>
    </Modal>
  );
}
