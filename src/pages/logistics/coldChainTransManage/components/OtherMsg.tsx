//其他信息
import React from 'react';
import { Input, Divider } from 'antd';
import styles from '../coldTransportPageStyle.less';

interface OtherProps {
  detailInfo: object;
}
const OtherMsg: React.FC<OtherProps> = (props: any) => {
  const { detailInfo, updateData } = props;
  const transportOrderInfo = detailInfo.transportOrderInfo || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...transportOrderInfo, [key]: value };
    updateData(obj, 'transportOrderInfo');
  };
  return (
    <>
      <Divider>其他记录</Divider>
      <div className={styles.otherMsgWarp}>
        <Input
          disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
          placeholder="驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情"
          value={transportOrderInfo.transportInfo}
          onChange={(e) => {
            inputOnChange(e.target.value, 'transportInfo');
          }}
        />
      </div>
    </>
  );
};
OtherMsg.defaultProps = {
  detailInfo: {},
};

export default OtherMsg;
