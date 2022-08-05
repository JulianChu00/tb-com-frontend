import React, { useEffect, useState } from 'react';
import { Table, Space, Popover, Button, Divider, Modal, Form, InputNumber, DatePicker, Input, Popconfirm } from 'antd'
import { getMomentDate, getFormatDate, randomString, objectValueAllEmpty } from '@/utils/utils'
import { MinusSquareOutlined } from '@ant-design/icons';
import styles from '../dispatch.less'
import { upDataList, downDataList, topDataList, bottomDataList } from './moveUtil'
import moment from 'moment';


const originData = [];

for (let i = 0; i < 100; i++) {
    originData.push({
        key: i.toString(),
        name: `Edrward ${i}`,
        age: 32,
        address: `London Park no. ${i}`,
    });
}
interface Item {
    salesman: string,
    salesmanTelephone: string,
    orderTime: string,
    customeName: string,
    customerTelephone: string,
    deliveryTime: string,
    customerAddr: string,
    index: number
    orderGoodsList: [];
}

// 校验联系方式
// const checkContact = (rule: any, value: string, callback: any) => {
//     let regExp1 = /^1(3|4|5|6|7|8|9)\d{9}$/;
//     let regExp2 = /^\d{3}-\d{7,8}|\d{4}-\d{7,8}$/
//     if (!value || regExp1.test(value) || regExp2.test(value)) {
//         callback()
//     } else {
//         callback("手机号或座机")
//     }
// }

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'date' | 'text';
    record: Item;
    index: number;
    children: React.ReactNode;
    handleChange: (record: any, name: string, value: string) => void;
}

const EditableCell: React.FC<EditableCellProps> = ({
    editing,
    dataIndex,
    title,
    inputType,
    record,
    index,
    children,
    handleChange,
    ...restProps
}) => {
    const inputNode = inputType === 'date' ? <DatePicker format='YYYY-MM-DD HH:mm' showTime allowClear={false} onChange={(date, dateString) => { handleChange(record, dataIndex, dateString) }} /> : <Input onChange={(e) => { handleChange(record, dataIndex, e.target.value) }} />;
    const telReg = /^1(3|4|5|6|7|8|9)\d{9}$/;
    return (
        <td {...restProps}>
            {editing ? (
                dataIndex === 'salesmanContact' || dataIndex === 'customerTelephone' ?
                    <Form.Item
                        name={dataIndex}
                        validateStatus={!record[dataIndex] || !telReg.test(record[dataIndex]) ? "error" : ''}
                        help={!record[dataIndex] || !telReg.test(record[dataIndex]) ? "必填且格式正确" : ''}
                        style={{
                            margin: 0,
                        }}
                    // rules={[
                    //     {
                    //         required: true,
                    //         message: `必填!`,
                    //     },
                    //     {
                    //         validator: checkContact,
                    //         message: '手机号或者座机'

                    //     }

                    // ]}

                    >
                        {inputNode}
                    </Form.Item> :
                    <Form.Item
                        name={dataIndex}
                        style={{
                            margin: 0,
                        }}
                        validateStatus={!record[dataIndex] ? "error" : ''}
                        help={!record[dataIndex] ? "必填" : ''}
                    // rules={[
                    //     {
                    //         required: true,
                    //         message: `必填!`,
                    //     },
                    // ]}

                    >
                        {inputNode}
                    </Form.Item>
            ) : (
                children
            )}
        </td>
    );
};

