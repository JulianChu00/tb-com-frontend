/*
 * @fileTile: 大区部门选择树
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-04-14 08:50:49
 * @LastEditTime: 2022-07-14 08:48:46
 */
import React, { useState, useEffect } from 'react'
import { TreeSelect } from 'antd';
interface OrganizationTreeSelectProps {
    multiple?: boolean,
    showSearch?: boolean,
    placeholder?: string,
    onChange: (val: any) => void //callback 返回选中数据
}

const OrganizationTreeSelect: React.FC<OrganizationTreeSelectProps> = (props) => {

    const { placeholder, multiple, showSearch, onChange } = props;
    const [selectValue, setSelectValue] = useState([])
    const [treeData, setTreeData] = useState([])


    useEffect(() => {
        getSelectFarm()
    }, [])
    const getSelectFarm = () => {
        const treeData = [
            {
                FarmName: 'Node1',
                Id: '0-0',
                name: '111',
                Children: [
                    {
                        FarmName: 'Child1',
                        Id: '0-0-1',
                        name: '222',

                    },
                    {
                        FarmName: 'Child2',
                        Id: '0-0-2',
                        name: '33',

                    },
                ],
            },
            {
                FarmName: 'Node2',
                Id: '0-1',
                name: '444',

            },
        ];
        setTreeData(treeData)
    }
    const handleSearch = (val: string) => {
        // console.log(val, 'search')
    }
    const handleChange = (value: any, label: string, extra: any) => {
        const { allCheckedNodes } = extra

        setSelectValue(value)
        const newValue = allCheckedNodes.map((it: any) => {
            return it.props || it.node.props
        })
        console.log(newValue, 'newValue')
        // 返回选中数据的完整信息
        // onChange(newValue)
    }

    const tProps = {
        treeData:treeData,
        value: selectValue,
        allowClear:true,
        multiple: multiple || false,
        showSearch: showSearch || false,
        placeholder: placeholder || '请选择大区部门',
        fieldNames: {
            label: 'FarmName', value: 'Id', children: 'Children'
        },
        
        onChange: handleChange,
        onSearch: handleSearch,
        // 过滤（用在showSearch:true）
        filterTreeNode: (inputValue: string, treeNode: any) => {
            const { FarmName } = treeNode
            return FarmName.indexOf(inputValue) > -1
        },
        style: {
            width: '100%',
            cursor: 'pointer',
            marginBottom: 8
        }
    };

    return (
        <TreeSelect {...tProps} />

    )
}
export default OrganizationTreeSelect