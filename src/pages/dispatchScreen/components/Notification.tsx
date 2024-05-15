import React from 'react';
import styles from './notification.less';
import { CloseOutlined } from '@ant-design/icons';
export default function Notification(props: any) {
  const { setIsNotificationVisible, setActiveTab } = props;
  return (
    <div className={styles.NotificationWarp}>
      <div className={styles.NotificationContent}>
        <div className={styles.closeIconWarp}>
          <CloseOutlined
            onClick={() => {
              setIsNotificationVisible(false);
            }}
            className={styles.closeIcon}
          />
        </div>
        <div className={styles.NotificationText}>数据暂时为本地mock模拟，功能敬请期待！</div>
        <div
          className={styles.backBtn}
          onClick={() => {
            setActiveTab('');
            setIsNotificationVisible(false);
          }}
        >
          返回首页
        </div>
      </div>
    </div>
  );
}
