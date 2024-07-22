/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-05-06 11:51:29
 * @LastEditTime: 2024-07-22 11:10:52
 */
import React from 'react';
import styles from './sumCard.less';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { Space, Tooltip } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth, formatNumber } from '@/utils/utils';
import classNames from 'classnames';
import CustomIcon from '@/utils/CustomIcon';
export default function SumCard(props: any) {
  const { title, icon, value, setSubActiveTab, activeTab, cardData } = props;
  const handleClick = () => {
    setSubActiveTab(value);
  };
  const new_number = formatNumber(cardData?.cnt || 0);

  
  const showTooltip=()=>{
    let tooltip=''
    if(title==='总车次(按车去重)'){
      tooltip='此页面展示的都是当天已完成确认（调度确认，不仅限于当天创建的）'
    }else if(title==='及时率'){
      tooltip='节点中司机到达卸货场时间早于订单中期望卸货时间则算及时'
    }
    return tooltip
  }
  return (
    <div
      className={classNames({
        [styles.cardBody]: true,
        [styles.cardBody1]: activeTab === 'pig' ? true : false,
        [styles.cardBody2]: activeTab === 'pig' ? false : true,
      })}
      onClick={handleClick}
      id='sumCard'
    >
      {['总车次(按车去重)', '及时率'].includes(title) ? (
        <Tooltip title={showTooltip()}
        getPopupContainer={() => document.getElementById('sumCard')}
        >
          <div className={styles.remarkIcon}>
            <CustomIcon type="icon-a-lujing2" />
          </div>
        </Tooltip>
      ) : (
        ''
      )}

      <Space className={styles.cardContent} size="large">
        <div className={styles.topCardLeft}>
          <img src={`${IMAGE_PATH}/screen/${icon}.png`} />
        </div>
        <div className={styles.topCardRight}>
          <div className={styles.topCardRightLabel}>{title}</div>
          <div className={styles.topCardRightValue}>
            {money2Thousandth(new_number) || new_number}
            {cardData?.cnt > 10000 ? <span className={styles.numberUnit}>万</span> : ''}

            {['装载率', '及时率'].includes(title) ? (
              <span className={styles.topCardRightUnit}>%</span>
            ) : (
              ''
            )}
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
