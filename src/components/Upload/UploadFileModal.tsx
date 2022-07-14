/*
 * @fileTile: 上传组件弹窗
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-14 08:59:39
 * @LastEditTime: 2022-07-14 09:40:32
 */
import React from 'react'
import { Modal } from 'antd';
import UploadFile from './UploadFile'
interface uploadModalProps {
    uploadModalVisible: boolean;
    setUploadModalVisible: (val: boolean) => void;
}
const UploadFileModal: React.FC<uploadModalProps> = (props) => {

    const { uploadModalVisible, setUploadModalVisible } = props;
    const handleCancel = () => {
        setUploadModalVisible(false)
    }
    return (
        <Modal
            title='导入文件'
            footer={null}
            destroyOnClose={true}
            visible={uploadModalVisible}
            onCancel={handleCancel}
        >
            <UploadFile />
        </Modal>
    )
}
export default UploadFileModal