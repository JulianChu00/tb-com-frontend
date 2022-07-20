/*
 * @fileTile: 异常数据弹窗
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 07:57:32
 * @LastEditTime: 2022-07-19 17:00:30
 */
import React from 'react'
import { Button, Modal } from 'antd';
import AbnormalDataTable from './AbnormalDataTable'
interface abnormalModalProps {
  abnormalModalVisible: boolean;
  selectItem:any,
  setAbnormalModalVisible: (val: boolean) => void;
  handleExport: (val: any) => void;
}


const AbnormalDataModal: React.FC<abnormalModalProps> = (props) => {

  const { abnormalModalVisible, setAbnormalModalVisible ,selectItem,handleExport} = props;

  const handleCancel = () => {
    setAbnormalModalVisible(false)
  }
  return (
    <Modal title="查看异常数据"
      visible={abnormalModalVisible}
      footer={null}
      width={1200}
      onCancel={handleCancel}>
      <AbnormalDataTable data={selectItem} handleExport={handleExport}/>
    </Modal>
  )
}
export default AbnormalDataModal