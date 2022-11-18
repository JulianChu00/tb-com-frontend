import { Tree, Select, Spin } from 'antd';
// import type { SelectProps } from 'antd';
import debounce from 'lodash/debounce';
import type { DataNode, TreeProps } from 'antd/es/tree';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import style from './style.less';
import { getTree, fuzzyQueryCompany } from '@/services/Logistics';
import { flatTree } from '@/utils/utils';
import Bus from '@/utils/event'; // eventBus

function DebounceSelect({ fetchOptions, debounceTimeout = 800, ...props }) {
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);
  const debounceFetcher = useMemo(() => {
    const loadOptions = (value) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);
      fetchOptions(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          return;
        }
        setOptions(newOptions);
        setFetching(false);
      });
    };

    return debounce(loadOptions, debounceTimeout);
  }, [fetchOptions, debounceTimeout]);
  return (
    <Select
      labelInValue
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={fetching ? <Spin size="small" /> : null}
      {...props}
      options={options}
      className={style.select}
      fieldNames={{ label: 'depName', value: 'depId' }}
    />
  );
}
interface UserValue {
  depName: string;
  depId: string;
}
const App: React.FC = () => {
  const [treeData, setTreeData] = useState<DataNode[]>([]);
  const [flatData, setFlatData] = useState<DataNode[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [autoExpandParent, setAutoExpandParent] = useState(true);

  const handleChange = (value: string[]) => {
    const selected: any = [];
    flatData.forEach((item) => {
      value.forEach((v) => {
        if (item.label.indexOf(v.label) > -1) {
          selected.push(item);
        }
      });
    });
    const allKeys = selected.map((item: { id: any }) => {
      return item.id;
    });

    setExpandedKeys(allKeys);
    setSelectedKeys(allKeys);
  };

  async function fetchCompanyList(value: string): Promise<UserValue[]> {
    return fuzzyQueryCompany({ depName: value }).then((res: any) => {
      return res.data;
    });
  }

  const onExpand = (newExpandedKeys: React.Key[]) => {
    setExpandedKeys(newExpandedKeys);
    setAutoExpandParent(false);
  };

  const queryTree = () => {
    getTree('').then((res: any) => {
      if (res.code === 200) {
        setTreeData(res.data);
        setFlatData(flatTree(res.data));
      }
    });
  };

  const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    // console.log('selected', selectedKeys, info);
    setSelectedKeys(selectedKeys);
    // 通过eventBus向兄弟组件Table传值
    Bus.emit('sendCompanyId', {
      companyId: selectedKeys[0],
      companyName: info.node?.label
    });
  };

  // const onCheck: TreeProps['onCheck'] = (checkedKeys, info) => {
  //   console.log('onCheck', checkedKeys, info);
  //   setSelectedKeys(checkedKeys)
  // };

  useEffect(() => {
    Bus.on('refreshTree',()=>{
      queryTree();
    })
    queryTree();
  }, []);

  return (
    <div>
      <DebounceSelect
        allowClear
        mode="multiple"
        placeholder=""
        fetchOptions={fetchCompanyList}
        style={{ width: '100%' }}
        onChange={handleChange}
      />
      <Tree
        // checkable
        // checkedKeys={selectedKeys}
        // onCheck={onCheck}
        selectedKeys={selectedKeys}
        onSelect={onSelect} // 点击节点
        onExpand={onExpand}
        expandedKeys={expandedKeys}
        autoExpandParent={autoExpandParent}
        treeData={treeData}
        fieldNames={{ title: 'label', key: 'id' }}
      />
    </div>
  );
};

export default App;
