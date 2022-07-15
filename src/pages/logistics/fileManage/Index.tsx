/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-15 11:40:49
 */


import React, { useState, useRef } from 'react';
import {  Button} from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { orderTypeList, orderStatusList } from '@/utils/common'
import { getFormatDate } from '@/utils/utils'
import AbnormalDataModal from './components/AbnormalDataModal'
interface EditItem {
    CustomerCode: string;
    CustomerName: string;
    Relation: string;
    Email: string;
    Note: string;
    Address: string;
    ContactPerson: string;
    ContactPhone: string;
    OfficePhone: string;
    Id: string;
    Area: Array<string>;
}
const dataSource = [
    {
      key: '1',
      fileName: '胡彦斌',
      Province: 32,
      address: '西湖区湖底公园1号',
    },
    {
      key: '2',
      fileName: '胡彦祖',
      Province: 42,
      address: '西湖区湖底公园1号',
    },
  ];
export default function FileManage(props: any) {
    const columns = [
        {
            title: '文件名称',
            ellipsis: true,
            dataIndex: 'fileName',
            width: 200,
        },
        {
            title: '文件类型',
            width: 200,
            ellipsis: true,
            dataIndex: 'CustomerName',
            valueType: 'select',
            valueEnum: orderTypeList,
            initialValue: '0',
        },
        {
            title: '文件路径',
            width: 100,
            search: false,
            ellipsis: true,
            dataIndex: 'ContactPerson',
        },
        {
            title: '创建时间',
            width: 100,
            ellipsis: true,
            dataIndex: 'cooperationStart',
            valueType: 'dateRange',
            render:(text:any,record:any)=>{
                return <span>{getFormatDate(record.cooperationStart)}</span>
            }

        },
        {
            title: '创建人',
            ellipsis: true,
            width: 150,
            dataIndex: 'OfficePhone',
            valueType: 'select',
            valueEnum: orderTypeList,
            initialValue: '0',
        },
        {
            title: '工号',
            search: false,
            ellipsis: true,
            width: 200,
            dataIndex: 'Email',

        },
        {
            title: '所属组织',
            search: false,
            ellipsis: true,
            width: 100,
            dataIndex: 'Province',
        },
        {
            title: '状态',
            ellipsis: true,
            width: 100,
            dataIndex: 'Province',
            valueType: 'radio',
            valueEnum: orderStatusList,
            initialValue: '0',
        },
        {
            title: '订单数',
            search: false,
            ellipsis: true,
            width: 100,
            dataIndex: 'Province',
            renderText:(text:string)=>{
                return <span style={{textDecorationLine:'underline',cursor:'pointer'}} onClick={()=>{
                    setAbnormalModalVisible(true)
                }}>查看异常数据</span>
            }
        },

        {
            title: '操作',
            width: 200,
            dataIndex: 'actionMan',
            key: 'action',
            fixed: 'right',
            search: false,
            render: (text: string, record: any) => {
                return (
                    <div>
                        <Button
                            type="link"
                        >
                            查看文件
                        </Button>
                        <Button  type="link">
                            导出
                        </Button>
                        <Button  type="link">
                            下载
                        </Button>
                    </div>
                );
            },
        },
    ];

    const ref = useRef<ActionType>();
    // 表格loading
    const [loading, setLoading] = useState(false);
    const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
    const [selectItem, setSelectItem] = useState<any>({});
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);


    const [editItem, setEditItem] = useState<EditItem>({
        CustomerCode: '',
        CustomerName: '',
        Relation: '',
        Email: '',
        Note: '',
        Address: '',
        ContactPerson: '',
        ContactPhone: '',
        OfficePhone: '',
        Id: '',
        Area: [],
    }); //编辑数据


    // 刷新列表
    const refreshData = () => {
        ref?.current?.reload(); // 刷新表格数据
        setSelectItem({})
        setSelectedRowKeys([]);
    };



    // 新增/编辑弹窗参数
    const abnormalModalProps = {
        abnormalModalVisible,
        setAbnormalModalVisible,
    };

    return (
        <GridContent>
            {abnormalModalVisible?<AbnormalDataModal {...abnormalModalProps}/>:''}
            <ProTable
                columns={columns}
                loading={loading}
                actionRef={ref}
                options={false}
                tableAlertRender={false}
                rowKey="Id"
                postData={(item) => {
                    setLoading(false);
                    return item;
                }}
                scroll={{ y: document.documentElement.clientHeight - 380 }}
               
                search={{
                    defaultCollapsed: false,//默认是否关闭 false:默认展开
                }}
                request={(params, sorter) => {
                    // setLoading(true);
                  
                    // return customer(params)
                    return {
                        success:true,
                        data:dataSource
                    }

                }}
            >
            </ProTable>
        </GridContent>
    );
}
