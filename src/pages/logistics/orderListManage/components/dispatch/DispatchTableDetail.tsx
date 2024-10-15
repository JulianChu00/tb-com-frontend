/*
 * @Author: zsf
 * @Date: 2024-09-10 09:56:53
 * @fileName:
 * @LastEditTime: 2024-10-15 08:58:01
 * @Description:
 */
/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2024-08-22 12:23:39
 */

import React, { useState } from 'react';
import { Table, Image, message, Badge, Button } from 'antd';
import axios from 'axios';
import { getToken } from '@/utils/session';
import { Loading } from '@/components/Loading';
import { concat } from 'lodash';
export default function DispatchTableDetail(props: any) {
  const { detailInfo } = props;
  const envHost = sessionStorage.getItem('host');
  const dataSource = detailInfo.nodeRequiredList;
  const orderType = detailInfo.orderInfo?.orderType;
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [imgIds, setImgIds] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const [visible, setVisible] = useState(false);
  const [addFileVisible, setAddFileVisible] = useState(false);
  const [currentNode, setCurrentNode] = useState(null);

  // get请求预览图片
  const preViewImg = async (id: any) => {
    setLoading(true);
    axios({
      method: 'get',
      url: '/logistics/fileUploadBase/download',
      responseType: 'blob',
      timeout: 600 * 1000,
      params: { id },
      headers: {
        Authorization: getToken(),
      },
    })
      .then((response) => {
        setLoading(false);
        if (response.data) {
          let blob = new Blob([response.data]);
          let url = window.URL.createObjectURL(blob);
          setImgUrl(url);
          setVisible(true);
        } else {
          message.error('预览失败');
        }
      })
      .catch(() => {
        setLoading(false);
        message.error('接口超时');
      });
  };
  // 补充附件
  const handleAddFile = (record: any) => {
    setAddFileVisible(true);
    setCurrentNode(record);
  };
  const columns = [
    {
      title: '序号',
      dataIndex: 'nodeSort',
      key: 'nodeSort',
      align: 'center',
      render: (text, record, index) => {
        return <span>{index + 1}</span>;
      },
    },
    {
      title: '信息',
      dataIndex: 'nodeDesc',
      name: 'nodeDesc',
      align: 'center',
      render: (text, record) => {
        return <span>{record.nodeDesc || record.nodeName}</span>;
      },
    },
    {
      title: '时间',
      dataIndex: 'timeValue',
      key: 'timeValue',
      align: 'center',
      render: (text, record) => {
        return (
          <span>
            {record.timeRequired == 1 || (orderType == '1' && record.nodeName === '起点')
              ? text
              : ''}
          </span>
        );
      },
    },
    {
      title: '地点',
      dataIndex: 'addressValue',
      key: 'addressValue',
      align: 'center',
      render: (text, record) => {
        return (
          <span>
            {record.addressRequired == 1 || (orderType == '1' && record.nodeName === '起点')
              ? text
              : ''}
          </span>
        );
      },
    },
    {
      title: '码表里程(KM)',
      dataIndex: 'mileageValue',
      key: 'mileageValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.mileageRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '货物信息',
      dataIndex: 'orderGoodsValue',
      key: 'orderGoodsValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.orderGoodsRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '过磅信息',
      dataIndex: 'weighGoodsStr',
      key: 'weighGoodsStr',
      align: 'center',
      render: (text, record) => {
        return <span>{record.nodeType == 1 ? text : ''}</span>;
      },
    },
    {
      title: '附件',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      render: (text, record) => {
        const {
          mileageAttachmentValue,
          outboundAttachmentValue,
          attachmentValue,
          transportAttachmentValue,
          attachmentRequired,
        } = record;
        const mileageAttachment: any = mileageAttachmentValue
          ? mileageAttachmentValue?.split(';')
          : [];
        const outboundAttachment: any = outboundAttachmentValue
          ? outboundAttachmentValue?.split(';')
          : [];
        const transportAttachment: any = transportAttachmentValue
          ? transportAttachmentValue?.split(';')
          : [];
        const attachment: any = attachmentValue ? attachmentValue?.split(';') : [];
        const attachmentArr: any = concat(
          mileageAttachment,
          outboundAttachment,
          transportAttachment,
          attachment,
        );
        return (
          <>
            {attachmentArr.length && attachmentRequired == 1 ? (
              <Badge size="small" count={attachmentArr.length > 1 ? attachmentArr.length : 0}>
                <Image
                  preview={{ visible: false }}
                  width={80}
                  height={50}
                  src={`${envHost}logistics/fileUploadBase/download?id=${attachmentArr?.[0]}`}
                  onClick={() => {
                    setImgIds(attachmentArr);
                    setTimeout(() => {
                      setVisible(true);
                    }, 100);
                  }}
                />
              </Badge>
            ) : (
              <></>
            )}
            <Button
              type="link"
              onClick={() => {
                handleAddFile(record);
              }}
            >
              补充附件
            </Button>
          </>
        );
      },
    },
  ];
  return (
    <>
      <Loading show={loading} tip="加载中" />
      {/* 附件左右切换预览 */}
      <div style={{ display: 'none' }}>
        <Image.PreviewGroup
          preview={{
            visible,
            current: 0,
            forceRender: true,
            onVisibleChange: (vis) => setVisible(vis),
          }}
        >
          {imgIds?.map((val, idx) => {
            return (
              <Image key={idx} src={`${envHost}logistics/fileUploadBase/download?id=${val}`} />
            );
          })}
        </Image.PreviewGroup>
      </div>
      <Table
        style={{ marginTop: 24 }}
        dataSource={dataSource}
        columns={columns}
        rowKey="id"
        pagination={false}
        size="small"
        bordered
      />
    </>
  );
}
