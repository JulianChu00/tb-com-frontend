/*
 * @fileTile: 用户部门下拉选择树
 * @Description:
 * @Autor: zsf
 * @Date: 2022-04-14 08:50:49
 * @LastEditTime: 2022-07-14 08:48:46
 */
import React, { useState, useEffect } from 'react';
import { TreeSelect } from 'antd';
import { treeSelectList } from '@/services/System';
interface UserTreeSelectProps {
    multiple?: boolean;
    showSearch?: boolean;
    placeholder?: string;
    onChange: (val: any) => void; //callback 返回选中数据
}

const UserTreeSelect: React.FC<UserTreeSelectProps> = (props) => {
    const { placeholder, multiple, showSearch, onChange } = props;
    const [selectValue, setSelectValue] = useState([]);
    const [treeData, setTreeData] = useState([]);

    const getSelectFarm = async () => {
        const { data } = await treeSelectList({})
        setTreeData(data);
    };
    useEffect(() => {
        getSelectFarm();
    }, []);
    const handleSearch = (val: string) => {
        // console.log(val, 'search')
    };
    const handleChange = (value: any, label: string, extra: any) => {
        const { allCheckedNodes } = extra;

        setSelectValue(value);
        const newValue = allCheckedNodes.map((it: any) => {
            return it.props || it.node.props;
        });
        console.log(newValue, 'newValue');
        // 返回选中数据的完整信息
        onChange(newValue);
    };

    const tProps = {
        treeData: treeData,
        value: selectValue,
        allowClear: true,
        multiple: multiple || false,
        showSearch: showSearch || false,
        placeholder: placeholder || '请选择用户的部门',
        fieldNames: {
            label: 'label',
            value: 'id',
            children: 'children',
        },

        onChange: handleChange,
        onSearch: handleSearch,
        // 过滤（用在showSearch:true）
        filterTreeNode: (inputValue: string, treeNode: any) => {
            const { label } = treeNode;
            return label.indexOf(inputValue) > -1;
        },
        style: {
            width: '100%',
            cursor: 'pointer',
            marginBottom: 8,
        },
    };

    return <TreeSelect {...tProps} />;
};
export default UserTreeSelect;
