/*
 * @fileTile: 
 * @Description: 文件上传
 * @Autor: zsf
 * @Date: 2022-07-12 10:22:35
 * @LastEditTime: 2022-07-13 15:50:17
 */
import { InboxOutlined } from '@ant-design/icons';
import { message, Upload } from 'antd';
import React ,{useState}from 'react';
const { Dragger } = Upload;

const App = () => {
    const [file,setFile]=useState({})
    const props = {
        name: 'file',
        multiple: true,
        accept: '.doc,.docx,.zip,.rar,.pdf',
        action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
        showUploadList:false,
        onChange(info:any) {
            const { status } = info.file;
            if (status !== 'uploading') {
                console.log(info.file, info.fileList);
            }
    
            if (status === 'done') {
                message.success(`${info.file.name} file uploaded successfully.`);
            } else if (status === 'error') {
                message.error(`${info.file.name} file upload failed.`);
            }
        },
        customRequest(file:any){
            let form = new FormData()
            form.append('file', file.file)
            setFile(file.file)
            console.log(file,'filesss')

         
        },
    
        onDrop(e) {
            console.log('Dropped files', e.dataTransfer.files);
        },
        // fileList:{file ? [file] : []}
    };
    
    return (
        <Dragger {...props}>
        <p className="ant-upload-drag-icon">
            <InboxOutlined />
        </p>
        {file ?
            <div>
                文件：{file.name}
            </div> :
            <div>
                <p className="ant-upload-text">点击或拖拽上传文件</p>
                <p className="ant-upload-hint">支持扩展名：.rar .zip .doc .docx .pdf</p>
            </div>
        }
    </Dragger>
    )
}

export default App;