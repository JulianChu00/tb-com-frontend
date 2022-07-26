/*
 * @fileTile: 客户-货物表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 13:56:48
 * @LastEditTime: 2022-07-26 14:13:07
 */

import React, { useEffect, useState } from 'react';
import { Table, Space, Popover, Button, Divider, Form, InputNumber, DatePicker, Input, Popconfirm } from 'antd'
import { getMomentDate, getFormatDate } from '@/utils/utils'
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import styles from '../dispatch.less'
import { upDataList, downDataList, topDataList, bottomDataList } from './moveUtil'
interface Item {
    key: string;
    time: string;
    title: string;
    index: number;
    number: number;
    childData: [];
}

const data: any = [
    {
        key: '1',
        index: 0,
        title: '业务员1',
        number: '15656238475',
        time: '2022-09-23 23:22:12',
        isEdit: false,
        childData: [
            {
                key: '1.1',
                jobTitle: '货物1',
                num: 5656,
            },
            {
                key: '1.2',
                jobTitle: '货物2',
                num: 565,
            },
        ]
    },
    {
        key: '3',
        index: 2,
        title: '业务员3',
        number: '15656238475',
        time: '2022-09-23 23:22:12',
        isEdit: false,
        childData: [
            {
                key: '2.1',
                jobTitle: '货物3',
                num: 343,
                isEdit: false,

            },
            {
                key: '2.2',
                jobTitle: '货物4',
                num: 545,
                isEdit: false,

            },
        ]
    },
    {
        key: '2',
        index: 1,
        title: '业务员2',
        number: '15656238475',
        time: '2022-09-23 23:22:12',
        isEdit: false,
        childData: [
            {
                key: '2.1',
                jobTitle: '货物3',
                num: 12,
                isEdit: false,

            },
            {
                key: '2.2',
                jobTitle: '货物4',
                num: 222,
                isEdit: false,

            },
        ]
    },

]
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'date' | 'text';
    record: Item;
    index: number;
    children: React.ReactNode;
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
                <Form.Item
                    name={dataIndex}
                    style={{ margin: 0 }}
                    rules={[
                        {
                            required: true,
                            message: `请输入 ${title}!`,
                        },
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

export default function Index() {
    const [dataSource, setDataSource] = useState<Item[]>([])
    const [form] = Form.useForm();
    const [editingKey, setEditingKey] = useState();

    const isEditing = (record: Item) => record.index === editingKey;
    useEffect(() => {
        let new_data = data.sort((a, b) => { return a.index - b.index })
        setDataSource(new_data)

    }, [])


    // 追加货物
    const appendGood = (record: any) => {
        let goodObj = {
            key: '212121',
            jobTitle: '',
            num: '',
            isEdit: true,

        }
        let newData = dataSource.map((item: any) => {
            if (record.index === item.index) {
                return {
                    ...item,
                    childData: [...item.childData, goodObj]
                }
            } else {
                return {
                    ...item,
                }
            }
        })
        let new_data = newData.sort((a, b) => { return a.index - b.index })
        setDataSource(new_data)
    }
    // 删除客户
    const deleteCustomer = (record: any) => {
        let filterData = dataSource.filter((it: any) => it.index !== record.index)
        let new_data = filterData.map((item, index) => {
            return {
                ...item,
                index
            }
        })
        setDataSource(new_data)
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
            dataIndex: 'title',
            key: 'title',
            editable: true,
            width: 100,
        },
        {
            title: '业务员联系方式',
            dataIndex: 'number',
            key: 'number',
            editable: true,
            width: 200,
        },
        {
            title: '业务员下单时间',
            dataIndex: 'time',
            key: 'time',
            editable: true,
            width: 200,
        },
        {
            title: '客户姓名',
            dataIndex: 'time',
            key: 'time',
            editable: true,
            width: 200,
        },
        {
            title: '客户联系方式',
            dataIndex: 'time',
            key: 'time',
            editable: true,
            width: 200,
        },
        {
            title: '客户要求到货时间',
            dataIndex: 'time',
            key: 'time',
            editable: true,
            width: 200,
        },
        {
            title: '卸货地点',
            dataIndex: 'time',
            key: 'time',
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
                        content={<ActionContent record={record} dataSource={dataSource} setDataSource={setDataSource} />}
                        title="操作"

                        trigger="hover">
                        <span style={{ color: '#1890ff', cursor: 'pointer' }}>移动</span>
                    </Popover>

                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                        appendGood(record)
                    }}>追加货物</span>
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
                    inputType: col.dataIndex === 'time' ? 'date' : 'text',
                    dataIndex: col.dataIndex,
                    title: col.title,
                    editing: isEditing(record),
                }
            }
        };
    });
    // 更新列表整体数据
    const upDateDataSource = (record: any, value: any, name: string) => {
        let new_data = dataSource.map((item: any) => {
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
        setDataSource(new_data)
    }
    const expandedRowRender = (parent: any) => {
        const childData = parent.childData
        const childColumns: any = [
            {
                title: '货物类型',
                dataIndex: 'jobTitle',
                key: 'jobTitle',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'jobTitle')
                            }} />
                            {!text &&<div className={styles.requireMsg}>请输入货物类型</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '产品级别',
                dataIndex: 'level',
                key: 'level',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <>
                            <Input value={text} onChange={(e) => {
                                editChild(record, e.target.value, 'level')
                            }} />
                            {!text&&<div className={styles.requireMsg}>请输入产品级别</div>}
                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '数量',
                dataIndex: 'num',
                key: 'num',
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
                                    editChild(record, e, 'num')
                                }} />
                           {!text&& <div className={styles.requireMsg}>请输入数量</div>}

                        </>
                    }
                    return <span>{text}</span>
                }

            },
            {
                title: '重量(KG)',
                dataIndex: 'weight',
                key: 'weight',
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
                                    editChild(record, e, 'weight')
                                }} />
                            {!text&&<div className={styles.requireMsg}>请输入重量</div>}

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
            let new_childData = childData.map((item: any) => {
                if (item.key === child.key) {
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
            upDateDataSource(parent, new_childData, 'childData')
        }
        const deleteChild = (child: any) => {
            let new_childData = childData.filter((it) => it.key !== child.key)
            upDateDataSource(parent, new_childData, 'childData')

        }
        return <Table
            style={{ width: '90%', margin: '8px 0 0 10%' }}
            columns={childColumns}
            dataSource={childData}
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
            time: getMomentDate(record.time)
        });
        setEditingKey(record.index);
    };
    const save = async (key: React.Key) => {
        try {
            const row = (await form.validateFields()) as Item;

            const newData = [...dataSource];
            const index = newData.findIndex(item => key === item.index);
            if (index > -1) {
                const item = newData[index];
                newData.splice(index, 1, {
                    ...item,
                    ...row,
                    time: getFormatDate(row.time)
                });
                setDataSource(newData);
                setEditingKey('');
            } else {
                newData.push(row);
                setDataSource(newData);
                setEditingKey('');
            }
        } catch (errInfo) {
            console.log('Validate Failed:', errInfo);
        }
    };
    return (
        <>
            <Divider dashed>客户-货物信息</Divider>

            <Form form={form} component={false}>
                {
                    dataSource.length &&
                    <Table
                        className={styles.tableWarp}
                        components={{
                            body: {
                                cell: EditableCell,
                            },
                        }}
                        // onRow={record => {
                        //     return {
                        //         onMouseEnter: event => {
                        //             edit(record)
                        //         }, // 鼠标移入行
                        //         onMouseLeave: event => {
                        //             save(record.index)
                        //         },
                        //     };
                        // }}
                        columns={mergedColumns}
                        rowKey='index'
                        defaultExpandAllRows
                        dataSource={dataSource}
                        expandable={{
                            expandedRowRender
                        }}
                        scroll={{ x: 1200 }}
                        pagination={false} />
                }

            </Form>
        </>
    );
}


const ActionContent = (props: any) => {
    const { record, dataSource, setDataSource } = props;
    const { index } = record;
    return <Space>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { upDataList(record, dataSource, setDataSource) }}
        >上移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === dataSource.length - 1}
            onClick={() => { downDataList(record, dataSource, setDataSource) }}>下移</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === 0}
            onClick={() => { topDataList(record, dataSource, setDataSource) }}>置顶</Button>
        <Button
            size='small'
            type='primary'
            disabled={index === dataSource.length - 1}
            onClick={() => { bottomDataList(record, dataSource, setDataSource) }}>置底</Button>
    </Space>
}