/*
 * @fileTile: 定制级联选择器-可新增选项,指定选项请用newValue配置项
 * @Description: 该组件是对Cascader的二次封装,原则上支持原组件所有配置项,解决了原组件扩展菜单相关的bug,但部分项(open,showSearch,dropdownRender,value)因为封装而不可配置
 * @Autor: gcy
 * @Date: 2023-03-03 17:00:00
 * @LastEditTime: 2023-09-06 16:51:57
 */
import { PlusOutlined } from '@ant-design/icons';
import { Divider, Input, Button, Cascader } from 'antd';
import type { InputRef } from 'antd';
import React, { useState, useRef, useEffect } from 'react';
import type { CascaderProps, DefaultOptionType } from 'antd/lib/cascader';

type PropsOption = {
  addplaceholder?: string;
  newValue: any;
  isHiddenInput?: boolean;
  getOptions?: (data: any) => void;
};
// 处理option，递归构造valueMap
const valueMap = {};
function loops(list, parent?) {
  return (list || []).map(({ children, value, label }) => {
    const node = (valueMap[value] = {
      parent,
      value,
      label,
    });
    node.children = loops(children, node);
    return node;
  });
}
// 获取完整节点信息（包含父节点信息）
function getPath(val: any) {
  const path = [];
  let current = valueMap[val];
  while (current) {
    path.unshift({ value: current.value, label: current.label });
    current = current.parent;
  }
  return path;
}
// 清除对象数据
function clear(obj: any) {
  const keys = Object.keys(obj);
  const len = keys.length;
  for (let i = 0; i < len; i++) {
    delete obj[keys[i]];
  }
}
let isBlur = false;
const CustomCascader: React.FC<PropsOption & CascaderProps<DefaultOptionType>> = (props) => {
  const { addplaceholder, newValue, isHiddenInput, getOptions, ...rest } = props;
  const [items, setItems] = useState<any>(rest?.options);
  const [name, setName] = useState('');
  const [defaultVal, setDefaultVal] = useState<any>([]);
  const [cascOpen, setCascOpen] = useState(false);
  const inputRef = useRef<InputRef>(null);
  const cascaderRef = useRef<InputRef>(null);
  const onNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };
  useEffect(() => {
    setItems(rest?.options);
    loops(rest?.options);
    return () => {};
  }, [rest?.options]);
  useEffect(() => {
    if (newValue) {
      const hasProperty = items?.some((val: any) => val.value === '-1');
      if (newValue?.value === '-1' && !hasProperty) {
        let new_item = {};
        if (rest?.fieldNames) {
          new_item[rest?.fieldNames.label] = newValue?.label;
          new_item[rest?.fieldNames.value] = newValue?.value;
          new_item[rest?.fieldNames.children] = [];
        } else {
          new_item = { label: newValue?.label, value: newValue?.value, children: [] };
        }
        setItems([...items, new_item]);
        clear(valueMap);
        loops([...items, new_item]);
      }
      const option = getPath(newValue?.value);
      const val = option?.map((it) => it.value);
      getOptions?.(option);
      if (items && items.length) {
        setDefaultVal(val);
      }
    }
    return () => {};
  }, [items, newValue, rest?.fieldNames]);

  const addItem = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e?.preventDefault();
    const trimName = name?.trim();
    if (!trimName) return;
    let new_item = {};
    if (rest?.fieldNames) {
      new_item[rest?.fieldNames.label] = trimName;
      new_item[rest?.fieldNames.value] = Date.now() + '_add';
      new_item[rest?.fieldNames.children] = [];
    } else {
      new_item = { label: trimName, value: Date.now() + '_add', children: [] };
    }
    setName('');
    // 如果新增的是选中项，则不做新增操作
    if (newValue?.label == trimName) return;
    // 重复增加相同的选项，取最新的一次添加
    const filterArr = items.filter((val: { label: string }) => val.label !== trimName);
    setItems([...filterArr, new_item]);
    loops([new_item]);
  };
  const filter = (inputValue: string, path: DefaultOptionType[]) => {
    return path.some(
      (option) => (option.label as string).toLowerCase().indexOf(inputValue.toLowerCase()) > -1,
    );
  };
  const dropdownVisibleChange = (val: boolean) => {
    if (!(name && !isBlur)) setCascOpen(val);
    if (name && val) setName('');
    if (rest?.onDropdownVisibleChange) rest?.onDropdownVisibleChange(val);
  };
  const changeNode = (val: any, option: any) => {
    if (!val) setDefaultVal([]);
    if (rest?.onChange) rest?.onChange(val?.slice(-1).toString(), option);
  };
  return (
    <>
      <Cascader
        {...rest}
        ref={cascaderRef}
        open={cascOpen}
        value={defaultVal}
        onChange={(val: any, option: any) => changeNode(val, option)}
        onDropdownVisibleChange={(val: boolean) => dropdownVisibleChange(val)}
        showSearch={{ filter }}
        dropdownRender={(menu) => (
          <>
            {menu}
            <Divider style={{ display: isHiddenInput ? 'none' : 'block', margin: '8px 0' }} />
            <div
              style={{
                padding: '0 8px 4px',
                display: isHiddenInput ? 'none' : 'flex',
                justifyContent: 'space-between',
              }}
            >
              <Input
                style={{ flex: 1, width: '100%' }}
                placeholder={addplaceholder || '请输入'}
                ref={inputRef}
                allowClear={true}
                value={name}
                onBlur={() => (isBlur = true)}
                onFocus={() => (isBlur = false)}
                onChange={onNameChange}
              />
              <Button
                type="primary"
                style={{ marginLeft: 10 }}
                icon={<PlusOutlined />}
                onClick={addItem}
              >
                添加选项
              </Button>
            </div>
          </>
        )}
        options={items}
      />
    </>
  );
};

export default CustomCascader;
