/*
 * @fileTile: 冷链-调度界面
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 11:38:46
 * @LastEditTime: 2022-07-26 13:22:46
 */
import React, { useState } from 'react'
import CustomerTable from './components/CustomerTable'
import CarTable from './components/CarTable'
import BasicMsg from './components/BasicMsg'
import { Button, Space } from 'antd'
import styles from './dispatch.less'
export default function DispatchPage() {
  const [basicForm, setBasicForm] = useState(null)
  return (
    <div className={styles.dispatchWarp}>
      <CarTable />
      <BasicMsg setBasicForm={setBasicForm} detailInfo={{}} updateData={() => { console.log(111) }} />
      <CustomerTable />
      <div className={styles.btnWarp}>
        <Space>
          <Button type='primary' htmlType="submit" onClick={() => { basicForm.submit() }}>修改订单</Button>
          <Button type='primary' htmlType="submit" onClick={() => { basicForm.submit() }}>调度安排</Button>
          <Button type='primary' htmlType="submit" onClick={() => { basicForm.submit() }}>取消订单</Button>

        </Space>
      </div>

    </div>
  )
}
