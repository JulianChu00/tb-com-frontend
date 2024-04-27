/*
 * @fileTile:
 * @Description:路线/班次跟踪
 * @Autor: zsf
 * @Date: 2024-04-22 16:11:14
 * @LastEditTime: 2024-04-26 09:14:37
 */
import React, { useEffect, useRef } from 'react';
import BoxHeader from './components/BoxHeader';
import styles from './index.less';
import { IMAGE_PATH } from '@/utils/common';
import { Space } from 'antd';
import { money2Thousandth } from '@/utils/utils';
let Timer;

export default function RouteFollowing() {
  const dataContentDomRef = useRef(null);
  const content1Dom = useRef(null);

  const dataList = [1, 2, 3, 4];
  // useEffect(() => {
  //   dataContentDomRef.current.onmouseover = () => {
  //     clearInterval(Timer);
  //   };
  //   dataContentDomRef.current.onmouseout = () => {
  //     Timer = setInterval(animation, 50);
  //   };
  //   Timer = setInterval(animation, 50);
  // }, []);
  const animation = () => {
    if (dataContentDomRef && content1Dom) {
      if (dataContentDomRef.current.scrollTop >= content1Dom.current.offsetHeight) {
        dataContentDomRef.current.scrollTop = 0;
      } else {
        dataContentDomRef.current.scrollTop++;
      }
    }
  };
  return (
    <div className={styles.routeFollow}>
      <BoxHeader title="路线/班次跟踪" />
      <div className={styles.routeTableBody} ref={dataContentDomRef}>
        <DataCont dataList={dataList} content1Dom={content1Dom} />
        <DataCont dataList={dataList} content1Dom={content1Dom} />
      </div>
    </div>
  );
}
function DataCont(props: any) {
  const { dataList, content1Dom } = props;

  return (
    <div className={styles.routeTableContent} ref={content1Dom}>
      {dataList.map((item: any, index: number) => {
        return (
          <div className={styles.routeFollowWarp}>
            <Space className={styles.routeFollowAddressWarp}>
              <div className={styles.leftIconWarp}>
                <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/bc01.png`} />
                <span className={styles.leftIndex}>{index + 1}</span>
              </div>
              <img className={styles.headerIcon} src={`${IMAGE_PATH}/screen/duoyun.png`} />
              <span>{item}蚌埠天邦饲料科技有限公司</span>
              <div className={styles.dividerWarp}>
                <div className={styles.dividerItem}></div>
              </div>
              <span>定远降级育肥一场</span>
            </Space>
            <div className={styles.routeBottomWarp}>
              <Space className={styles.routeNumWarp}>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>车次</span>
                  <span className={styles.numberText}>{money2Thousandth(2345)}</span>
                </Space>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>货量</span>
                  <span className={styles.numberText}>{money2Thousandth(2345)}</span>
                </Space>
                <Space>
                  <div className={styles.numberPoint}></div>
                  <span>到车时效预警</span>
                  <span className={styles.numberText}>{money2Thousandth(2345)}</span>
                </Space>
              </Space>
              <Space className={styles.warnWarp}>
                <div>
                  {' '}
                  <img className={styles.warnIcon} src={`${IMAGE_PATH}/screen/tongzhi.png`} />
                </div>
                <div>雨天路滑，请小心驾驶</div>
              </Space>
            </div>
          </div>
        );
      })}
    </div>
  );
}
