/*
 * @fileTile: 调度信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 11:27:55
 * @LastEditTime: 2022-07-14 14:35:24
 */
import React from 'react'
import { Divider } from 'antd';

import DispatchTableDetail from './DispatchTableDetail'
import DispatchTableEdit from './DispatchTableEdit'
import CarrierMsgEdit from './CarrierMsgEdit'
import CarrierMsgDetail from './CarrierMsgDetail'
export default function Index() {
    return (
        <>
            <Divider dashed>调度信息</Divider>
            {/* 调度信息查看 */}
            {/* <>
                <DispatchTableDetail />
                <CarrierMsgDetail />
            </> */}

            <>
                {/* 调度编辑 */}
                <DispatchTableEdit />
                {/* 车辆编辑 */}
                <CarrierMsgEdit />
            </>
        </>
    )
}
