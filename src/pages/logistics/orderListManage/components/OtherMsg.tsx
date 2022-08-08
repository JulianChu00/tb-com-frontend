/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 15:10:49
 * @LastEditTime: 2022-07-14 15:13:47
 */
import React from 'react';
import { Input, Divider } from 'antd';
import styles from '../dispatchStyle.less';

export default function OtherMsg(props: any) {
  const { detailInfo, updateData, editable } = props;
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
          placeholder="驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情"
          disabled={transportOrderInfo.status == '5' || transportOrderInfo.operationStatus == '2'}
          value={transportOrderInfo.transportInfo}
          onChange={(e) => {
            inputOnChange(e.target.value, 'transportInfo');
          }}
        />
      </div>
    </>
  );
}
