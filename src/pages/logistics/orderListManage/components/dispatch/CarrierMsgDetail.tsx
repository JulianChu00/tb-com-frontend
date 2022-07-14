/*
 * @fileTile: 承运商信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 13:39:46
 * @LastEditTime: 2022-07-14 13:43:43
 */

import React from 'react'
import { Table, Button } from 'antd'
export default function CarrierMsg() {
    const dataSource = [
        {
            key: '1',
            name: '胡彦斌',
            age: 32,
            address: '西湖区湖底公园1号',
        },
        {
            key: '2',
            name: '胡彦祖',
            age: 42,
            address: '西湖区湖底公园1号',
        },
    ];

    const columns = [
        {
            title: '承运商',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '车牌号',
            dataIndex: 'age',
            key: 'age',
        },
        {
            title: '驾驶员',
            dataIndex: 'address',
            key: 'address',
        },
        {
            title: '联系方式',
            dataIndex: '111',
            key: '111',
        },
        {
            title: '运输单',
            dataIndex: '222',
            key: '222',
        },
        {
            title: '备注说明',
            dataIndex: '333',
            key: '333',
        },
    ];
    return (
            <Table
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                size='small'
                bordered
            />
    )
}
