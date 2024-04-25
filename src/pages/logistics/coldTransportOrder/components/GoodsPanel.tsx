/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-12 09:25:22
 * @LastEditTime: 2024-04-12 15:33:40
 */
import React, { useState } from 'react';
import styles from '../transportOrderStyle.less';
import { DownOutlined, RightOutlined } from '@ant-design/icons';

export default function GoodsPanel(props: any) {
  const { goodsList, index } = props;
  const [showGoodsIndex, setShowGoodsIndex] = useState(-1); //显示完整货物信息

  if (!goodsList || goodsList.length === 0) return null;
  return (
    <div className={showGoodsIndex === index ? styles.showGoodsItem : styles.goodsItem}>
      <div>
        {goodsList.map((item: any, index: number) => {
          return (
            <div key={index}>
              <div>
                【{item.goodsName}】{item.goodsQuantity || 0}
                {item.goodsName === '周转筐' ? '' : '条'}/{item.goodsWeight || 0}kg
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.showGoodsIcon}>
        {showGoodsIndex === index ? (
          <DownOutlined
            onClick={() => {
              setShowGoodsIndex(-1);
            }}
            style={{ color: '#2586FF' }}
          />
        ) : (
          <RightOutlined
            onClick={() => {
              setShowGoodsIndex(index);
            }}
            style={{ color: '#2586FF' }}
          />
        )}
      </div>
    </div>
  );
}
