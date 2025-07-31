/*
 * @fileTile: 
 * @Description: 订单编号-业务类型
 * @Autor: zsf
 * @Date: 2023-09-04 08:48:56
 * @LastEditTime: 2023-09-04 09:06:40
 */

import React from 'react'
import {history} from 'umi'
import { Divider,Select} from 'antd';
import styles from '../dispatchStyle.less';
const { Option } = Select;

export default function OrderHeaderType(props:any) {
    const {from,orderInfo,inputOnChange,editable}=props;
    const { orderType = null } = orderInfo;

    const toOrderDetail = () => {
      history.push({
        pathname: '/logistics/order/dispatchFeed',
        query: { orderNo: orderInfo.orderNo, from: 'orderList' },
      });
    };
  return (
    <Divider>
    <div id="baseMode" style={{ display: 'flex', alignItems: 'center' }}>
      {['orderList', 'auditManage'].includes(from) ? (
        <div>订单编号：{orderInfo.orderNo || '--'}</div>
      ) : (
        <div>
          订单编号：
          <span
            style={{
              color: 'rgb(44, 101, 247)',
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
            onClick={toOrderDetail}
          >
            {orderInfo.orderNo}
          </span>
        </div>
      )}
      <div style={{ display: ['orderList', 'auditManage'].includes(from) ? 'block' : 'none' }}>
        <span style={{ marginLeft: 8 }}>业务类型：</span>
        <span>
          <Select
            disabled
            value={orderType}
            placeholder="请选择业务类型"
            style={{ width: 160 }}
            className={`${styles.inputItem} ${!editable || orderType ? '' : styles.error}`}
            allowClear
            onChange={(e, option) => {
              inputOnChange(option, 'orderType');
            }}
          >
            <Option value="1">饲料运输订单</Option>
            {/* <Option value="2">生猪运输订单</Option>
            <Option value="3">肥猪送宰订单</Option>
            <Option value="5">肥猪二次育肥订单</Option> */}
          </Select>
        </span>
      </div>
    </div>
  </Divider>
  )
}
