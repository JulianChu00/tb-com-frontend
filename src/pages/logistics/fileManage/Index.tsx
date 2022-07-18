/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-18 15:46:03
 */


import React, { useState, useRef } from 'react';
import {  Button, message} from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { orderTypeList, orderStatusList } from '@/utils/common'
import { getFormatDate } from '@/utils/utils'
import {getFileList,getFileByParams} from '@/services/Logistics'
import AbnormalDataModal from './components/AbnormalDataModal'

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
            dataIndex: 'fileType',
            valueType: 'select',
            valueEnum: orderTypeList,
            initialValue: '0',
            renderText:(text:string,record:any)=>{
                return <span>{record.fileTypeTxt}</span>
            }
        },
        {
            title: '文件路径',
            width: 100,
            search: false,
            ellipsis: true,
            dataIndex: 'filePath',
        },
        {
            title: '创建时间',
            width: 100,
            ellipsis: true,
            dataIndex: 'fileCreateTime',
            valueType: 'dateRange',
            render:(text:any,record:any)=>{
                return <span>{getFormatDate(record.cooperationStart)}</span>
            }

        },
        {
            title: '创建人',
            ellipsis: true,
            width: 150,
            dataIndex: 'fileCreateName',
            // valueType: 'select',
            // valueEnum: orderTypeList,
            // initialValue: '0',
        },
        {
            title: '工号',
            search: false,
            ellipsis: true,
            width: 200,
            dataIndex: 'employeeNo',

        },
        {
            title: '所属组织',
            search: false,
            ellipsis: true,
            width: 100,
            dataIndex: 'employeeOrg',
        },
        {
            title: '状态',
            ellipsis: true,
            width: 100,
            dataIndex: 'fileStatus',
            valueType: 'radio',
            valueEnum: orderStatusList,
            initialValue: '0',
            renderText:(text:string,record:any)=>{
                return <span>{record.fileStatusTxt}</span>
            }
        },
        {
            title: '订单数',
            search: false,
            ellipsis: true,
            width: 100,
            dataIndex: 'orderTotalNumber',
            renderText:(text:string,record:any)=>{
                const {fileStatus}=record;
                if(fileStatus===1){
                    return <span>{record.orderTotalNumber}</span>
                }
                return <span style={{textDecorationLine:'underline',cursor:'pointer'}} onClick={()=>{
                    handleCheckFile(record.fileId)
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
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
    const [selectItem, setSelectItem] = useState({});//查看单个数据

    // 查看单个文件
    const handleCheckFile=(id:string)=>{
        setSelectItem({fileId:id})
        setAbnormalModalVisible(true)
        // getFileByParams({fileId:id}).then((res:any)=>{
        //     if(res.code===200){
        //         setSelectItem(res.data)
        //         setAbnormalModalVisible(true)
        //     }else{
        //         setSelectItem({})

        //         message.error(res.msg)
        //     }
        // })
    }


    // 刷新列表
    const refreshData = () => {
        ref?.current?.reload(); // 刷新表格数据
        setSelectedRowKeys([]);
    };



    // 新增/编辑弹窗参数
    const abnormalModalProps = {
        abnormalModalVisible,
        selectItem,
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
                    setLoading(true);
                    const {current,pageSize,fileType,fileCreateName,fileStatus,}=params;
                    const newParams={
                        pageNum:current,
                        pageSize,
                        fileType:Number(fileType)?fileType:'',
                        fileStatus:Number(fileStatus)?fileStatus:'',
                        fileCreateName
                    }
                    return getFileList(newParams)
                  

                }}
            >
            </ProTable>
        </GridContent>
    );
}
