/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-05-09 09:16:37
 * @LastEditTime: 2024-01-23 17:44:18
 */
import { useIntl } from 'umi';
import { DefaultFooter } from '@ant-design/pro-layout';
import { Button, Modal, Timeline, Row, Col } from 'antd';
import { useEffect, useState } from 'react';
import { breedingRegionList } from '@/services/System';
import { getFormatDate } from '@/utils/utils';
import styles from './footer.less';
interface DataType {
  id: number;
  paramName: string;
  paramValue: string;
  remark: string;
  createTime: string;
}
const Footer: React.FC = () => {
  const intl = useIntl();
  const defaultMessage = intl.formatMessage({
    id: 'app.copyright.produced',
    defaultMessage: '天邦股份有限公司',
  });

  const currentYear = new Date().getFullYear();
  const [showModal, setShowModal] = useState(false);
  const [currentKey, setCurrentKey] = useState(0);
  const [logList, setLogList] = useState<DataType[]>([]);
  const [showLogList, setShowLogList] = useState<DataType[]>([]);
  const handleCancel = () => {
    setShowModal(false);
  };
  const queryLog = () => {
    breedingRegionList({
      paramName:'系统日志'
    }).then((res: any) => {
      const data = res.data || [];
      console.log(data,'data')
      if (data.length) {
        const activeKey = data && data.length ? data[0].id : 0;
        const currentIndex = data.findIndex((it: DataType) => it.id === activeKey);
        const newArr = data.slice(currentIndex);
        setLogList(data);
        setShowLogList(newArr);
        setCurrentKey(activeKey);
      } else {
        setLogList([]);
      }
    });
  };
  useEffect(() => {
    if(showModal){
      queryLog();
    }
  }, [showModal]);
  const handleChange = (id: number) => {
    const currentIndex = logList.findIndex((it: DataType) => it.id === id);
    const newArr = logList.slice(currentIndex);
    setShowLogList(newArr);
    setCurrentKey(id);
  };

  return (
    <div style={{ textAlign: 'center', color: 'rgba(0,0,0,.45)' }}>
      <Modal
        title="更新日志"
        visible={showModal}
        onCancel={handleCancel}
        footer={null}
        width={800}
        bodyStyle={{ height: 500, overflow: 'auto', padding: 0 }}
        className={styles.logModal}
      >
        <Row className={styles.contentWarp}>
          <Col span={4} className={styles.leftWarp}>
            {logList.map((it) => {
              return (
                <div
                  className={`${styles.versionItem} ${
                    it.id === currentKey ? styles.selectItem : ''
                  }`}
                  key={it.id}
                  onClick={() => {
                    handleChange(it.id);
                  }}
                >
                  {it.paramValue}
                </div>
              );
            })}
          </Col>
          <Col span={20} className={styles.rightWarp}>
            <Timeline>
              {showLogList.map((it: DataType, index) => {
                return (
                  <Timeline.Item color={index === 0 ? 'blue' : 'gray'} key={it.id}>
                    <div className={styles.lineTime}>{getFormatDate(it.createTime)}</div>
                    <div className={styles.lineVersion}>{it.paramValue}</div>
                    <div
                      dangerouslySetInnerHTML={{ __html: it.remark }}
                    ></div>
                  </Timeline.Item>
                );
              })}
            </Timeline>
          </Col>
        </Row>
      </Modal>
      {/* <DefaultFooter
        copyright={`1997-${currentYear} ${defaultMessage}`}
        links={[{ key: 'test', title: <Button type="link">更新日志</Button>, href: '' }]}
      /> */}
      <span>
        © 1997-{currentYear} {defaultMessage}
      </span>
      <Button
        type="link"
        onClick={() => {
          setShowModal(true);
        }}
      >
        更新日志
      </Button>
    </div>
  );
};

export default Footer;
