/*
 * @fileTile:
 * @Description:异常报警弹窗
 * @Autor: zsf
 * @Date: 2024-04-24 15:39:11
 * @LastEditTime: 2024-04-28 10:17:45
 */
import { CloseCircleFilled, LeftOutlined, RightOutlined, WarningFilled } from '@ant-design/icons';
import React, { useRef, useState } from 'react';
import styles from './abnormalWarnModal.less';
import { Row, Col, Space, Carousel } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { showCarCode } from '../common';
import _ from 'lodash';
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
  // 造9条数组数据
  const data = [];
  for (let i = 0; i < 9; i++) {
    data.push({
      title: i % 3 === 0 ? '设备离线' : i % 3 === 1 ? '温度异常' : '异常停车',
      carNumber: `苏A${i}7ND0`,
      startPoint: '蚌埠',
      endList: ['凤阳服务部/耿绍永一场', '蚌埠/耿绍永二场'],
      sj: '王晓明',
      yjzt: '已结束',
      yjkssj: '2023/03/12 12:34:23',
      yjjssj: '2023/03/22 12:34:23',
      yjkswz: '安徽省蚌埠市怀远县G329',
      yjjswz: '安徽省蚌埠市怀远县G329',
      cxsc: '1小时3分钟3秒',
      dhlc: 234,
      xslc: 123,
      hw: '饲料',
      zl: '23',
      yjddsj: '2023/03/14 12:34:23',
    });
  }
  const dataList = _.chunk(data, 3);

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
              {dataList.map((item, index) => {
                return (
                  <div key={index}>
                    {item.map((it, i) => {
                      return <AbnormalCard data={it} key={i} index={i} />;
                    })}
                  </div>
                );
              })}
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
  const { data, index } = props;
  const colorMap = {
    设备离线: '#FF1818',
    温度异常: '#FF8C00',
    异常停车: '#008CFF',
  };
  return (
    <div className={styles.abnormalCard} style={{ marginRight: index === 2 ? '0' : '30px' }}>
      <div className={styles.cardTag} style={{ background: colorMap[data.title] }}>
        {data.title}告警
      </div>
      <div className={styles.cardHeader}>
        <img src={`${IMAGE_PATH}/screen/chel.png`} />
        {showCarCode(data.carNumber)}
      </div>
      <div className={styles.routeWarp}>
        <div>{data.startPoint}</div>
        <div className={styles.driverWarp}>
          <div className={styles.driverItem}></div>
        </div>
        <div>
          {data.endList.map((it) => {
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
          <span className={styles.rowValue}>{data.sj}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警状态：</span>
          <span className={styles.rowValue}>{data.yjzt}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始时间：</span>
          <span className={styles.rowValue}>{data.yjkssj}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束时间：</span>
          <span className={styles.rowValue}>{data.yjjssj}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警开始位置：</span>
          <span className={styles.rowValue}>{data.yjkswz}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警结束位置：</span>
          <span className={styles.rowValue}>{data.yjjswz}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>持续时长：</span>
          <span className={styles.rowValue}>{data.cxsc}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预警内容：</span>
          <span className={styles.rowValue} style={{ flex: 1 }}>
            设备【{showCarCode(data.carNumber)}】{data.title}报警；开始{data.yjkssj},已掉线
            {data.cxsc}
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>导航里程(km)：</span>
          <span className={styles.rowValue}>{data.dhlc}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>行驶里程(km)：</span>
          <span className={styles.rowValue}>{data.xslc}</span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>货物/重量：</span>
          <span className={styles.rowValue}>
            {data.hw}/{data.zl}吨
          </span>
        </div>
        <div className={styles.dataItemRow}>
          <i className={styles.rowPoint}></i>
          <span className={styles.rowLabel}>预计到达时间：</span>
          <span className={styles.rowValue}>{data.yjddsj}</span>
        </div>
      </div>
    </div>
  );
}
