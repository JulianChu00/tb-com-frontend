/*
 * @fileTile: 调度信息查看
 * @Description:
 * @Autor: zsf
 * @Date: 2022-07-14 11:26:58
 * @LastEditTime: 2022-07-14 11:49:47
 */

import React, { useState } from 'react';
import { Table, Image, message } from 'antd';
import axios from 'axios';
import { getToken } from '@/utils/session';
import { Loading } from '@/components/Loading';
export default function DispatchTableDetail(props: any) {
  const { detailInfo } = props;
  const envHost = sessionStorage.getItem('host');
  const dataSource = detailInfo.nodeRequiredList;
  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [ids, setImgIds] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const [visible, setVisible] = useState(false);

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
        return <span>{record.timeRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '地点',
      dataIndex: 'addressValue',
      key: 'addressValue',
      align: 'center',
      render: (text, record) => {
        return <span>{record.addressRequired == 1 ? text : ''}</span>;
      },
    },
    {
      title: '里程(KM)',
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
      title: '附件',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      render: (text, record) => {
        return text && record.attachmentRequired == 1 ? (
          <>
            {text.split(';')?.map((val, idx) => {
              return (
                <div key={idx}>
                  <span
                    style={{
                      color: 'rgb(44, 101, 247)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      marginRight: 10,
                    }}
                    onClick={() => {
                      setCurIdx(idx);
                      setImgIds(text.split(';'));
                      setTimeout(() => {
                        setVisible(true);
                      }, 100);
                    }}
                  >
                    附件{idx + 1};
                  </span>
                </div>
              );
            })}
          </>
        ) : (
          <></>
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
            current: curIdx,
            forceRender: true,
            onVisibleChange: (vis) => setVisible(vis),
          }}
        >
          {ids?.map((val, idx) => {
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
