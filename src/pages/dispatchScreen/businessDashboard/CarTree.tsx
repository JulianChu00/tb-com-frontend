/*
 * @fileTile:
 * @Description: 车辆运行情况
 * @Autor: zsf
 * @Date: 2024-06-13 08:56:50
 * @LastEditTime: 2024-06-17 16:52:47
 */
import React, { useState, useEffect } from 'react';
import styles from './carTree.less';
import { MenuFoldOutlined, SearchOutlined } from '@ant-design/icons';
import classNames from 'classnames';
import { Input, Tabs, Tree } from 'antd';
import BoxHeader from '../components/BoxHeader';
import CustomIcon from '@/utils/CustomIcon';
import { getCarrierCarStatistics } from '@/services/Screen';
import moment from 'moment';
const { TreeNode } = Tree;

const tabList = [
  {
    label: '全部',
    value: '1',
  },
  {
    label: '待接单',
    value: '2',
  },
  {
    label: '待发车',
    value: '3',
  },
  {
    label: '运输中',
    value: '4',
  },
  {
    label: '已完成',
    value: '5',
  },
];

export default function CarTree(props: any) {
  const { onCloseLeft, isShowLeft, treeData, queryCarrierCarStatistics } = props;
  const [typeActive, setTypeActive] = useState('1');
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([]);
  const [checkedKeys, setCheckedKeys] = useState<React.Key[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([]);
  const [autoExpandParent, setAutoExpandParent] = useState<boolean>(true);

  const updateTreeData = (list: any, key: React.Key, children: any): any =>
    list.map((node) => {
      if (node.key === key) {
        return {
          ...node,
          children,
        };
      }
      if (node.children) {
        return {
          ...node,
          children: updateTreeData(node.children, key, children),
        };
      }
      return node;
    });
  const onExpand = (expandedKeysValue: React.Key[], { expanded, node }) => {
    console.log('onExpand', expandedKeysValue, expanded, node);
    // if not set autoExpandParent to false, if children expanded, parent can not collapse.
    // or, you can remove all expanded children keys.
    setExpandedKeys(expandedKeysValue);
    setAutoExpandParent(false);
  };

  const onCheck = (checkedKeysValue: React.Key[]) => {
    console.log('onCheck', checkedKeysValue);
    setCheckedKeys(checkedKeysValue);
  };

  const onSelect = (selectedKeysValue: React.Key[], info: any) => {
    console.log('onSelect', info);
    setSelectedKeys(selectedKeysValue);
  };
  //   切换数据类型
  const handleSelectType = (value: string) => {
    setTypeActive(value);
  };
  //   输入车牌号查询
  const handleSearchCar = (e: any) => console.log(e);
  const renderTreeNodes = (data: any) =>
    data.map((item: any) => {
      const isLeaf = !item.children || !item.children.length; //是否叶子节点
      if (isLeaf) {
        return (
          <TreeNode
            checkable={true}
            isLeaf={isLeaf}
            title={<div className={styles.treeNodeText}>{item.plate_number}</div>}
            obj={item}
          ></TreeNode>
        );
      } else {
        return (
          <TreeNode
            checkable={true}
            isLeaf={isLeaf}
            title={
              <div className={styles.treeNodeText}>
                {item.carrier_name}
                {item.children.length ? <span>({item.children.length})</span> : ''}
              </div>
            }
            obj={item}
          >
            {item.children && renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
    });
  return (
    <div className={isShowLeft ? styles.carTreeWarp : styles.carTreeWarpHidden}>
      <BoxHeader title="车辆运行情况" onClose={onCloseLeft} />
      <div className={styles.searchWarp}>
        <Input
          placeholder="请输入车牌号查询"
          className={styles.searchInput}
          onChange={handleSearchCar}
        />
        <SearchOutlined className={styles.searchBtn} />
      </div>
      <div className={styles.tabHeader}>
        {tabList.map((item: any) => {
          return (
            <div
              key={item.value}
              onClick={() => {
                handleSelectType(item.value);
              }}
              className={classNames({
                [styles.tabItem]: true,
                [styles.tabItemSelect]: typeActive === item.value,
              })}
            >
              {item.label}
            </div>
          );
        })}
      </div>
      <div className={styles.carTagWarp}>
        <div className={styles.carTag1}>
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon01_xingshi" />
          </div>
          <span>行驶中</span>
        </div>
        <div className={styles.carTag2}>
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon02_zanting" />
          </div>
          <span>已停车</span>
        </div>
        <div className={styles.carTag3}>
          <div className={styles.tagIcon}>
            <CustomIcon type="icon-icon03_yujing" />
          </div>
          <span>车辆异常</span>
        </div>
      </div>
      <div className={styles.treeContent}>
        <Tree
          checkable
          onExpand={onExpand}
          expandedKeys={expandedKeys}
          autoExpandParent={autoExpandParent}
          onCheck={onCheck}
          checkedKeys={checkedKeys}
          onSelect={onSelect}
          selectedKeys={selectedKeys}
        >
          {renderTreeNodes(treeData)}
        </Tree>
      </div>
    </div>
  );
}
