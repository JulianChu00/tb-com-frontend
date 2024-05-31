/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-06 11:51:29
 * @LastEditTime: 2024-05-31 11:20:37
 */
import React from 'react';
import styles from './index.less';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Space } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth ,formatNumber} from '@/utils/utils';
import classNames from 'classnames';
export default function SumCard(props: any) {
  const { title, icon, value, setSubActiveTab, activeTab, cardData } = props;
  const handleClick = () => {
    setSubActiveTab(value);
  };
  const new_number = formatNumber(cardData?.cnt||0);

  return (
    <div
      className={classNames({
        [styles.cardBody]: true,
        [styles.cardBody1]: activeTab === 'pig' ? true : false,
        [styles.cardBody2]: activeTab === 'pig' ? false : true,
      })}
      onClick={handleClick}
    >
      <Space className={styles.cardContent} size="large">
        <div className={styles.topCardLeft}>
          <img src={`${IMAGE_PATH}/screen/${icon}.png`} />
        </div>
        <div className={styles.topCardRight}>
          <div className={styles.topCardRightLabel}>{title}</div>
          <div className={styles.topCardRightValue}>{money2Thousandth(new_number)||new_number}
          {cardData?.cnt > 10000 ? <span className={styles.numberUnit}>万</span> : ''}

         { ['装载率','及时率'].includes(title)? <span className={styles.topCardRightUnit}>%</span>:''}
          </div>
        </div>
      </Space>
      <div className={styles.cardBottom}>
        <div>
          {title === '装载率' ? '' : <span className={styles.bottomLabel}>环比 </span>}
          {title === '装载率' ? (
            ''
          ) : (
            <span className={styles.numberNormal}>{cardData?.cntM || 0}</span>
          )}

          <span className={cardData?.radioM > 0 ? styles.numberUp : styles.numberDown}>
            {cardData?.radioM > 0 ? '+' : ''}
            {cardData?.radioM}
            {cardData?.radioM > 0 ? (
              <ArrowUpOutlined />
            ) : cardData?.radioM < 0 ? (
              <ArrowDownOutlined />
            ) : (
              ''
            )}
          </span>
        </div>
        <div>
          {title === '装载率' ? '' : <span className={styles.bottomLabel}>同比 </span>}
          {title === '装载率' ? (
            ''
          ) : (
            <span className={styles.numberNormal}>{cardData?.cntY || 0}</span>
          )}
          <span className={cardData?.radioY > 0 ? styles.numberUp : styles.numberDown}>
            {cardData?.radioY > 0 ? '+' : ''}
            {cardData?.radioY}
            {cardData?.radioY > 0 ? (
              <ArrowUpOutlined />
            ) : cardData?.radioY < 0 ? (
              <ArrowDownOutlined />
            ) : (
              ''
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
