import { LoadingOutlined, PlusOutlined } from '@ant-design/icons';
import { message, Modal, Upload } from 'antd';
import React, { useState } from 'react';
import styles from './addFileModal.less';
import { batchUploadFileId } from '@/services/Common';
import { uploadNodeAndFeeFiles } from '@/services/Logistics';
import ImagePreview from '@/components/ImagePreview';

export default function AddFileModal(props: any) {
  const {
    getOrderDetail,
    fromType,
    addFileVisible,
    setAddFileVisible,
    currentNode,
    setCurrentNode,
  } = props;
  const { fileList } = currentNode;
  const [uploading, setUploading] = useState(false); //上传Loading
  const envHost = sessionStorage.getItem('host');
  const [imgIds, setImgIds] = useState([]);
  const [visible, setVisible] = useState(false);
  const handleOk = () => {
    const { fileList, ...rest } = currentNode;

    let params: any = {
      orderNo: currentNode.orderNo,
      transportOrderNo: currentNode.transportOrderNo,
    };
    let obj: any = {};
    for (let i = 0; i < fileList.length; i++) {
      obj[fileList[i].name] = fileList[i].fileList.map((it) => it.id).join(';');
    }
    if (fromType === 'node') {
      params.nodeList = [
        {
          ...rest,
          ...obj,
        },
      ];
    } else {
      params.freightInfo = {
        ...obj,
      };
    }
    uploadNodeAndFeeFiles({ ...params }).then((res: any) => {
      if (res.code === 200) {
        message.success('上传成功');
        handleCancel();
        getOrderDetail();
      } else {
        message.success(res.msg || '上传失败');
      }
    });
  };
  const handleCancel = () => {
    setAddFileVisible(false);
  };
  const uploadButton = (name: string) => {
    return (
      <div>
        {uploading ? <LoadingOutlined /> : <PlusOutlined />}
        <div style={{ marginTop: 8 }}>上传{name}</div>
      </div>
    );
  };
  const handleCustomRequest = (file: any, name: string) => {
    let form = new FormData();
    form.append('files', file.file);
    batchUploadFileId(form).then((res: any) => {
      if (res.code === 200) {
        const uploadFile = res.data.map((it) => {
          return {
            filePath: it.filePath,
            isImage: true,
            fileName: it.fileName,
            fileId: it.fileId,
            url: `${envHost}logistics/fileUploadBase/preview?id=${String(it.id)}`,
            id: it.id,
          };
        });
        setCurrentNode({
          ...currentNode,
          fileList: currentNode.fileList.map((file: any) => {
            if (file.name === name) {
              return {
                ...file,
                fileList: [...file.fileList, ...uploadFile],
              };
            } else {
              return {
                ...file,
              };
            }
          }),
        });
        setUploading(false);
      } else {
        setUploading(false);
      }
    });
  };
  const handleRemove = (file: any, name: string) => {
    // 找出当前附件类型
    const currentFileList = currentNode.fileList.find((it: any) => it.name === name);
    // 移除跟file.url相同的数据
    const newFileList = currentFileList.fileList.filter((it: any) => it.url !== file.url);
    setCurrentNode({
      ...currentNode,
      fileList: currentNode.fileList.map((file: any) => {
        if (file.name === name) {
          return {
            ...file,
            fileList: [...newFileList],
          };
        } else {
          return {
            ...file,
          };
        }
      }),
    });
  };
  const handlePreview = (file: any) => {
    setImgIds([file.id]);
    setTimeout(() => {
      setVisible(true);
    }, 100);
  };
  return (
    <Modal title="补充附件" open={addFileVisible} onOk={handleOk} onCancel={handleCancel}>
      {fileList.map((item: any) => {
        return (
          <Upload
            listType="picture-card"
            fileList={item.fileList}
            className={styles.uploadWarp}
            onRemove={(file: any) => {
              handleRemove(file, item.name);
            }}
            onPreview={handlePreview}
            customRequest={(file) => {
              handleCustomRequest(file, item.name);
            }}
            disabled={uploading}
          >
            {item.fileList.length >= 8 ? null : uploadButton(item.typeName)}
          </Upload>
        );
      })}
      {visible ? (
        <ImagePreview imgVisible={visible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
    </Modal>
  );
}
