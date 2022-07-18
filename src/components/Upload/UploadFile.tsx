/*
 * @fileTile: 
 * @Description: 文件上传
 * @Autor: zsf
 * @Date: 2022-07-12 10:22:35
 * @LastEditTime: 2022-07-18 14:27:16
 */
import { InboxOutlined, LoadingOutlined } from '@ant-design/icons';
import { message, Upload } from 'antd';
import React, { useState } from 'react';
import { uploadPictures } from '@/services/Basic'
const { Dragger } = Upload;

interface uploadProps {
    accept?: string,
    value: any,
    onChange: (val: any) => void
}
const UploadFile: React.FC<uploadProps> = (props) => {

    const { accept, onChange, value } = props;
    const [uploading, setUploading] = useState(false) //上传Loading

    const draggerProps = {
        name: 'file',
        multiple: true,
        accept: accept || '.doc,.docx,.zip,.rar,.pdf',
        showUploadList: false,
        customRequest(file: any) {
            setUploading(true)
            let form = new FormData()
            form.append('file', file.file)
            uploadPictures(form).then((res: any) => {
                if (res.code === 200) {
                    onChange(res.data)
                    setUploading(false)

                } else {
                    onChange(null)
                    setUploading(false)

                }
            })
        },

        onDrop(e) {
            // console.log('Dropped files', e.dataTransfer.files);
        },
        // fileList:{file ? [file] : []}
    };
    console.log(value, 'value')
    return (
        <Dragger {...draggerProps}>
            <p className="ant-upload-drag-icon">
                {
                    uploading ? <LoadingOutlined /> : <InboxOutlined />
                }


            </p>
            {value ?
                <div>
                    文件：{value.fileName}
                </div> :
                <div>
                    <p className="ant-upload-text">点击或拖拽上传文件</p>
                    <p className="ant-upload-hint">支持扩展名：.rar .zip .doc .docx .pdf</p>
                </div>
            }
        </Dragger>
    )
}

export default UploadFile;