/*
 * @fileTile: 上传组件弹窗
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-07-18 14:14:41
 */
import React from 'react'
import { Modal } from 'antd';
import UploadFile from './UploadFile'
interface uploadModalProps {
    uploadModalVisible: boolean;
    value:string,
    onChange:(val:any)=>void,
    onConfirmUpload:()=>void,
    setUploadModalVisible: (val: boolean) => void;
}
const UploadFileModal: React.FC<uploadModalProps> = (props) => {

    const {value,onChange,onConfirmUpload, uploadModalVisible, setUploadModalVisible } = props;
    const handleCancel = () => {
        setUploadModalVisible(false)
        onChange({})
    }
    return (
        <Modal
            title='导入文件'
            destroyOnClose={true}
            visible={uploadModalVisible}
            onCancel={handleCancel}
            onOk={onConfirmUpload}
        >
            <UploadFile 
                value={value}
                onChange={onChange}
            />
        </Modal>
    )
}
export default UploadFileModal