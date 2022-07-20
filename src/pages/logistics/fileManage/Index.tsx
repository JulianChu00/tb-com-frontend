/*
 * @fileTile: 角色管理
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-13 09:49:08
 * @LastEditTime: 2022-07-20 18:54:45
 */


import React, { useState, useRef, useEffect } from 'react';
import { Button, message, Tag } from 'antd';
import { GridContent } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { fileTypeList, orderStatusList } from '@/utils/common'
import { getFormatDate, exportData, downloadUrl } from '@/utils/utils'
import { getFileList } from '@/services/Logistics'
import { Users ,selectAllUserUndownDept} from '@/services/System';
import { useModel } from 'umi';

import AbnormalDataModal from './components/AbnormalDataModal'
import { LoadingG } from '@/components/Loading'
interface UserListType {
    userId: string,
    userName: string
}
export default function FileManage(props: any) {
    const { initialState } = useModel('@@initialState');
    const { currentUser = { userName: '系统管理员' } } = initialState

    const ref = useRef<ActionType>();
    // 表格loading
    const [loading, setLoading] = useState(false);
    const [exportLoading, setExportLoading] = useState(false);//导出loading
    const [abnormalModalVisible, setAbnormalModalVisible] = useState(false); //异常数据弹窗
    const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]);
    const [selectItem, setSelectItem] = useState({});//查看单个数据
    const [userList, setUserList] = useState({});//查看用户列表

    useEffect(() => {
        queryUserList()
    }, [])
    // 查询用户信息
    const queryUserList = () => {
        selectAllUserUndownDept({}).then((res: any) => {
            if (res.code===200) {
                const defaultUser = {
                    '0': '全部'
                }
                let newUser = {};
                res.sysUserList.map((item: any) => {
                    newUser[item.userId] = {
                        ...item,
                       text: item.userName,
                    }
                })
                setUserList({ ...defaultUser, ...newUser })
            } else {
                setUserList([])
            }
        })
    }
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
            valueEnum: fileTypeList,
            initialValue: '0',

            renderText: (text: string, record: any) => {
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
            render: (text: any, record: any) => {
                return <span>{getFormatDate(record.cooperationStart)}</span>
            }

        },
        {
            title: '创建人',
            ellipsis: true,
            width: 150,
            dataIndex: 'fileCreateName',
            search:false
        },
        {
            title: '创建人',
            ellipsis: true,
            width: 150,
            dataIndex: 'fileCreateId',
            valueType: 'select',
            valueEnum: userList,
            initialValue: '0',
            hideInTable:true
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
            renderText: (text: number, record: any) => {
                return <Tag color={text === 0 ? '#f50' : '#87d068'}>{record.fileStatusTxt}</Tag >
            }
        },
        {
            title: '订单数',
            search: false,
            ellipsis: true,
            width: 100,
            dataIndex: 'orderTotalNumber',
            renderText: (text: string, record: any) => {
                const { fileStatus } = record;
                if (fileStatus === 1) {
                    return <span>{record.orderTotalNumber}</span>
                }
                return <span style={{ textDecorationLine: 'underline', cursor: 'pointer' }} onClick={() => {
                    handleCheckFile(record)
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
                const { fileStatus, filePath } = record;
                return (
                    <div>
                        <Button
                            type="link"
                            onClick={() => { downloadUrl(filePath, '') }}
                        >
                            源文件
                        </Button>
                        {
                            fileStatus === 1 ? <Button type="link" onClick={() => { handleExport(record) }}>
                                导出
                            </Button> :
                                <Button type="link" onClick={() => { handleExport(record) }}>
                                    下载
                                </Button>
                        }


                    </div>
                );
            },
        },
    ];



    // 导出/下载
    const handleExport = (record: any) => {
        setExportLoading(true)
        const { id, fileStatus, fileName } = record;
        const params = {
            fileUploadId: id,
            dataStatus: fileStatus,
            filename: fileName
        }
        exportData('/logistics/fileUpload/exportFileByParams', params, setExportLoading, `${fileName}.xls`)

    }
    // 查看单个文件
    const handleCheckFile = (record: any) => {
        setSelectItem(record)
        setAbnormalModalVisible(true)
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
        handleExport,
        setAbnormalModalVisible,
    };

    return (
        <GridContent>
            {abnormalModalVisible ? <AbnormalDataModal {...abnormalModalProps} /> : ''}
            <LoadingG show={exportLoading} />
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
                    const {deptId,userId}=currentUser
                    const { current, pageSize, fileType, fileCreateId, fileStatus, } = params;
                    const selectUser=userList[fileCreateId]
                    const newParams = {
                        pageNum: current,
                        pageSize,
                        fileType: Number(fileType) ? fileType : '',
                        fileStatus: Number(fileStatus) ? fileStatus : '',
                        // fileCreateId: fileCreateId === '0' ?  userId : fileCreateId,
                        deptId:fileCreateId === '0' ? deptId : selectUser?.deptId
                    }
                    return getFileList(newParams)


                }}
            >
            </ProTable>
        </GridContent>
    );
}
