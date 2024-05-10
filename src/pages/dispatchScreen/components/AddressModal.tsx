/*
 * @fileTile:
 * @Description:大区-猪场选择弹窗
 * @Autor: zsf
 * @Date: 2024-04-23 14:59:26
 * @LastEditTime: 2024-05-08 14:39:44
 */
import React from 'react';
import styles from './addressModal.less';
import classNames from 'classnames';
import { IMAGE_PATH } from '@/utils/common';

import {
  CheckCircleFilled,
  InfoCircleOutlined,
  RightOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Input, Row, Col, Button } from 'antd';
import _ from 'lodash';
const tabList = [
  {
    label: '大区',
    value: '1',
  },
  {
    label: '猪场',
    value: '2',
  },
  {
    label: '饲料场',
    value: '3',
  },
];
const regionList = [
  '安徽大区',
  '江苏大区',
  '浙江大区',
  '山东大区',
  '河北大区',
  '山西大区',
  '内蒙古大区',
  '吉林大区',
  '黑龙江大区',
];
const zoneList = [
  '蚌埠天邦饲料科技有限公司',
  '淮南天邦饲料科技有限公司',
  '马鞍山天邦饲料科技有限公司',
  '淮北天邦饲料科技有限公司',
  '铜陵天邦饲料科技有限公司',
  '安庆天邦饲料科技有限公司',
  '黄山天邦饲料科技有限公司',
  '滁州天邦饲料科技有限公司',
];
export default function AddressModal(props: any) {
  const { addressModalVisible, setAddressModalVisible } = props;
  const [activeTab, setActiveTab] = React.useState('1');
  const [selectRegion, setSelectRegion] = React.useState('安徽大区');
  const [selectZone, setSelectZone] = React.useState('淮南天邦饲料科技有限公司');
  const zoneListArr = _.chunk(zoneList, 2);
  // 选择大区
  const handleSelectRegion = (item: any) => {
    setSelectRegion(item);
  };
  const handleSelectZone = (item: any) => {
    setSelectZone(item);
  };
  return (
    <div className={styles.addressModalMask}>
      <div className={styles.addressModalContent}>
        <div className={styles.tabHeader}>
          {tabList.map((item) => {
            return (
              <div
                onClick={() => {
                  setActiveTab(item.value);
                }}
                className={classNames({
                  [styles.tabItem]: true,
                  [styles.activeTab]: activeTab === item.value,
                })}
              >
                {item.label}
              </div>
            );
          })}
        </div>
        <div className={styles.searchWarp}>
          <Input
            placeholder="请输入你想查询的场地名字"
            prefix={<SearchOutlined style={{ fontSize: 20 }} />}
            suffix={<img src={`${IMAGE_PATH}/screen/yuyin.png`} style={{ width: 30 }} />}
          />
        </div>
        {activeTab === '1' ? (
          <Row className={styles.dataContent}>
            <Col span={7} className={styles.dataContentLeft}>
              {regionList.map((item) => {
                return (
                  <div
                    key={item}
                    className={classNames({
                      [styles.leftRowItem]: true,
                      [styles.selectedRegion]: selectRegion === item,
                    })}
                    onClick={() => {
                      handleSelectRegion(item);
                    }}
                  >
                    <div>{item}</div>
                    <RightOutlined />
                  </div>
                );
              })}
            </Col>
            <Col span={17} className={styles.dataContentRight}>
              {zoneList.map((item) => {
                return (
                  <div
                    onClick={() => {
                      handleSelectZone(item);
                    }}
                    className={styles.rightZoneRow}
                    key={item}
                  >
                    {selectZone === item ? (
                      <CheckCircleFilled style={{ fontSize: 18, color: '#0fc2ff' }} />
                    ) : (
                      <div className={styles.circle}></div>
                    )}
                    <div className={styles.zoneName} style={{color:selectZone===item?'#0FC2FF':'#fff'}}>{item}</div>
                  </div>
                );
              })}
            </Col>
          </Row>
        ) : (
          <div className={styles.zoneDataCont}>
            {zoneListArr.map((item) => {
              return (
                <Row className={styles.rightZoneRow}>
                  {item.map((it) => {
                    return (
                      <Col
                        span={12}
                        key={it}
                        className={styles.zoneCol}
                        onClick={() => {
                          handleSelectZone(it);
                        }}
                      >
                        {selectZone === it ? (
                          <CheckCircleFilled style={{ fontSize: 18, color: '#0fc2ff' }} />
                        ) : (
                          <div className={styles.circle}></div>
                        )}
                        <div className={styles.zoneName} title={it}>
                          {it}
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              );
            })}
          </div>
        )}

        <div className={styles.footerWarp}>
          <Button
            className={styles.cancleBtn}
            onClick={() => {
              setAddressModalVisible(false);
            }}
          >
            取消
          </Button>
          <Button className={styles.confirmBtn}>确定</Button>
        </div>
      </div>
    </div>
  );
}
