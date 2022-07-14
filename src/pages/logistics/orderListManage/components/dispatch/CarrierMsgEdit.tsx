/*
 * @fileTile: 承运商信息
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 13:39:46
 * @LastEditTime: 2022-07-14 14:27:02
 */

import React ,{useState}from 'react'
import { Table, Button ,Input} from 'antd'
import {MinusSquareOutlined} from '@ant-design/icons'
const DATA = [
    {
        key: '1',
        name: '胡彦斌',
        age: 32,
        address: '西湖区湖底公园1号',
        isEdit:false
    },
    {
        key: '2',
        name: '胡彦祖',
        age: 42,
        address: '西湖区湖底公园1号',
        isEdit:false
    },
];
export default function CarrierMsg() {
    const [dataSource,setDataSource]=useState(DATA)
  

    const columns = [
        {
            title: '承运商',
            dataIndex: 'name',
            key: 'name',
            width:'20%',
            render:(text:string,record:any)=>{
                return record.isEdit ? <Input style={{width:'100%'}} onChange={(e)=>{handleChangeItem(record.key,'name',e.target.value)}}/> : text
            }
        },
        {
            title: '车牌号',
            dataIndex: 'age',
            key: 'age',
            width:'10%',
            render:()=>{

            }
        },
        {
            title: '驾驶员',
            dataIndex: 'address',
            key: 'address',
            width:'10%',
            render:()=>{

            }
        },
        {
            title: '联系方式',
            dataIndex: '111',
            key: '111',
            width:'20%',
            render:()=>{

            }
        },
        {
            title: '运输单',
            dataIndex: '222',
            key: '222',
            width:'20%',
            render:()=>{

            }
        },
        {
            title: '备注说明',
            dataIndex: '333',
            key: '333',
            width:'10%',
            render:()=>{

            }
        },
        {
            title: '操作',
            dataIndex: '333',
            key: '333',
            width:'10%',
            align:'center',
            render:()=>{
                return <MinusSquareOutlined style={{color:'red'}}/>
            }
        },
    ];
    const handleChangeItem=(key:string,name:string,val:boolean | string)=>{
        let new_data=dataSource.map((item)=>{
            if(item.key===key){
                return {
                    ...item,
                    [name]:val
                }
            }else{
                return {
                    ...item,
                    [name]:val

                }
            }
        })
        setDataSource(new_data)
    }
    return (
            <>
            <Button type='primary' style={{margin:'8px 0 8px 0'}}>增加车辆</Button>
            <Table
                dataSource={dataSource}
                columns={columns}
                pagination={false}
                size='small'
                bordered
                onRow={record => {
                    return {
                      onMouseEnter: event => {
                        handleChangeItem(record.key,'isEdit',true)
                      }, // 鼠标移入行
                      onMouseLeave: event => {
                        handleChangeItem(record.key,'isEdit',false)

                      },
                    };
                  }}
            />
            </>
    )
}
