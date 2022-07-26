/*
 * @fileTile: 冷链-调度界面
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 11:38:46
 * @LastEditTime: 2022-07-25 19:42:28
 */
import React from 'react'
import CustomerTable from './components/CustomerTable'
import CarTable from './components/CarTable'
import BasicMsg from './components/BasicMsg'
import styles from './dispatch.less'
export default function DispatchPage() {
  return (
    <div className={styles.dispatchWarp}>
        <CarTable/>
        <BasicMsg detailInfo={{}} updateData={()=>{console.log(111)}}/>
        <CustomerTable/>
    </div>
  )
}
