/*
 * @fileTile: 调度信息
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:27:55
 * @LastEditTime: 2022-07-14 14:35:24
 */
import React from 'react';
import { Divider } from 'antd';

import DispatchTableDetail from './DispatchTableDetail';
import DispatchTableEdit from './DispatchTableEdit';
// import CarrierMsgEdit from './CarrierMsgEdit'; // 2.1.1之前版本表单
import CarTable from './CarTable'; // 2.1.1版本之后
import CarrierMsgDetail from './CarrierMsgDetail';
export default function Index(props: any) {
  const { from } = props;
  return (
    <>
      <Divider>调度信息</Divider>
      {/* 调度信息查看 */}
      {from == 'orderList' ? (
        <>
          {/* 车辆编辑 */}
          <CarTable {...props} />
          {/* 调度编辑 */}
          <DispatchTableEdit {...props} />
        </>
      ) : (
        <>
          <CarrierMsgDetail {...props} />
          <DispatchTableDetail {...props} />
        </>
      )}
    </>
  );
}
