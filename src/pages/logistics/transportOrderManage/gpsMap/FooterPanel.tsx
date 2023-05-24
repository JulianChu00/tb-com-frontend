/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 15:06:22
 * @LastEditTime: 2023-05-05 10:25:25
 */
import React, { useState } from 'react';
import { Tabs } from 'antd';
import styles from './mapdetail.less';
import TrackPlayback from './footer/TrackPlayback';
import ParkTable from './footer/ParkTable';
export default function FooterPanel(props: any) {
  const {
    setPlayTime,
    handlePlay,
    playState,
    playTime,
    mapDetail,
    queryParams,
    setParkPoint,
    removePark,
  } = props;
  const trackProps = {
    setPlayTime,
    handlePlay,
    playState,
    playTime,
    mapDetail,
    setParkPoint,
    queryParams,
  };
  const [activeKeyTab, setActiveKeyTab] = useState('1'); //底部tab页

  // 切换面板
  const handleChangTab = (val: string) => {
    setActiveKeyTab(val);
    if (val === '2') {
      setParkPoint();
    } else {
      removePark();
    }
  };
  return (
    <div className={styles.footer_panel}>
      <Tabs activeKey={activeKeyTab} onChange={handleChangTab}>
        <Tabs.TabPane tab="轨迹回放" key="1">
          <TrackPlayback {...trackProps} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="停车点" key="2">
          <ParkTable dataSource={mapDetail?.parkList || []} />
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}
