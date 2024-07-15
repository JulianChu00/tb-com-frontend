/*
 * @fileTile:
 * @Description: 单据处理情况
 * @Autor: zsf
 * @Date: 2024-07-12 13:54:39
 * @LastEditTime: 2024-07-15 13:59:11
 */
import React, { useState } from 'react';
import styles from './food.less';
import BoxHeader from '../components/BoxHeader';
import { RightCircleFilled } from '@ant-design/icons';
import DocumentModal from './DocumentModal';
export default function DocumentHandling() {
  const [currentDept, setCurrentDept] = useState(''); //当前选中的大区
  const [documentVisible, setDocumentVisible] = useState(false); //当前选中的大区

  const queryData = () => {};
  // 生成一个长度为20的数组
  const arr = Array.from(Array(8).keys());
  return (
    <div className={styles.documentHandlingIndex}>
      {documentVisible ? (
        <DocumentModal documentVisible={documentVisible} setDocumentVisible={setDocumentVisible} />
      ) : (
        ''
      )}
      <BoxHeader
        title="单据处理情况"
        currentDept={currentDept}
        setCurrentDept={setCurrentDept}
        queryData={queryData}
      />
      <div className={styles.documentHandlingContent}>
        {arr.map((item, index) => {
          return (
            <div>
              <div className={styles.cardTop}>
                <div className={styles.cardNum}>{index}</div>
                <div className={styles.cardIcon}>
                  <RightCircleFilled />
                </div>
              </div>
              <div className={styles.cardTitle}>销售订单{index}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
