//订单信息-下半部分
import React, { useEffect, useState } from 'react';
import { Table,  Form, DatePicker, Input} from 'antd'
import styles from './orderInfo.less'

interface Item {
    name: string,
    goodsTime: string,
    address: string,
    ywy: string,
    ywylxfs: string,
    ywyxdsj: string,
    index: number,
    khlxfs: string,
    goods: [];
}
interface ChildrenCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'date' | 'text';
    record: Item;
    index: number;
    children: React.ReactNode;
}

const ChildrenCell: React.FC<ChildrenCellProps> = ({
    editing,
    dataIndex,
    title,
    inputType,
    record,
    index,
    children,
    ...restProps
}) => {
    const inputNode = inputType === 'date' ? <DatePicker /> : <Input />;
    return (
        <td {...restProps}>
            {editing ? (
                dataIndex === 'index' ? children :
                    <Form.Item
                        name={dataIndex}
                        style={{ margin: 0 }}
                    >
                        {inputNode}
                    </Form.Item>
            ) : (
                children
            )}
        </td>
    );
};
export default function Index(props: any) {
    const { orderDetailList} = props;
    console.log(orderDetailList,'orderDetailList')
    const [expandedRowKeys, setExpandedRowKeys] = useState(
        orderDetailList.map((it: any, index: number) => {
            return {
                ...it,
                index
            }
        }).map((it: Item) => it.index)
    )//展开行
    const [form] = Form.useForm();

    const parentColumns: any = [
        // {
        //     title: '序号',
        //     dataIndex: 'index',
        //     key: 'index',
        //     editable: true,
        //     width: 80,
        // },
        {
            title: '业务员',
            dataIndex: 'ywy',
            key: 'ywy',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '业务员联系方式',
            dataIndex: 'ywylxfs',
            key: 'ywylxfs',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '业务员下单时间',
            dataIndex: 'ywyxdsj',
            key: 'ywyxdsj',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '客户姓名',
            dataIndex: 'name',
            key: 'name',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '客户联系方式',
            dataIndex: 'khlxfs',
            key: 'khlxfs',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '客户要求到货时间',
            dataIndex: 'goodsTime',
            key: 'goodsTime',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
        {
            title: '卸货地点',
            dataIndex: 'address',
            key: 'address',
            render: (text: any)=>{
                return <span style={{fontSize: '15px'}}>{text} </span>
            }
        },
    ]
    const mergedColumns = parentColumns.map(col => {
        return {
            ...col,
            onCell: (record: any) => {
                return {
                    record,
                    inputType: col.dataIndex.indexOf('Time') > -1 ? 'date' : 'text',
                    dataIndex: col.dataIndex,
                    title: col.title,
                }
            }
        };
    });
    
    const expandedRowRender = (parent: any) => {
        const goods = parent.goods
        const childColumns: any = [
            {
                title: '货物类型',
                dataIndex: 'typeOfGoods',
                key: 'typeOfGoods',
            },
            {
                title: '产品级别',
                dataIndex: 'productLevel',
                key: 'productLevel',
            },
            {
                title: '数量',
                dataIndex: 'goodsNumber',
                key: 'goodsNumber',
            },
            {
                title: '重量(KG)',
                dataIndex: 'goodsWeight',
                key: 'goodsWeight',
            }
        ]
        
        return <Table
            style={{ width: '90%', margin: '8px 0 0 10%' }}
            columns={childColumns}
            dataSource={goods}
            pagination={false} />
    }

    return (
        <>
            <Form form={form} component={false}>
                <Table
                    className={styles.tableWarp}
                    columns={mergedColumns}
                    components={{//覆盖默认的Table元素
                        body: {
                            cell: ChildrenCell,
                        },
                    }}
                    rowKey='index'
                    defaultExpandAllRows
                    dataSource={orderDetailList}
                    expandable={{
                        expandedRowRender,
                        expandedRowKeys
                    }}
                    pagination={false} 
                />

            </Form>
        </>
    );
}