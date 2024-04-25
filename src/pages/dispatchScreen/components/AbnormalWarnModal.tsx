/*
 * @fileTile:
 * @Description:异常报警弹窗
 * @Autor: zsf
 * @Date: 2024-04-24 15:39:11
 * @LastEditTime: 2024-04-25 16:15:41
 */
import { CloseCircleFilled, LeftOutlined, RightOutlined, WarningFilled } from '@ant-design/icons';
import React, { useRef, useState } from 'react';
import styles from './abnormalWarnModal.less';
import { Row, Col, Space, Carousel } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
export default function AbnormalWarnModal(props: any) {
  const { setAbnormalModalVisible } = props;
  const carouselRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const warnList = [
    {
      label: '严重告警',
      value: '1',
      color: '#FF2C2C',
    },
    {
      label: '重要告警',
      value: '1',
      color: '#FF8C00',
    },
    {
      label: '一般告警',
      value: '10',
      color: '#00B7FF',
    },
  ];
  const typeList = [
    {
      label: '设备离线',
      value: '1',
    },
    {
      label: '温度异常',
      value: '1',
    },
    {
      label: '异常停车',
      value: '10',
    },
    {
      label: '路线偏移',
      value: '10',
    },
    {
      label: '时效异常',
      value: '10',
    },
  ];
  const nowIndex = (e) => {
    setCurrentIndex(e);
  };
  const nextCard = () => {
    carouselRef.current.next();
  };
  const prevCard = () => {
    carouselRef.current.prev();
  };
  return (
    <div className={styles.abnormalWarnModalMask}>
      <div className={styles.abnormalModalContent}>
        <div className={styles.abnormalModalHeader}>
          <span className={styles.abnormalTitle}>异常报警（12）</span>
          <CloseCircleFilled
            className={styles.abnormalClose}
            onClick={() => {
              setAbnormalModalVisible(false);
            }}
          />
        </div>
        <Row className={styles.searchWarp}>
          <Col span={10}>
            <Space>
              {warnList.map((item) => {
                return (
                  <div className={styles.abnormalSearchTag} style={{ color: item.color }}>
                    <WarningFilled />
                    {item.label}({item.value})
                  </div>
                );
              })}
            </Space>
          </Col>
          <Col span={14} className={styles.rightWarp}>
            <Space>
              {typeList.map((item) => {
                return (
                  <div className={styles.typeSearchTag}>
                    {item.label}({item.value})
                  </div>
                );
              })}
            </Space>
          </Col>
        </Row>
        <div className={styles.abnormalContainer}>
          <div className={styles.leftIconWarp} onClick={prevCard}>
            <img src={`${IMAGE_PATH}/screen/fanye01.png`} />
          </div>
          <div className={styles.abnormalContent}>
            <Carousel
              ref={carouselRef}
              afterChange={(e) => {
                nowIndex(e);
              }}
              dots={false}
            >
              <div>
                <AbnormalCard index={1} />
                <AbnormalCard index={2} />
                <AbnormalCard index={3} />
              </div>
              <div>
                <AbnormalCard index={4} />
                <AbnormalCard index={5} />
                <AbnormalCard index={6} />
              </div>
              <div>
                <AbnormalCard index={7} />
                <AbnormalCard index={8} />
                <AbnormalCard index={9} />
              </div>
            </Carousel>
          </div>
          <div className={styles.rightIconWarp} onClick={nextCard}>
            <img src={`${IMAGE_PATH}/screen/fanye02.png`} />
          </div>
        </div>
      </div>
    </div>
  );
}
function AbnormalCard(props: any) {
  const { index } = props;
  const data = ['蚌埠一场', '蚌埠二场'];
  return (
    <div className={styles.abnormalCard} style={{ marginRight: index % 3 === 0 ? '0' : '30px' }}>
      <div className={styles.cardTag}>设备离线告警</div>
      <div className={styles.cardHeader}>
        <img src={`${IMAGE_PATH}/screen/chel.png`} />
        苏A76NH0
      </div>
      <div className={styles.routeWarp}>
        <div>蚌埠</div>
        <div className={styles.driverWarp}>
          <div className={styles.driverItem}></div>
        </div>
        <div>
          {data.map((it) => {
            return (
              <div className={styles.pointImgWarp}>
                <img className={styles.pointImg} src={`${IMAGE_PATH}/screen/point.png`} />
                <span>{it}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.listWarp}>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>司机：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警状态：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始时间：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束时间：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始位置：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束位置：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>持续时长：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警内容：</span>
          <span className={styles.rowValue} style={{flex:1}}>
            张三张三张三张三张三张三张三张三张三张三张三张三张三张三张三张三张三张三
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>导航里程(km)：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>行驶里程(km)：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>货物/重量：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预计到达时间：</span>
          <span className={styles.rowValue}>张三</span>
        </div>
      </div>
    </div>
  );
}
