/*
 * @fileTile: 大区部门选择树
 * @Description:
 * @Autor: zsf
 * @Date: 2022-04-14 08:50:49
 * @LastEditTime: 2022-07-14 08:48:46
 */
import React, { useState, useEffect } from 'react';
import { TreeSelect } from 'antd';
interface OrganizationTreeSelectProps {
  multiple?: boolean;
  showSearch?: boolean;
  placeholder?: string;
  onChange: (val: any) => void; //callback 返回选中数据
}

const OrganizationTreeSelect: React.FC<OrganizationTreeSelectProps> = (props) => {
  const { placeholder, multiple, showSearch, onChange } = props;
  const [selectValue, setSelectValue] = useState([]);
  const [treeData, setTreeData] = useState([]);

  useEffect(() => {
    getSelectFarm();
  }, []);
  const getSelectFarm = () => {
    const treeData = [
      {
        id: 101,
        label: '安徽物流中心',
        children: [
          {
            id: 103,
            label: '临泉调度A部门',
          },
          {
            id: 104,
            label: '临泉调度B部门',
          },
          {
            id: 105,
            label: '临泉调度C部门',
          },
          {
            id: 106,
            label: '临泉调度D部门',
          },
          {
            id: 107,
            label: '临泉调度E部门',
          },
        ],
      },{
        id: 102,
        label: '江苏物流中心',
        children: [
          {
            id: 108,
            label: '南京调度A部门',
          },
          {
            id: 109,
            label: '南京调度B部门',
          },
          {
            id: 110,
            label: '南京调度C部门',
          },
          {
            id: 111,
            label: '南京调度D部门',
          },
          {
            id: 112,
            label: '南京调度E部门',
          },
        ],
      },
    ];
    setTreeData(treeData);
  };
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
    placeholder: placeholder || '请选择大区部门',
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
export default OrganizationTreeSelect;
