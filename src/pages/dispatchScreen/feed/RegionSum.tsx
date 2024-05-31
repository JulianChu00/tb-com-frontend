/*
 * @fileTile:
 * @Description: 大区汇总
 * @Autor: zsf
 * @Date: 2024-05-07 08:56:04
 * @LastEditTime: 2024-05-31 16:31:27
 */
import React, { useState, useEffect } from 'react';
import BoxHeader from '../components/BoxHeader';
import styles from './index.less';
import { currentDate } from '../common';
import { IMAGE_PATH } from '@/utils/common';
import { Row, Col } from 'antd';
import { money2Thousandth, formatNumber } from '@/utils/utils';

const defaultListFeed = [
  {
    label: '运费总金额(元)',
    value: 0,
  },
  {
    label: '车次统计',
    value: 0,
  },
  {
    label: '重车平均运距(KM)',
    value: 0,
  },
  {
    label: '吨均运输成本(元)',
    value: 0,
  },
  {
    label: '每单平均耗时(分钟)',
    value: 0,
  },
  {
    label: '途损重量(吨)',
    value: 0,
  },
  {
    label: '途损率',
    value: 0,
  },
];
const defaultListPig = [
  {
    label: '运费总金额(元)',
    value: 0,
  },
  {
    label: '车次统计',
    value: 0,
  },
  {
    label: '重车平均运距(KM)',
    value: 0,
  },
  {
    label: '装载率',
    value: 0,
  },
  {
    label: '头均运输成本(元)',
    value: 0,
  },
  {
    label: '途损率',
    value: 0,
  },
  {
    label: '途亡率',
    value: 0,
  },
];
const defaultListFood = [
  {
    label: '运费总金额(元)',
    value: 0,
  },
  {
    label: '车次统计',
    value: 0,
  },
  {
    label: '吨均运输成本(元)',
    value: 0,
  },
  {
    label: '头均运输成本(KM)',
    value: 0,
  },
  {
    label: '及时率',
    value: 0,
  },
  {
    label: '途损率',
    value: 0,
  },
  {
    label: '异常次数',
    value: 0,
  },
];
const defaultMap = {
  feed: defaultListFeed,
  pig: defaultListPig,
  food: defaultListFood,
};
export default function RegionSum(props: any) {
  const { activeTab, dataList } = props;
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const [dataListFeed, setDataListFeed] = useState([]); //显示列表-饲料
  const [dataListPig, setDataListPig] = useState([]); //显示列表-生猪
  const [dataListFood, setDataListFood] = useState(defaultListFood); //显示列表-食品

  useEffect(() => {
    const dataListMap = {
      feed: setDataListFeed,
      pig: setDataListPig,
      food: setDataListFood,
    };
    if (dataList && dataList.length) {
      const data = dataList.filter((item) => item.name === '全部');
      const newData = defaultMap[activeTab].map((item) => {
        const current = data.find((it) => it.cardName === item.label);
        return {
          ...item,
          value: current?.value || 0,
        };
      });
      if(activeTab==='food'){
        dataListMap[activeTab](defaultListFood);

      }else{
        dataListMap[activeTab](newData);
      }
    }
  }, [dataList]);

  const dataListMap = {
    feed: dataListFeed,
    pig: dataListPig,
    food: dataListFood,
  };
  const queryData = (deptName: string) => {
    const dataListMap = {
      feed: setDataListFeed,
      pig: setDataListPig,
      food: setDataListFood,
    };
    if (dataList && dataList.length) {
      const data = dataList.filter((item) => item.name === deptName);
      const newData = defaultMap[activeTab].map((item) => {
        const current = data.find((it) => it.cardName === item.label);
        return {
          ...item,
          value: current?.value || 0,
        };
      });
      dataListMap[activeTab](newData);
    }
  };
  return (
    <div className={styles.feedRight}>
      <BoxHeader
        title={`大区汇总(${currentDate}更新)`}
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
      <div className={styles.rightWarp}>
        {dataListMap[activeTab].map((item: any) => {
          const number = item.value ? formatNumber(Number(item.value.toFixed(2))) : 0;

          return (
            <Row className={styles.cardItem} key={item.label}>
              <Col span={4} className={styles.cardItemIcon}>
                <img src={`${IMAGE_PATH}/screen/regionPoint.png`} />
              </Col>
              <Col span={10} className={styles.cardItemLabel}>
                {item.label}
              </Col>
              <Col span={10} className={styles.cardItemValue}>
                {money2Thousandth(number) || number}
                {item.value > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
              </Col>
            </Row>
          );
        })}
      </div>
    </div>
  );
}
