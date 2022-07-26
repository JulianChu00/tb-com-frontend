/*
 * @fileTile: 冷链调度-车辆表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 19:36:27
 * @LastEditTime: 2022-07-25 19:39:17
 */
import React from 'react'
import {Table,Divider} from 'antd'
export default function CarTable() {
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
          title: '姓名',
          dataIndex: 'name',
          key: 'name',
        },
        {
          title: '年龄',
          dataIndex: 'age',
          key: 'age',
        },
        {
          title: '住址',
          dataIndex: 'address',
          key: 'address',
        },
      ];
      
     return <>
      <Divider dashed>调度信息</Divider>

     <Table dataSource={dataSource} columns={columns} pagination={false}/>
     </>
}
