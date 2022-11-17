import React, { useMemo, useState } from 'react';
import style from './style.less'
import { ProCard } from '@ant-design/pro-components';
import Tree from './Tree'
import Table from './Table'



export default function Index() {
  return (
    <ProCard split="vertical">
      <ProCard title="选择节点" colSpan="26%">
        <Tree />
      </ProCard>
      <ProCard title="" headerBordered>
        <Table />
      </ProCard>
    </ProCard>
  )
}
