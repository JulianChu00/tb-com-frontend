/*
 * @fileTile: 调度信息查看
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2022-07-14 13:38:40
 */

import React from 'react'
import { Table, Checkbox  } from 'antd'
import {MinusSquareOutlined} from '@ant-design/icons'
export default function DispatchTableDetail() {
    const dataSource = [
        {
            key: '1',
            name: '起点',
            age: 32,
            address: '西湖区湖底公园1号',
        },
        {
            key: '2',
            name: '采样点',
            age: 42,
            address: '西湖区湖底公园1号',
        },
        {
            key: '3',
            name: '洗消点',
            age: 42,
            address: '西湖区湖底公园1号',
        },
        {
            key: '4',
            name: '装货点',
            age: 42,
            address: '西湖区湖底公园1号',
        },
        {
            key: '5',
            name: '卸货点',
            age: 42,
            address: '西湖区湖底公园1号',
        },
        {
            key: '6',
            name: '终点',
            age: 42,
            address: '西湖区湖底公园1号',
        },
    ];

    const columns = [
        {
            title: '序号',
            dataIndex: 'key',
            key: 'key',
            align:'center',
        },
        {
            title: '运输节点',
            dataIndex: 'name',
            name: 'key',
            align:'center',
        },
        {
            title: '到达时间',
            dataIndex: 'aa',
            key: 'aa',
            align:'center',
            render:()=>{
                return <Checkbox />
            }
        },
        {
            title: '到达地点',
            dataIndex: 'address',
            key: 'address',
            align:'center',
            render:()=>{
                return <Checkbox />
            }
        },
        {
            title: '到达里程',
            dataIndex: '111',
            key: '111',
            align:'center',
            render:()=>{
                return <Checkbox />
            }
        },
        {
            title: '货物信息',
            dataIndex: '222',
            key: '222',
            align:'center',
            render:()=>{
                return <Checkbox />
            }
        },
        {
            title: '附件/图片组',
            dataIndex: '333',
            key: '333',
            align:'center',
            render:()=>{
                return <Checkbox />
            }
        },
        {
            title: '其他',
            dataIndex: '333',
            key: '333',
            align:'center',
           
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
