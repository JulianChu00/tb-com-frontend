/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-25 18:21:53
 * @LastEditTime: 2024-07-22 11:09:59
 */
import React from 'react';
import styles from './topCard.less';
import { Space, Tooltip } from 'antd';
import { IMAGE_PATH } from '@/utils/common';
import { money2Thousandth, formatNumber } from '@/utils/utils';
import classNames from 'classnames';
import CustomIcon from '@/utils/CustomIcon';
import { isFoodRole } from '../common';

export default function TopCard(props: any) {
  const { title, number, icon, color, isManager, toolTip } = props;
  const isColdChain = isFoodRole();

  const new_number = formatNumber(number);
  return (
    <Space
      className={classNames(
        {
          [styles.contentTopCardLarge]: isManager,
          [styles.contentTopCardSmall]: !isManager || isColdChain,
        },
        styles.contentTopCard,
      )}
      id='topCard'
    >
      {toolTip ? (
        <Tooltip title={toolTip} 
        getPopupContainer={() => document.getElementById('topCard')} //不然全屏模式下打不开
        >
          <CustomIcon type="icon-a-lujing2" className={styles.remarkIcon} />
        </Tooltip>
      ) : (
        ''
      )}

      <div className={styles.topCardLeft}>
        <img className={styles.leftImg} src={`${IMAGE_PATH}/screen/${icon}`} />
      </div>
      <div className={styles.topCardRight}>
        <div className={styles.topCardRightLabel}>{title}</div>
        <div className={styles.topCardRightValue} style={{ color: isManager ? '#EFB440' : color }}>
          {money2Thousandth(new_number) || new_number}
          {number > 10000 ? <span className={styles.numberUnit}>万</span> : ''}
        </div>
      </div>
    </Space>
  );
}
