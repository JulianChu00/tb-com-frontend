/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-09 11:36:16
 * @LastEditTime: 2024-04-22 15:30:31
 */
import React, { useState } from 'react';
import { Row, div, Modal, Image, Col } from 'antd';
import ImagePreview from '@/components/ImagePreview';
import styles from './abnormalStyle.less';
import { IMAGE_PATH } from '@/utils/common';
export default function AbnormalModal(props: any) {
  const { abnormalVisible, setAbnormalVisible, abnormalFileList } = props;
  const { deliveryOrder, receiptList, customerList } = abnormalFileList;
  const [imgIds, setImgIds] = useState([]);
  const [imgVisible, setImgVisible] = useState(false);
  const envHost = sessionStorage.getItem('host');
  const attachmentArr = deliveryOrder.attachmentIds ? deliveryOrder.attachmentIds.split(';') : [];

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
        <div className={styles.abnormalLeft}>
          <div className={`${styles.abnormalContent} ${styles.transportContent}`}>
            <div className={styles.abnormalContentTitle}>运输单异常提醒</div>
            {deliveryOrder.abnormalReason ? (
              <Row className={`${styles.abnormalContentItem} ${styles['mg-l']}`}>
                <Col span={20}>
                  {deliveryOrder.abnormalReason}
                  {deliveryOrder.abnormalMsg ? '：' : ''}
                  {deliveryOrder.abnormalMsg}
                </Col>
                <Col span={4} className={styles.abnormalContentItemLeft} style={{display:attachmentArr.length?'block':'none'}}>
                  <Image
                    preview={{ visible: false }}
                    width={50}
                    height={50}
                    src={`${envHost}logistics/fileUploadBase/download?id=${attachmentArr?.[0]}`}
                    onClick={() => {
                      setImgIds(attachmentArr);
                      setTimeout(() => {
                        setImgVisible(true);
                      }, 100);
                    }}
                  />
                </Col>
              </Row>
            ) : (
              <Nodata />
            )}
          </div>
        </div>
        <div className={styles.abnormalRight}>
          <div className={ `${styles.abnormalContent} ${styles['mg-b']}`}>
            <div className={styles.abnormalContentTitle}>签收单异常提醒</div>
            <div className={styles.abnormalContentList}>
              {Array.isArray(receiptList) ? (
                receiptList.map((item: any, index) => {
                  const attachmentArr = item.attachmentIds ? item.attachmentIds.split(';') : [];
                  return (
                    <Row className={styles.abnormalContentItem}>
                      <Col span={4} className={styles.abnormalContentItemLeft}>
                        签收单{index + 1}
                      </Col>
                      <Col span={16}>
                        {item.abnormalReason}
                        {item.abnormalMsg ? '：' : ''}
                        {item.abnormalMsg}
                      </Col>
                      <Col span={4} className={styles.abnormalContentItemLeft}  style={{display:attachmentArr.length?'block':'none'}}>
                        <Image
                          preview={{ visible: false }}
                          width={50}
                          height={50}
                          src={`${envHost}logistics/fileUploadBase/download?id=${attachmentArr?.[0]}`}
                          onClick={() => {
                            setImgIds(attachmentArr);
                            setTimeout(() => {
                              setImgVisible(true);
                            }, 100);
                          }}
                        />
                      </Col>
                    </Row>
                  );
                })
              ) : (
                <Nodata />
              )}
            </div>
          </div>
          <div className={styles.abnormalContent}>
            <div className={styles.abnormalContentTitle}>货物清单异常提醒</div>
            <div className={styles.abnormalContentList}>
              {Array.isArray(customerList) ? (
                customerList.map((item: any, index: number) => {
                  const attachmentArr = item.attachmentIds ? item.attachmentIds.split(';') : [];
                  return (
                    <Row className={styles.abnormalContentItem}>
                      <Col span={4} className={styles.abnormalContentItemLeft}>
                        客户{index + 1}
                      </Col>
                      <Col span={16}>
                        {item.abnormalReason}
                        {item.abnormalMsg ? '：' : ''}
                        {item.abnormalMsg}
                      </Col>
                      <Col span={4} className={styles.abnormalContentItemLeft}  style={{display:attachmentArr.length?'block':'none'}}>
                        <Image
                          preview={{ visible: false }}
                          width={50}
                          height={50}
                          src={`${envHost}logistics/fileUploadBase/download?id=${attachmentArr?.[0]}`}
                          onClick={() => {
                            setImgIds(attachmentArr);
                            setTimeout(() => {
                              setImgVisible(true);
                            }, 100);
                          }}
                        />
                      </Col>
                    </Row>
                  );
                })
              ) : (
                <Nodata />
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
function Nodata() {
  return (
    <div className={styles.nodataWarp}>
      <div className={styles.nodataContent}>
        <img src={`${IMAGE_PATH}/nodata.png`} alt="" />
      </div>
    </div>
  );
}
