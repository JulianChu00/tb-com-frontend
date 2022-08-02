/*
 * @fileTile: 客户-货物表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 13:56:48
 * @LastEditTime: 2022-08-01 14:13:15
 */

import React, { useEffect, useState } from 'react';
import { Table, Space, Popover, Button, Divider,Modal, Form, InputNumber, DatePicker, Input, Popconfirm } from 'antd'
import { getMomentDate, getFormatDate, randomString } from '@/utils/utils'
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import styles from '../dispatch.less'
import { upDataList, downDataList, topDataList, bottomDataList } from './moveUtil'
interface Item {
    salesman: string,
    salesmanTelephone: string,
    salesmanOrderTime: string,
    customeName: string,
    customerTelephone: string,
    deliveryTime: string,
    customerAddr: string,
    index: number
    goods: [];
}


interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'date' | 'text';
    record: Item;
    index: number;
    children: React.ReactNode;
}
// 校验联系方式
const checkContact = (rule: any, value: string, callback: any) => {
    let regExp1 = /^1(3|4|5|6|7|8|9)\d{9}$/;
    let regExp2 = /^\d{3}-\d{7,8}|\d{4}-\d{7,8}$/
    if (!value || regExp1.test(value) || regExp2.test(value)) {
        callback()
    } else {
        callback("请输入正确格式手机号或座机！")
    }
}
const EditableCell: React.FC<EditableCellProps> = ({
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
                        rules={[
                            {
                                required: true,
                                message: `请输入 ${title}!`,
                            },
                            (
                                dataIndex === 'salesmanTelephone' || dataIndex === 'customerTelephone' ? {
                                    validator: checkContact,
                                    message: '请输入正确手机号或者座机'

                                } : {}
                            )

                        ]}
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
    const { orderDetailList, updateOrderDetail, editingKey, setEditingKey } = props;
    const [expandedRowKeys, setExpandedRowKeys] = useState([])//展开行
    const [form] = Form.useForm();

    const isEditing = (record: Item) => (record.index) === editingKey;
    useEffect(() => {
        let new_orderDetailList = orderDetailList.map((it: any, index: number) => {
            return {
                ...it,
                index
            }
        })
        let expandedRowKeys = new_orderDetailList.map((it: Item) => it.index)
        let new_data = new_orderDetailList.sort((a, b) => { return a.index - b.index })
        setExpandedRowKeys(expandedRowKeys)
        updateOrderDetail(new_data, 'orderDetailList')



    }, [])

    // 备注
    const showRemark=(record:any)=>{
        Modal.info({
            title: '备注',
            content: (
              <div>
                <p>some messages...some messages...</p>
                <p>some messages...some messages...</p>
              </div>
            ),
            onOk() {},
          });
    }

    // 追加货物
    const appendGood = (record: any) => {
        let goodObj = {
            goodsId: randomString(32),
            typeOfGoods: '',
            productLevel: '',
            goodsNumber: '',
            goodsWeight: '',
            isEdit: true,

        }
        let newData = orderDetailList.map((item: any) => {
            if (record.index === item.index) {
                return {
                    ...item,
                    goods: [...item.goods, goodObj]
                }
            } else {
                return {
                    ...item,
                }
            }
        })
        let new_data = newData.sort((a, b) => { return a.index - b.index })
        updateOrderDetail(new_data, 'orderDetailList')

    }
    // 删除客户
    const deleteCustomer = (record: any) => {
        let filterData = orderDetailList.filter((it: any) => it.index !== record.index)
        let new_data = filterData.map((item, index) => {
            return {
                ...item,
                index
            }
        })
        updateOrderDetail(new_data, 'orderDetailList')

    }
    const parentColumns: any = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            editable: true,
            width: 100,
            render: (text: number) => {
                return <span>{text + 1}</span>
            }
        },
        {
            title: '业务员',
            dataIndex: 'salesman',
            key: 'salesman',
            editable: true,
            width: 100,
        },
        {
            title: '业务员联系方式',
            dataIndex: 'salesmanTelephone',
            key: 'salesmanTelephone',
            editable: true,
            width: 150,
        },
        {
            title: '业务员下单时间',
            dataIndex: 'salesmanOrderTime',
            key: 'salesmanOrderTime',
            editable: true,
            width: 200,
        },
        {
            title: '客户姓名',
            dataIndex: 'customeName',
            key: 'customeName',
            editable: true,
            width: 150,
        },
        {
            title: '客户联系方式',
            dataIndex: 'customerTelephone',
            key: 'customerTelephone',
            editable: true,
            width: 150,
        },
        {
            title: '客户要求到货时间',
            dataIndex: 'deliveryTime',
            key: 'deliveryTime',
            editable: true,
            width: 200,
        },
        {
            title: '卸货地点',
            dataIndex: 'customerAddr',
            key: 'customerAddr',
            editable: true,
            width: 200,
        },
        {
            title: '操作',
            dataIndex: 'action',
            key: 'action',
            render: (text: string, record: any) => {
                const editable = isEditing(record);
                return <Space
                >
                    {
                        editable ? (
                            <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                                save(record.index)
                            }}>保存</span>
                        ) :
                            <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                                edit(record)
                            }}>编辑</span>
                    }
                    <Popover
                        content={<ActionContent record={record} orderDetailList={orderDetailList} setDataSource={updateOrderDetail} />}
                        title="操作"

                        trigger="hover">
                        <span style={{ color: '#1890ff', cursor: 'pointer' }}>移动</span>
                    </Popover>

                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                        appendGood(record)
                    }}>追加货物</span>

                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                        showRemark(record)
                    }}>备注</span>

                    <Popconfirm
                        title="确定删除该客户吗？"
                        onConfirm={() => { deleteCustomer(record) }}
                        okText="确定"
                        cancelText="取消"
                    >
                        <span style={{ color: 'red', cursor: 'pointer' }}>删除</span>

                    </Popconfirm>
                </Space>
            }
        },
    ]
    const mergedColumns = parentColumns.map(col => {
        if (!col.editable) {
            return col;
        }
        return {
            ...col,
            onCell: (record: any) => {
                return {
                    record,
                    inputType: col.dataIndex.indexOf('Time') > -1 ? 'date' : 'text',
                    dataIndex: col.dataIndex,
                    title: col.title,
                    editing: isEditing(record),
                }
            }
        };
    });
    // 更新列表整体数据
    const upDateDataSource = (record: any, value: any, name: string) => {
        let new_data = orderDetailList.map((item: any) => {
            if (item.index === record.index) {
                return {
                    ...item,
                    [name]: value
                }
            } else {
                return {
                    ...item,
                }
            }
        })
        updateOrderDetail(new_data, 'orderDetailList')
    }
    const expandedRowRender = (parent: any) => {
        const goods = parent.goods
        const childColumns: any = [
            {
                title: '货物类型',
                dataIndex: 'typeOfGoods',
                key: 'typeOfGoods',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'typeOfGoods')
                            }} />
                            {!text && <div className={styles.requireMsg}>请输入货物类型</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '产品级别',
                dataIndex: 'productLevel',
                key: 'productLevel',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'productLevel')
                            }} />
                            {!text && <div className={styles.requireMsg}>请输入产品级别</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '数量',
                dataIndex: 'goodsNumber',
                key: 'goodsNumber',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <InputNumber
                                value={text}
                                min={0}
                                precision={2}
                                style={{ width: '100%' }}
                                onChange={(e) => {
                                    editChild(record, e, 'goodsNumber')
                                }} />
                            {text === 0 || text ? '' : <div className={styles.requireMsg}>请输入数量</div>}

                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '重量(KG)',
                dataIndex: 'goodsWeight',
                key: 'goodsWeight',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <InputNumber
                                value={Number(text)}
                                min={0}
                                precision={2}
                                style={{ width: '100%' }}

                                onChange={(e) => {
                                    editChild(record, e, 'goodsWeight')
                                }} />
                            {text === 0 || text ? '' : <div className={styles.requireMsg}>请输入重量</div>}

                        </>
                    }
                    return <span>{text}</span>
                }
            },
            {
                title: '操作',
                dataIndex: 'action',
                key: 'action',
                width: 100,
                render: (text: string, record: any) => {
                    return <MinusOutlined style={{ cursor: 'pointer' }} onClick={() => { deleteChild(record) }} />
                }
            },
        ]
        // 编辑货物信息
        const editChild = (child: any, val: string | boolean | number, name: string) => {
            if (name === 'isEdit' && !val) {
                const { typeOfGoods, productLevel, goodsNumber, goodsWeight } = child;
                if (!typeOfGoods || !productLevel || !goodsNumber || !goodsWeight) {
                    let new_goods = goods.map((item: any) => {
                        if (item.goodsId === child.goodsId) {
                            return {
                                ...item,
                                [name]: true
                            }
                        } else {
                            return {
                                ...item,
                            }
                        }
                    })
                    upDateDataSource(parent, new_goods, 'goods')

                } else {
                    let new_goods = goods.map((item: any) => {
                        if (item.goodsId === child.goodsId) {
                            return {
                                ...item,
                                [name]: false
                            }
                        } else {
                            return {
                                ...item,
                            }
                        }
                    })
                    upDateDataSource(parent, new_goods, 'goods')
                }
            } else {
                let new_goods = goods.map((item: any) => {
                    if (item.goodsId === child.goodsId) {
                        return {
                            ...item,
                            [name]: val
                        }
                    } else {
                        return {
                            ...item,
                        }
                    }
                })
                upDateDataSource(parent, new_goods, 'goods')
            }

        }
        const deleteChild = (child: any) => {
            let new_goods = goods.filter((it) => it.goodsId !== child.goodsId)
            upDateDataSource(parent, new_goods, 'goods')

        }
        return <Table
            style={{ width: '90%', margin: '8px 0 0 10%' }}
            columns={childColumns}
            dataSource={goods}
            onRow={record => {
                return {
                    onMouseEnter: event => {
                        editChild(record, true, 'isEdit')
                    }, // 鼠标移入行
                    onMouseLeave: event => {
                        editChild(record, false, 'isEdit')

                    },
                };
            }}
            pagination={false} />
    }
    const edit = (record: Partial<Item> & { key: React.Key }) => {
        form.setFieldsValue({
            ...record,
            salesmanOrderTime: getMomentDate(record.salesmanOrderTime),
            deliveryTime: getMomentDate(record.deliveryTime),
        });
        setEditingKey(record.index);
    };
    const save = async (key: React.Key) => {
        try {
            const row = (await form.validateFields()) as Item;

            const newData = [...orderDetailList];
            const index = newData.findIndex(item => key === item.index);
            if (index > -1) {
                const item = newData[index];
                newData.splice(index, 1, {
                    ...item,
                    ...row,
                    salesmanOrderTime: getFormatDate(row.salesmanOrderTime),
                    deliveryTime: getFormatDate(row.deliveryTime)
                });
                updateOrderDetail(newData, 'orderDetailList')
                setEditingKey('');
            } else {
                newData.push(row);
                updateOrderDetail(newData, 'orderDetailList')
                setEditingKey('');
            }
        } catch (errInfo) {
            console.log('Validate Failed:', errInfo);
        }
    };
    return (
        <>
            <Divider dashed style={{fontSize: '20px',fontWeight: 'bold'}}>客户-货物信息</Divider>

            <Form form={form} component={false}>
                <Table
                    className={styles.tableWarp}
                    components={{
                        body: {
                            cell: EditableCell,
                        },
                    }}
                    columns={mergedColumns}
                    rowKey='index'
                    defaultExpandAllRows
                    dataSource={orderDetailList}
                    expandable={{
                        expandedRowRender,
                        expandedRowKeys
                    }}
                    scroll={{ x: 1200 }}
                    pagination={false} />

            </Form>
        </>
    );
}


const ActionContent = (props: any) => {
    const { record, orderDetailList, setDataSource } = props;
    const { index } = record;
    return <Space>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { upDataList(record, orderDetailList, setDataSource) }}
        >上移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === orderDetailList.length - 1}
            onClick={() => { downDataList(record, orderDetailList, setDataSource) }}>下移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { topDataList(record, orderDetailList, setDataSource) }}>置顶</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === orderDetailList.length - 1}
            onClick={() => { bottomDataList(record, orderDetailList, setDataSource) }}>置底</Button>
    </Space>
}