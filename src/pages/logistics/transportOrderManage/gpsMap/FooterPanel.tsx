import React from 'react';
import { Tabs } from 'antd';
import styles from './mapdetail.less';
import TrackPlayback from './footer/TrackPlayback';
export default function FooterPanel(props: any) {
  const { setPlayTime, handlePlay, playState, playTime } = props;
  const trackProps = {
    setPlayTime,
    handlePlay,
    playState,
    playTime,
  };
  return (
    <div className={styles.footer_panel}>
      <Tabs defaultActiveKey="1">
        <Tabs.TabPane tab="轨迹回放" key="1">
          <TrackPlayback {...trackProps} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="停车点" key="2">
          Content of Tab Pane 2
        </Tabs.TabPane>
        <Tabs.TabPane tab="位置信息" key="3">
          Content of Tab Pane 3
        </Tabs.TabPane>
      </Tabs>
    </div>
  );
}
