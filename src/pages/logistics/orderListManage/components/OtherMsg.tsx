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
  const othermsg = detailInfo.othermsg || {};
  const inputOnChange = (value: any, key: string) => {
    const obj = { ...othermsg, [key]: value };
    updateData(obj, 'otherInfo');
  };
  return (
    <>
      <Divider dashed>其他记录</Divider>
      <div className={styles.otherMsgWarp}>
        <Input
          placeholder="驾驶员或调度员上传的运输记录信息，主要是一些异常或者需要报备的事情"
          value={othermsg.remark}
          onChange={(e) => {
            inputOnChange(e.target.value, 'remark');
          }}
        />
      </div>
    </>
  );
}
