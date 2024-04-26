/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2024-04-08 14:50:19
 * @LastEditTime: 2024-04-26 12:02:51
 */
import React, { useState } from 'react';
import { Badge, Table, Image } from 'antd';
import GoodsPanel from './GoodsPanel';
import ImagePreview from '@/components/ImagePreview';
export default function NodeTable(props: any) {
  const { transportOrderNode } = props;
  const [imgIds, setImgIds] = useState([]);
  const [visible, setVisible] = useState(false);
  const envHost = sessionStorage.getItem('host');

  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      width: 50,

      render: (text: string, record: any, index: number) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '信息',
      dataIndex: 'nodeContent',
      key: 'nodeContent',
      width: 100,
    },
    {
      title: '时间',
      dataIndex: 'nodeTime',
      key: 'nodeTime',
      width: 150,
    },
    {
      title: '地点',
      dataIndex: 'signingAddress',
      key: 'signingAddress',
      width: 150,
    },
    {
      title: '码表里程（KM）',
      dataIndex: 'mileage',
      key: 'mileage',
      width: 100,
    },
    {
      title: '货物信息',
      dataIndex: 'goodsList',
      key: 'goodsList',
      width: 150,
      render: (text: any, record: any, index: number) => {
        const { goodsList } = record;
        // 获取货物信息
        return <GoodsPanel goodsList={goodsList || []} index={index} />;
      },
    },
    {
      title: '附件',
      dataIndex: 'fileId',
      key: 'fileId',
      width: 100,
      render: (text: string, record: any) => {
        const { fileId } = record;
        const fileList: any = fileId ? fileId?.split(';') : [];
        return fileList.length ? (
          <Badge size="small" count={fileList.length > 1 ? fileList.length : 0}>
            <Image
              preview={{ visible: false }}
              width={80}
              height={50}
              src={`${envHost}logistics/fileUploadBase/download?id=${fileList?.[0]}`}
              onClick={() => {
                setImgIds(fileList);
                setTimeout(() => {
                  setVisible(true);
                }, 100);
              }}
            />
          </Badge>
        ) : (
          <></>
        );
      },
    },
    {
      title: '其他',
      dataIndex: 'abnormalReason',
      key: 'abnormalReason',
      width: 200,
      render: (text: any, record: any) => {
        const { abnormalMsg, abnormalReason, attachmentIds } = record;
        const fileList: any = attachmentIds ? attachmentIds?.split(';') : [];
        return (
          <div>
            <span>{abnormalReason}</span>
            <span>{abnormalMsg ? ':' : ''}</span>
            <span>{abnormalMsg}</span>
            {fileList.length ? (
              <Badge size="small" count={fileList.length > 1 ? fileList.length : 0}>
                <Image
                  preview={{ visible: false }}
                  width={80}
                  height={50}
                  src={`${envHost}logistics/fileUploadBase/download?id=${fileList?.[0]}`}
                  onClick={() => {
                    setImgIds(fileList);
                    setTimeout(() => {
                      setVisible(true);
                    }, 100);
                  }}
                />
              </Badge>
            ) : (
              <></>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      {visible ? (
        <ImagePreview imgVisible={visible} setImgVisible={setVisible} imgIds={imgIds} />
      ) : (
        ''
      )}
      <Table
        dataSource={transportOrderNode}
        columns={columns}
        pagination={false}
        style={{ marginTop: 15 }}
        scroll={{ x: 1000 }}
        bordered={true}
      />
    </>
  );
}
