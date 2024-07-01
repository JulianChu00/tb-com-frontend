/*
 * @fileTile:
 * @Description:大区-猪场选择弹窗
 * @Autor: zsf
 * @Date: 2024-04-23 14:59:26
 * @LastEditTime: 2024-07-01 10:00:43
 */
import React, { useEffect, useState } from 'react';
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
  // {
  //   label: '大区',
  //   value: 1,
  // },
  {
    label: '猪场',
    value: 2,
  },
  {
    label: '饲料场',
    value: 3,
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
// 选择数据字段
const valueMap = {
  1: 'code',
  2: 'code',
  3: 'factoryCode',
};
// 展示文字字段
const titleMap = {
  1: 'depName',
  2: 'depName',
  3: 'factoryName',
};
export default function AddressModal(props: any) {
  const {
    setFeedFactoryPoint,
    setPigFactoryPoint,
    setAddressModalVisible,
    feedFactory,
    pigFactory,
    setCurrentAddress,
  } = props;

  const [activeTab, setActiveTab] = React.useState(2);
  const [selectRegion, setSelectRegion] = React.useState('安徽大区');
  const [selectData, setSelectData] = React.useState(''); //选中猪场、饲料厂
  const [showDataList, setShowDataList] = useState<any>([]);

  useEffect(() => {
    // setShowDataList(pigFactory);
    // 暂时隐藏大区tab
    setShowDataList(_.chunk(pigFactory, 2));
  }, [pigFactory]);
  // 选择大区
  const handleSelectRegion = (item: any) => {
    setSelectRegion(item);
  };
  const handleSelectZone = (item: any) => {
    setSelectData(item[valueMap[activeTab]]);
    const name = item.name ? `(${item.name})` : '';
    setCurrentAddress(activeTab === 3 ? item.factoryName : `${item.depName}${name}`);
  };
  // 切换Tab
  const handleSelectTab = (value: number) => {
    setActiveTab(value);
    const showListMap = {
      2: pigFactory,
      3: feedFactory,
    };
    const dataList = _.chunk(showListMap[value], 2);
    setShowDataList(dataList);
  };
  // 搜索
  const handleSearch = (e: any) => {
    const value = e.target.value;
    const listData = {
      1: pigFactory,
      2: pigFactory,
      3: feedFactory,
    };
    const dataList = listData[activeTab];
    let filterData = dataList.filter((it) => it[titleMap[activeTab]].indexOf(value) > -1);
    // 猪场按服务部没搜到、搜养户名称
    if (activeTab == 1 || activeTab == 2) {
      filterData = dataList.filter(
        (it) => it[titleMap[activeTab]].indexOf(value) > -1 || it.name.indexOf(value) > -1,
      );
    }
    if (activeTab == 1) {
      setShowDataList(filterData);
    } else {
      setShowDataList(_.chunk(filterData, 2));
    }
  };
  // 选中后确定
  const handleConfirm = () => {
    if (activeTab === 3) {
      // showDataList二维数组平铺
      const dataList = showDataList.reduce((prev, next) => {
        return prev.concat(next);
      }, []);
      const result = dataList.filter((it) => it.factoryCode === selectData);
      setFeedFactoryPoint(result, 'search');
    } else {
      if (activeTab === 1) {
        const result = showDataList.filter((it) => it.code === selectData);

        setPigFactoryPoint(result, 'search');
      } else {
        const dataList = showDataList.reduce((prev, next) => {
          return prev.concat(next);
        }, []);
        const result = dataList.filter((it) => it.code === selectData);

        setPigFactoryPoint(result, 'search');
      }
    }
    setAddressModalVisible(false);
  };
  return (
    <div className={styles.addressModalMask}>
      <div className={styles.addressModalContent}>
        <div className={styles.tabHeader}>
          {tabList.map((item) => {
            return (
              <div
                onClick={() => {
                  handleSelectTab(item.value);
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
          <SearchOutlined  className={styles.searchOutLined}/>
          <Input
            placeholder="请输入你想查询的场地名字"
            // prefix={<SearchOutlined style={{ fontSize: 20 }} />}
            // suffix={<img src={`${IMAGE_PATH}/screen/yuyin.png`} style={{ width: 30 }} />}
            onChange={handleSearch}
            className={styles.searchInput}
          />
          <img src={`${IMAGE_PATH}/screen/yuyin.png`} />
        </div>
        {activeTab === 1 ? (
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
              {showDataList.map((item: any) => {
                return (
                  <div
                    onClick={() => {
                      handleSelectZone(item);
                    }}
                    className={styles.rightZoneRow}
                    key={item.code}
                  >
                    {selectData === item.code ? (
                      <CheckCircleFilled style={{ fontSize: 18, color: '#0fc2ff' }} />
                    ) : (
                      <div className={styles.circle}></div>
                    )}
                    <div
                      className={styles.zoneName}
                      style={{ color: selectData === item.code ? '#0FC2FF' : '#fff' }}
                    >
                      {item.depName}
                      {item.name ? `(${item.name})` : ''}
                    </div>
                  </div>
                );
              })}
            </Col>
          </Row>
        ) : (
          <div className={styles.zoneDataCont}>
            {showDataList.map((item) => {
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
                        {selectData === it[valueMap[activeTab]] ? (
                          <CheckCircleFilled style={{ fontSize: 18, color: '#0fc2ff' }} />
                        ) : (
                          <div className={styles.circle}></div>
                        )}
                        <div className={styles.zoneName} title={it[titleMap[activeTab]]}>
                          {it[titleMap[activeTab]]}
                          {activeTab === 2 && it.name ? `(${it.name})` : ''}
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
              setFeedFactoryPoint('');
              setPigFactoryPoint('');
              setAddressModalVisible(false);
            }}
          >
            取消
          </Button>
          <Button className={styles.confirmBtn} onClick={handleConfirm}>
            确定
          </Button>
        </div>
      </div>
    </div>
  );
}
