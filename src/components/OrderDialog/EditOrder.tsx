import { CheckCircleFilled } from '@ant-design/icons';
import { Button, Checkbox, Col, message, Modal, Row } from 'antd';
import type { CheckboxValueType } from 'antd/es/checkbox/Group';
import { uniq, uniqBy } from 'lodash';
import { useState } from 'react';
import styles from './dialog.less';
interface DialogObjProps {
  transportOrderNo: string;
  msg: string;
  drivers?: string;
  smsFlag?: string;
  smsDataList?: any[];
}
interface editOrderProps {
  DialogObj: DialogObjProps;
  editSuccessVisible: boolean;
  messageLoading: boolean;
  plainOptions: string[];
  toTransportOrderDetail: (val: any) => void;
  getOrderDetail: () => void;
  toTransportOrder: () => void;
  sendMsg: (data: any) => void;
  setEditSuccessVisible: (val: boolean) => void;
  checkChange: (val: any[]) => void;
  dispatchType: string | number | undefined | null;
}
const EditOrder: React.FC<editOrderProps> = ({
  editSuccessVisible,
  messageLoading,
  DialogObj,
  plainOptions,
  setEditSuccessVisible,
  toTransportOrderDetail,
  getOrderDetail,
  toTransportOrder,
  sendMsg,
  checkChange,
  dispatchType,
}) => {
  const isValid =
    DialogObj?.smsDataList?.length > 1 &&
    DialogObj?.smsDataList[0].smsTemplete == 'sms_templete_code_u' &&
    ['1', '2'].includes(String(dispatchType));
  const [drivers, setDrivers] = useState([]);
  const onChange = (checkedValues: CheckboxValueType[]) => {
    const params = checkedValues.map((val: any) => JSON.parse(val));
    setDrivers(params);
  };
  return (
    <Modal
      className={styles.modalStyle}
      visible={editSuccessVisible}
      closable={false}
      destroyOnClose={true}
      centered={true}
      onCancel={() => {
        setEditSuccessVisible(false);
      }}
      footer={[
        <Button
          key="close1"
          size="large"
          disabled={messageLoading}
          style={{
            backgroundColor: 'rgb(153,153,153)',
            color: '#fff',
            minWidth: 100,
          }}
          onClick={() => {
            setEditSuccessVisible(false);
            getOrderDetail();
          }}
        >
          关闭
        </Button>,
        <Button
          key="send1"
          size="large"
          loading={messageLoading}
          style={{
            backgroundColor: 'rgb(58,185,119)',
            color: '#fff',
            marginLeft: 42,
            minWidth: 100,
            display: DialogObj.smsFlag == 'Y' ? 'block' : 'none',
          }}
          onClick={() => {
            if (isValid && !drivers?.length) {
              message.error('请选择要通知的驾驶员');
              return;
            }
            sendMsg(isValid ? drivers : DialogObj?.smsDataList);
          }}
        >
          发送并关闭
        </Button>,
        <Button
          key="link1"
          type="primary"
          size="large"
          disabled={messageLoading}
          style={{
            minWidth: 100,
            marginLeft: 42,
            display: DialogObj.transportOrderNo ? 'block' : 'none',
          }}
          onClick={toTransportOrder}
        >
          查看运输单
        </Button>,
      ]}
    >
      <div className={styles.tipImg}>
        <CheckCircleFilled style={{ fontSize: 60, color: 'rgb(58, 184, 76)' }} />
        <div className={styles.text}>{DialogObj.msg}</div>
      </div>
      {
        <div
          className={styles.mainContent}
          style={{ display: DialogObj.transportOrderNo || DialogObj.drivers ? 'block' : 'none' }}
        >
          <div
            className={styles.lineInfo}
            style={{ display: DialogObj.transportOrderNo ? 'block' : 'none' }}
          >
            <CheckCircleFilled className={styles.smallIcon} />
            <span>
              同步修改运输单号：
              {DialogObj.transportOrderNo.split(',').map((val, idx) => {
                return (
                  <>
                    <a
                      key={val}
                      onClick={() => {
                        toTransportOrderDetail(val);
                      }}
                    >
                      {val}
                    </a>
                    <span
                      key={val}
                      style={{
                        display:
                          idx == DialogObj.transportOrderNo.split(',').length - 1
                            ? 'none'
                            : 'inline',
                      }}
                    >
                      ,
                    </span>
                  </>
                );
              })}
            </span>
          </div>
          <div
            className={styles.lineInfo}
            style={{ display: DialogObj.smsFlag == 'Y' ? 'block' : 'none' }}
          >
            <CheckCircleFilled className={styles.smallIcon} />
            {isValid ? (
              <>
                <span>是否发送短信通知驾驶员：</span>
                <Checkbox.Group style={{ width: '100%', marginTop: 10 }} onChange={onChange}>
                  <Row gutter={[10, 10]}>
                    {DialogObj?.smsDataList?.map((val) => {
                      return (
                        <Col span={12} key={val.driverName}>
                          <Checkbox
                            value={JSON.stringify(val)}
                          >{`${val.carNo}(${val.driverName}/${val.telephone})`}</Checkbox>
                        </Col>
                      );
                    })}
                  </Row>
                </Checkbox.Group>
              </>
            ) : (
              <span>
                是否发送短信通知驾驶员：<a>{DialogObj.drivers}</a>
              </span>
            )}
            {/* <p style={{ marginTop: 14 }}>
              <CheckCircleFilled className={styles.smallIcon} />
              务必选择变更类型
            </p>
            <Checkbox.Group
              options={plainOptions}
              defaultValue={['装货送货点信息']}
              onChange={checkChange}
            /> */}
          </div>
        </div>
      }
    </Modal>
  );
};
export default EditOrder;
