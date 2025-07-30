/*
 * @fileTile: 异常数据表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 08:16:09
 * @LastEditTime: 2022-07-22 16:18:15
 */
import React, { useEffect, useState } from 'react'
import { Table, Button } from 'antd'
import ProTable, { ActionType } from '@ant-design/pro-table';
import { downloadUrl } from '@/utils/utils';

const columns = [
    {
        title: '位置',
        dataIndex: 'abnormalLocation',
        key: 'abnormalLocation',
        search:false
    },
    // {
    //     title: '订单号重复',
    //     dataIndex: 'orderNoRepeat',
    //     key: 'orderNoRepeat',
    //     search:false
    // },
    {
        title: '订单数据不全',
        dataIndex: 'orderDataPartial',
        key: 'orderDataPartial',
        search:false
    },
    {
        title: '调度数据不全',
        dataIndex: 'dispatchDataPartial',
        key: 'dispatchDataPartial',
        search:false
    },
    {
        title: '数据格式错误',
        dataIndex: 'dataFormatError',
        key: 'dataFormatError',
        search:false
    },
    {
        title: '其他错误',
        dataIndex: 'otherError',
        key: 'otherError',
        search:false
    },
];
import { getAbnormalRecordList } from '@/services/Logistics'
export default function AbnormalDataTable(props:any) {
    const {data}=props;
    const [loading,setLoading]=useState(false)

    const handleDownLoad=()=>{
        downloadUrl(data.fileAbnormalPath,'')
    }
    return (
        <>
            <div style={{ display: 'flex', marginBottom: 8, justifyContent: 'flex-end' }}>
                {/* <span style={{ color: 'red' }}>【{data?.fileName}.xlsx】存在异常数据：表格数据{data?.orderTotalNumber ||0}条，正常{data?.orderNormalNumber || 0}，异常{data?.orderAbnormalNumber ||0}</span> */}
                <Button type='primary' onClick={handleDownLoad}>下载</Button>
            </div>
            <ProTable
                columns={columns}
                loading={loading}
                options={false}
                // rowKey='id'
                postData={(item) => {
                    setLoading(false);
                    return item;
                }}
                scroll={{ y:500 }}
                search={{optionRender:false}}
                request={(params, sorter) => {
                    setLoading(true);
                    params.fileUploadId=data.id;
                    params.pageNum=params.current;
                    delete params.current
                    return getAbnormalRecordList(params)

                }}
            >
            </ProTable>
        </>
    )
}
