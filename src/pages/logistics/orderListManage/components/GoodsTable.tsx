/*
 * @fileTile: 异常数据表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2022-07-14 11:25:42
 */
import React from 'react'
import { Table, Button } from 'antd'
export default function GoodsTable() {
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
            title: '货物名称/类型',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '货物数量',
            dataIndex: 'age',
            key: 'age',
        },
        {
            title: '货物均重',
            dataIndex: 'address',
            key: 'address',
        },
        {
            title: '客户姓名',
            dataIndex: '111',
            key: '111',
        },
        {
            title: '客户联系方式',
            dataIndex: '222',
            key: '222',
        },
        {
            title: '客户地址',
            dataIndex: '333',
            key: '333',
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