const App = (props: any) => {
    const { salesOrderList, updateOrderDetail, editingKeyArr, setEditingKeyArr, editable } = props;
    const [expandedRowKeys, setExpandedRowKeys] = useState([])//展开行
    const map = new Map();

    const handleChange = (record: any, name: string, value: string) => {
        const new_data = salesOrderList.map((it) => {
            if (it.id === record.id) {
                return {
                    ...it,
                    [name]: value
                }
            } else {
                return {
                    ...it
                }
            }
        })
        updateOrderDetail(new_data, 'salesOrderList')
    }
    const isEditing = (record: Item) => editingKeyArr.includes(record.index);
    useEffect(() => {
        let new_salesOrderList = salesOrderList.map((it: any, index: number) => {
            const orderGoodsList = it.orderGoodsList
            return {
                ...it,
                index,
                orderGoodsList: orderGoodsList.map((child: any) => {
                    const { goodsType, productLevel, goodsNumber, goodsAvgWeight } = child;
                    if (!goodsType || !productLevel || !goodsNumber || !goodsAvgWeight) {
                        return {
                            ...child,
                            isEdit: true
                        }
                    } else {
                        return {
                            ...child,
                        }
                    }
                })
            }
        })
        let expandedRowKeys = new_salesOrderList.map((it: Item) => it.id)
        let new_data = new_salesOrderList.sort((a, b) => { return a.index - b.index })
        setExpandedRowKeys(expandedRowKeys)
        updateOrderDetail(new_data, 'salesOrderList')
    }, [])


    const edit = (record) => {
        map.get(`form_${record.id}`).setFieldsValue({
            name: '',
            age: '',
            address: '',
            ...record,
            orderTime: getMomentDate(record.orderTime),
            deliveryTime: getMomentDate(record.deliveryTime),

        });
        setEditingKeyArr(Array.from(new Set([...editingKeyArr, record.index])));
    };
    salesOrderList.forEach(async (itemNode) => {
        const [form] = Form.useForm();
        map.set(`form_${itemNode.id}`, form);
    });
    const save = async (key: React.Key) => {
        const row = (map.get(`form_${key}`).getFieldsValue());
        if (!objectValueAllEmpty(row)) return;
        try {
            const newData = [...salesOrderList];
            const index = newData.findIndex(item => key === item.id);
            if (index > -1) {
                const item = newData[index];
                newData.splice(index, 1, {
                    ...item,
                    ...row,
                    orderTime: moment(row.orderTime).format('YYYY-MM-DD HH:mm'),
                    deliveryTime: moment(row.deliveryTime).format('YYYY-MM-DD HH:mm')
                });
                updateOrderDetail(newData, 'salesOrderList')
                setEditingKeyArr(editingKeyArr.filter((val: any) => val !== index));
            } else {
                newData.push(row);
                updateOrderDetail(newData, 'salesOrderList')
                setEditingKeyArr(editingKeyArr.filter((val: any) => val !== index));
            }
        } catch (errInfo) {
            console.log('Validate Failed:', errInfo);
        }
    };
    // 备注
    const showRemark = (record: any) => {
        Modal.info({
            title: '备注',
            content: (
                <div>
                    {record.remark}
                </div>
            ),
            onOk() { },
        });
    }

    // 追加货物
    const appendGood = (record: any) => {
        let goodObj = {
            id: moment().endOf('day').valueOf(),
            goodsType: '',
            productLevel: '',
            goodsNumber: '',
            goodsAvgWeight: '',
            isEdit: true,

        }
        let newData = salesOrderList.map((item: any) => {
            if (record.id === item.id) {
                return {
                    ...item,
                    orderGoodsList: [...item.orderGoodsList, goodObj]
                }
            } else {
                return {
                    ...item,
                }
            }
        })
        let new_data = newData.sort((a, b) => { return a.index - b.index })
        updateOrderDetail(new_data, 'salesOrderList')

    }
    // 删除客户
    const deleteCustomer = (record: any) => {
        let filterData = salesOrderList.filter((it: any) => it.id !== record.id)
        let new_data = filterData.map((item, index) => {
            return {
                ...item,
                index
            }
        })
        updateOrderDetail(new_data, 'salesOrderList')

    }


    const parentColumns: any = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            editable: false,
            width: '5%',
            className: 'deepGray',
            align: 'center',
            render: (text: number) => {
                return <span>{text + 1}</span>
            }
        },
        {
            title: '销售单号',
            dataIndex: 'salesOrderNo',
            key: 'salesOrderNo',
            editable: false,
            className: 'deepGray',
            width: '16%',
            align: 'center',

        },
        {
            title: '业务员',
            dataIndex: 'salesman',
            key: 'salesman',
            editable: true,
            className: 'deepGray',
            width: '7%',
            align: 'center',

        },
        {
            title: '业务员联系方式',
            dataIndex: 'salesmanContact',
            key: 'salesmanContact',
            editable: true,
            className: 'deepGray',
            width: '8%',
            align: 'center',

        },
        {
            title: '业务员下单时间',
            dataIndex: 'orderTime',
            key: 'orderTime',
            editable: true,
            className: 'deepGray',
            width: '12%',
            align: 'center',

        },
        {
            title: '客户姓名',
            dataIndex: 'customerName',
            key: 'customerName',
            editable: true,
            className: 'deepGray',
            width: '8%',
            align: 'center',

        },
        {
            title: '客户联系方式',
            dataIndex: 'customerTelephone',
            key: 'customerTelephone',
            editable: true,
            className: 'deepGray',
            width: '8%',
            align: 'center',

        },
        {
            title: '客户要求到货时间',
            dataIndex: 'deliveryTime',
            key: 'deliveryTime',
            editable: true,
            className: 'deepGray',
            width: '10%',
            align: 'center',

        },
        {
            title: '卸货地点',
            dataIndex: 'customerAddr',
            key: 'customerAddr',
            editable: true,
            className: 'deepGray',
            width: '12%',
            align: 'center',

        },
        {
            title: '操作',
            dataIndex: 'action',
            key: 'action',
            align: 'center',
            className: 'deepGray',
            width: '16%',

            render: (text: string, record: any) => {
                const isEditable = isEditing(record);
                return <Space
                >
                    {editable ?
                        <>
                            {
                                isEditable ? (
                                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                                        save(record.id)
                                    }}>保存</span>
                                ) :
                                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                                        edit(record)
                                    }}>编辑</span>
                            }
                            <Popover
                                content={<ActionContent record={record} salesOrderList={salesOrderList} setDataSource={updateOrderDetail} />}
                                title="操作"

                                trigger="hover">
                                <span style={{ color: '#1890ff', cursor: 'pointer' }}>移动</span>
                            </Popover>

                            <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                                appendGood(record)
                            }}>追加货物</span>
                        </> : ''
                    }

                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                        showRemark(record)
                    }}>备注</span>

                    {editable ? <Popconfirm
                        title="确定删除该客户吗？"
                        onConfirm={() => { deleteCustomer(record) }}
                        okText="确定"
                        cancelText="取消"
                    >
                        <span style={{ color: 'red', cursor: 'pointer' }}>删除</span>

                    </Popconfirm> : ''}
                </Space>
            }
        },
    ]

    const mergedColumns = parentColumns.map((col) => {
        if (!col.editable) {
            return col;
        }

        return {
            ...col,
            onCell: (record: Item) => ({
                record,
                inputType: col.dataIndex.indexOf('Time') > -1 ? 'date' : 'text',
                dataIndex: col.dataIndex,
                title: col.title,
                editing: isEditing(record),
                handleChange: handleChange
            }),
        };
    });
    const expandedRowRender = (parent: any) => {
        const orderGoodsList = parent.orderGoodsList
        const childColumns: any = [
            {
                title: '',
                dataIndex: 'a',
                key: 'a',
                width: '5%',
                align: 'center',

            },

            {
                title: '货物类型',
                dataIndex: 'goodsType',
                key: 'goodsType',
                width: '16%',
                align: 'center',

                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'goodsType')
                            }} />
                            {!text && <div className={styles.requireMsg}>必填</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '产品级别',
                dataIndex: 'productLevel',
                key: 'productLevel',
                width: '7%',
                align: 'center',

                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'productLevel')
                            }} />
                            {!text && <div className={styles.requireMsg}>必填</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '数量',
                dataIndex: 'goodsNumber',
                key: 'goodsNumber',
                width: '8%',
                align: 'center',

                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <InputNumber
                                value={Number(text)}
                                min={0}
                                style={{ width: '100%' }}
                                precision={0}
                                onChange={(e) => {
                                    editChild(record, Math.floor(e), 'goodsNumber')
                                }} />
                            {Number(text) === 0 || text ? '' : <div className={styles.requireMsg}>必填</div>}

                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '重量(KG)',
                dataIndex: 'goodsAvgWeight',
                key: 'goodsAvgWeight',
                width: '12%',
                align: 'center',

                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <InputNumber
                                value={Number(text)}
                                min={0}
                                style={{ width: '100%' }}
                                precision={2}
                                // formatter={limitDecimals}
                                // parser={limitDecimals}
                                onChange={(e) => {
                                    editChild(record, Number(e.toFixed(2)), 'goodsAvgWeight')
                                }} />
                            {Number(text) === 0 || text ? '' : <div className={styles.requireMsg}>必填</div>}

                        </>
                    }
                    return <span>{text}</span>
                }
            },
            {
                title: '操作',
                dataIndex: 'action',
                key: 'action',
                width: '8%',
                align: 'center',

                render: (text: string, record: any) => {
                    if (!editable) return '-'
                    return <Popconfirm
                        title={orderGoodsList.length === 1 ? "只有一个货物啦，确定删除吗？" : '确定删除该货物吗？'}
                        onConfirm={() => { deleteChild(record) }}
                        okText="确定"
                        cancelText="取消"
                    >
                        <MinusSquareOutlined
                            style={{ cursor: 'pointer', color: 'red' }}
                        />
                    </Popconfirm>
                }
            },
            {
                title: '',
                dataIndex: 'c',
                key: 'c',
                width: '8%',
                align: 'center',

            },
            {
                title: '',
                dataIndex: 'd',
                key: 'd',
                width: '10%',
                align: 'center',

            }, {
                title: '',
                dataIndex: 'e',
                key: 'e',
                width: '12%',
                align: 'center',

            },
            {
                title: '',
                dataIndex: 'f',
                key: 'f',
                width: '16%',
                align: 'center',

            },
        ]
        // // 编辑货物信息
        // const editChild = (child: any, val: string | boolean | number, name: string) => {
        //     if (name === 'isEdit' && !val) {
        //         const { goodsType, productLevel, goodsNumber, goodsAvgWeight } = child;
        //         if (!goodsType || !productLevel || !goodsNumber || !goodsAvgWeight) {
        //             let new_ordergoodslist = orderGoodsList.map((item: any) => {
        //                 if (item.id === child.id) {
        //                     return {
        //                         ...item,
        //                         [name]: true
        //                     }
        //                 } else {
        //                     return {
        //                         ...item,
        //                     }
        //                 }
        //             })
        //             upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList')

        //         } else {
        //             let new_ordergoodslist = orderGoodsList.map((item: any) => {
        //                 if (item.id === child.id) {
        //                     return {
        //                         ...item,
        //                         [name]: false
        //                     }
        //                 } else {
        //                     return {
        //                         ...item,
        //                     }
        //                 }
        //             })
        //             upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList')
        //         }
        //     } else {
        //         let new_ordergoodslist = orderGoodsList.map((item: any) => {
        //             if (item.id === child.id) {
        //                 return {
        //                     ...item,
        //                     [name]: val
        //                 }
        //             } else {
        //                 return {
        //                     ...item,
        //                 }
        //             }
        //         })
        //         upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList')
        //     }

        // }
        const deleteChild = (child: any) => {
            let new_ordergoodslist = orderGoodsList.filter((it) => it.id !== child.id)
            upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList')

        }
        const limitDecimals = (value: string | number): string => {
            const reg = /^(\-)*(\d+)\.(\d\d).*$/;
            if (typeof value === 'string') {
                return !isNaN(Number(value)) ? value.replace(reg, '$1$2.$3') : ''
            } else if (typeof value === 'number') {
                return !isNaN(value) ? String(value).replace(reg, '$1$2.$3') : ''
            } else {
                return ''
            }
        };
        // 鼠标移入/移出
        const mouseEvent = (row: any, type: string) => {
            const new_ordergoodslist = orderGoodsList.map((item: any) => {
                const editFlag = !!(
                    !item.goodsType ||
                    !item.productLevel ||
                    !item.goodsNumber ||
                    !item.goodsAvgWeight
                );
                return {
                    ...item,
                    isEdit: type == 'mouseLeave' ? editFlag : !!(item.id === row.id || editFlag),
                };
            });
            upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList');
        };
        // 编辑货物信息
        const editChild = (child: any, val: string | boolean | number, name: string) => {
            let new_ordergoodslist = orderGoodsList.map((item: any) => {
                if (item.id === child.id) {
                    return {
                        ...item,
                        [name]: val,
                        isEdit: true,
                    };
                } else if (
                    !item.goodsType ||
                    !item.productLevel ||
                    !item.goodsNumber ||
                    !item.goodsAvgWeight
                ) {
                    return {
                        ...item,
                        isEdit: true,
                    };
                } else {
                    return {
                        ...item,
                        isEdit: false,
                    };
                }
            });
            upDateDataSource(parent, new_ordergoodslist, 'orderGoodsList');
        };

        // 更新列表整体数据
        const upDateDataSource = (record: any, value: any, name: string) => {
            let new_data = salesOrderList.map((item: any) => {
                if (item.id === record.id) {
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
            updateOrderDetail(new_data, 'salesOrderList')
        }

        return <Table
            columns={childColumns}
            dataSource={orderGoodsList}
            rowKey='id'
            bordered
            tableLayout='fixed'
            onRow={record => {
                return {
                    onMouseEnter: (event) => {
                        if (!editable) return;
                        mouseEvent(record, 'mouseEnter');
                    }, // 鼠标移入行
                    onMouseLeave: (event) => {
                        if (!editable) return;
                        mouseEvent(record, 'mouseLeave');
                    },
                };
            }}
            pagination={false} />
    }
    return (
        <>
            <Divider dashed style={{ fontSize: '20px', fontWeight: 'bold' }}>客户-货物信息</Divider>
            {
                salesOrderList.map((list: any) => {
                    return <Form form={map.get(`form_${list.id}`)} component={false} key={list.id} initialValues={{
                        name: '',
                        age: '',
                        address: '',
                        ...list,
                        orderTime: getMomentDate(list.orderTime),
                        deliveryTime: getMomentDate(list.deliveryTime),

                    }}>
                        <Table
                            className={styles.tableWarp}
                            components={{
                                body: {
                                    cell: EditableCell,
                                },
                            }}
                            tableLayout='fixed'
                            columns={mergedColumns}
                            rowKey='id'
                            bordered
                            defaultExpandAllRows
                            dataSource={[list]}
                            expandable={{
                                expandedRowRender,
                                expandedRowKeys,
                                onExpand: (expanded: boolean, record: any) => {
                                    if (expanded) {
                                        let new_expandedRowKeys = [...expandedRowKeys, record.id]
                                        setExpandedRowKeys(new_expandedRowKeys)
                                    } else {
                                        let new_expandedRowKeys = expandedRowKeys.filter((it) => it !== record.id)
                                        setExpandedRowKeys(new_expandedRowKeys)

                                    }
                                }
                            }}
                            // scroll={{ x: 1200 }}
                            pagination={false} />

                    </Form>
                })
            }

        </>

    );
};

export default App;
const ActionContent = (props: any) => {
    const { record, salesOrderList, setDataSource } = props;
    const { index } = record;
    return <Space>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { upDataList(record, salesOrderList, setDataSource) }}
        >上移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === salesOrderList.length - 1}
            onClick={() => { downDataList(record, salesOrderList, setDataSource) }}>下移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { topDataList(record, salesOrderList, setDataSource) }}>置顶</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === salesOrderList.length - 1}
            onClick={() => { bottomDataList(record, salesOrderList, setDataSource) }}>置底</Button>
    </Space>
}
