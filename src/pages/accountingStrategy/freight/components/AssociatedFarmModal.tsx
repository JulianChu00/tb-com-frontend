/*
 * @fileTile: 
 * @Description: 关联猪场弹窗
 * @Autor: zsf
 * @Date: 2023-02-27 09:54:49
 * @LastEditTime: 2023-02-27 10:02:01
 */

import React from 'react'
import {Modal} from 'antd';

interface AssociatedFarmProps{
    associatedFarmVisible:boolean
}
const AssociatedFarmModal: React.FC<AssociatedFarmProps> = (props: any) => {

    const handleOk=()=>{

    }
    const handleCancel=()=>{

    }
  return (
    <Modal title="关联猪场" okText='更新' visible={isModalOpen} onOk={handleOk} onCancel={handleCancel}>
    <p>Some contents...</p>
    <p>Some contents...</p>
    <p>Some contents...</p>
  </Modal>
  )
}
export default AssociatedFarmModal
