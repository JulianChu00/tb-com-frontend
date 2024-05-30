/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-06 11:51:29
 * @LastEditTime: 2024-05-29 09:52:01
 */
import React from 'react';
import styles from './index.less';
import { ArrowDownOutlined, ArrowUpOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth } from '@/utils/utils';
import classNames from 'classnames';
export default function SumCard(props: any) {

  const { title, number, icon ,value,setSubActiveTab,activeTab} = props;
  const handleClick=()=>{
    setSubActiveTab(value)
  }
  return (
    <div className={
      classNames({
        [styles.cardBody]: true,
        [styles.cardBody1]: activeTab === 'pig'?true:false,
        [styles.cardBody2]: activeTab === 'pig'?false:true,
      })
    } onClick={handleClick}>
      <Space className={styles.cardContent} size="large">
        <div className={styles.topCardLeft}>
          <img src={`${IMAGE_PATH}/screen/${icon}.png`} />
        </div>
        <div className={styles.topCardRight}>
          <div className={styles.topCardRightLabel}>{title}</div>
          <div className={styles.topCardRightValue}>{money2Thousandth(number)}</div>
        </div>
      </Space>
      <div className={styles.cardBottom}>
        <div>
          <span className={styles.bottomLabel}>环比 </span>
          <span className={styles.numberNormal}>1234.34</span>
          <span className={styles.numberUp}>
            +12%
            <ArrowUpOutlined />
          </span>
        </div>
        <div>
          <span className={styles.bottomLabel}>同比 </span>
          <span className={styles.numberNormal}>3456.23</span>
          <span className={styles.numberDown}>
            -12%
            <ArrowDownOutlined />
          </span>
        </div>
      </div>
    </div>
  );
}
