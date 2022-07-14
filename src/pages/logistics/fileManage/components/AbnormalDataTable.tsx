/*
 * @fileTile: 异常数据表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2022-07-14 08:31:23
 */
import React from 'react'
import { Table, Button } from 'antd'
export default function AbnormalDataTable() {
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
            title: '位置',
            dataIndex: 'name',
            key: 'name',
        },
        {
            title: '订单号重复',
            dataIndex: 'age',
            key: 'age',
        },
        {
            title: '订单数据不全',
            dataIndex: 'address',
            key: 'address',
        },
        {
            title: '调度数据不全',
            dataIndex: '111',
            key: '111',
        },
        {
            title: '数据格式错误',
            dataIndex: '222',
            key: '222',
        },
        {
            title: '其他错误',
            dataIndex: '333',
            key: '333',
        },
    ];
    return (
        <>
            <div style={{display:'flex',marginBottom:8,justifyContent:'space-between'}}>
                <span style={{color:'red'}}>【xxxx.xlsx】存在异常数据：表格数据100条，正常90，异常10</span>
                <Button type='primary'>导出</Button>
            </div>
            <Table
                dataSource={dataSource}
                columns={columns}
            />
        </>
    )
}
