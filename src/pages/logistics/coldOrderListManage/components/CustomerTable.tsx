/*
 * @fileTile: 客户-货物表格
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 13:56:48
 * @LastEditTime: 2022-07-25 14:45:07
 */

import React, { useEffect, useState } from 'react';
import { Table, Space, Popover, Button, Form, InputNumber, DatePicker, Input } from 'antd'
import { getMomentDate, getFormatDate } from '@/utils/utils'
import { PlusOutlined, MinusOutlined } from '@ant-design/icons';
import {upDataList} from './moveUtil'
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
        number: '8家门店，共8人',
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
        number: '无门店，共5人',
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
        number: '无门店，共5人',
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
    // 移动数据位置
    const updateDataList = (record: any, type: string) => {
        switch (type) {
            case 'up':
                upDataList(record,dataSource,setDataSource)
                break;
            case 'down':
                downDataList(record)
                break;
            default:
                break;
            case 'top':
                topDataList(record)
                break;
            case 'bottom':
                bottomDataList(record)
                break;
        }
    }
    // 上移
    // const upDataList = (record: any) => {
    //     const currentIndex = record.index
    //     let dataSourceCopy = dataSource;
    //     let index = null;
    //     dataSourceCopy.forEach((item: any, i) => {
    //         if (item.index === currentIndex) index = i;
    //     });
    //     if (index != null) {
    //         if (index === 0) {
    //             console.log('数据已置顶！');
    //         } else {
    //             let newCustomerData = [...dataSourceCopy];
    //             let downPoint = newCustomerData[index];
    //             let nowIndex = downPoint.index;
    //             // 索引调换
    //             downPoint.index = newCustomerData[index - 1].index;
    //             newCustomerData[index - 1].index = nowIndex;
    //             // 位置调换
    //             newCustomerData[index] = newCustomerData[index - 1];
    //             newCustomerData[index - 1] = downPoint;
    //             let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
    //             setDataSource(new_data)

    //         }
    //     }

    // }
    // 下移
    const downDataList = (record: any) => {
        const currentIndex = record.index
        let dataSourceCopy = dataSource;
        let index = null;
        dataSourceCopy.forEach((item: any, i) => {
            if (item.index === currentIndex) index = i;
        });
        if (index != null) {
            if (index === dataSourceCopy.length - 1) {
                console.log('数据置底')
            } else {
                let newCustomerData = [...dataSourceCopy];
                let downPoint = newCustomerData[index];
                let nowIndex = downPoint.index;
                // 索引调换
                downPoint.index = newCustomerData[index + 1].index;
                newCustomerData[index + 1].index = nowIndex;
                // 位置调换
                newCustomerData[index] = newCustomerData[index + 1];
                newCustomerData[index + 1] = downPoint;
                let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
                setDataSource(new_data)
            }
        }
    }
    // 置顶
    const topDataList = (record: any) => {
        let newData = dataSource.map((item: any) => {
            if (record.index === item.index) {
                return {
                    ...item,
                    index: 0
                }
            } else {
                return {
                    ...item,
                    index: item.index + 1
                }
            }
        })
        let new_data = newData.sort((a, b) => { return a.index - b.index })
        setDataSource(new_data)
    }
    // 置底
    const bottomDataList = (record: any) => {
        let newData = dataSource.map((item: any) => {
            if (record.index === item.index) {
                return {
                    ...item,
                    index: dataSource.length - 1
                }
            } else {
                return {
                    ...item,
                    index: item.index - 1
                }
            }
        })
        let new_data = newData.sort((a, b) => { return a.index - b.index })
        setDataSource(new_data)
    }
    // 追加货物
    const appendGood = (record: any) => {
        let goodObj = {
            key: '212121',
            jobTitle: '货物3',
            num: '1人',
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
    const parentColumns: any = [
        {
            title: '业务员',
            dataIndex: 'title',
            key: 'title',
            editable: true,
        },
        {
            title: '业务员联系方式',
            dataIndex: 'number',
            key: 'number',
            editable: true,
        },
        {
            title: '业务员下单时间',
            dataIndex: 'time',
            key: 'time',
            editable: true,
        },
        {
            title: '客户姓名',
            dataIndex: 'time',
            key: 'time',
            editable: true,
        },
        {
            title: '客户联系方式',
            dataIndex: 'time',
            key: 'time',
            editable: true,
        },
        {
            title: '客户要求到货时间',
            dataIndex: 'time',
            key: 'time',
            editable: true,
        },
        {
            title: '卸货地点',
            dataIndex: 'time',
            key: 'time',
            editable: true,
        },
        {
            title: '操作',
            dataIndex: 'action',
            key: 'action',
            render: (text: string, record: any) => {
                return <Space>
                    <Popover
                        content={<ActionContent record={record} dataSource={dataSource} updateDataList={updateDataList} />}
                        title="操作"
                       
                        trigger="hover">
                        <span style={{ color: '#1890ff', cursor: 'pointer' }}>移动</span>
                    </Popover>

                    <span style={{ color: '#1890ff', cursor: 'pointer' }} onClick={() => {
                        appendGood(record)
                    }}>追加货物</span>
                    <span style={{ color: 'red', cursor: 'pointer' }}>删除</span>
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
    const expandedRowRender = (record: any) => {
        const childData = record.childData
        const childColumns: any = [
            {
                title: '货物类型',
                dataIndex: 'jobTitle',
                key: 'jobTitle',
                width: 100,
                render: (text: string, record: any) => {
                    if (record.isEdit) {
                        return <Input value={text} onChange={(e) => {
                            editChild(record, e.target.value, 'jobTitle')
                        }} />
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
                        return <Input value={text} onChange={(e) => {
                            editChild(record, e.target.value, 'level')
                        }} />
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
                        return <InputNumber
                            value={text}
                            min={0}
                            precision={2}
                            onChange={(e) => {
                                editChild(record, e, 'num')
                            }} />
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
                        return <InputNumber
                            value={text}
                            min={0}
                            precision={2}
                            onChange={(e) => {
                                editChild(record, e, 'weight')
                            }} />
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
            upDateDataSource(record, new_childData, 'childData')
        }
        return <Table
            style={{ width: '90%', marginLeft: '10%' }}
            columns={childColumns}
            dataSource={childData}
            onRow={record => {
                return {
                    onMouseEnter: event => {
                        editChild(record, true, 'isEdit')
                    }, // 鼠标移入行
                    onMouseLeave: event => {
                        // saveChild(record.index)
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
        <Form form={form} component={false}>
            {
                dataSource.length &&
                <Table
                    components={{
                        body: {
                            cell: EditableCell,
                        },
                    }}
                    onRow={record => {
                        return {
                            onMouseEnter: event => {
                                edit(record)
                            }, // 鼠标移入行
                            onMouseLeave: event => {
                                save(record.index)
                            },
                        };
                    }}
                    columns={mergedColumns}
                    rowKey='index'
                    defaultExpandAllRows
                    dataSource={dataSource}
                    expandable={{
                        expandedRowRender
                    }}
                    pagination={false} />
            }

        </Form>
    );
}


const ActionContent = (props: any) => {
    const { record, dataSource, updateDataList } = props;
    const { index } = record;
    return <Space>
        <Button size='small' type='primary' disabled={index === 0} onClick={() => { updateDataList(record, 'up') }}>上移</Button>
        <Button size='small' type='primary' disabled={index === dataSource.length - 1} onClick={() => { updateDataList(record, 'down') }}>下移</Button>
        <Button size='small' type='primary' disabled={index === 0} onClick={() => { updateDataList(record, 'top') }}>置顶</Button>
        <Button size='small' type='primary' disabled={index === dataSource.length - 1} onClick={() => { updateDataList(record, 'bottom') }}>置底</Button>
    </Space>
}