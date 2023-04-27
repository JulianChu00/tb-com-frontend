/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2023-04-27 15:06:22
 * @LastEditTime: 2023-04-27 15:29:23
 */
import React from 'react';
import { Tabs } from 'antd';
import styles from './mapdetail.less';
import TrackPlayback from './footer/TrackPlayback';
import ParkTable from './footer/ParkTable';
export default function FooterPanel(props: any) {
  const { setPlayTime, handlePlay, playState, playTime, mapDetail } = props;
  const trackProps = {
    setPlayTime,
    handlePlay,
    playState,
    playTime,
    mapDetail,
  };
  // 切换面板
  const handleChangTab = (val: string) => {};
  return (
    <div className={styles.footer_panel}>
      <Tabs defaultActiveKey="1" onChange={handleChangTab}>
        <Tabs.TabPane tab="轨迹回放" key="1">
          <TrackPlayback {...trackProps} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="停车点" key="2">
          <ParkTable dataSource ={mapDetail?.parkArray || []} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="位置信息" key="3">
          Content of Tab Pane 3
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}
