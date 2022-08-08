import React, { useState } from 'react';
import { Table, Image, message } from 'antd';
import styles from './orderInfo.less';
import { getToken } from '@/utils/session';
import axios from 'axios';
import { Loading } from '@/components/Loading';

export default function TransportNodeTable(props: any) {
  const { transportColdChainNodeList } = props;
  console.log(transportColdChainNodeList);

  const [imgUrl, setImgUrl] = useState('');
  const [loading, setLoading] = useState(false);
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
          const blob = new Blob([response.data]);
          const url = window.URL.createObjectURL(blob);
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

  const parentColumns: any = [
    {
      title: '序号',
      dataIndex: 'nodeSort',
      key: 'nodeSort',
      align: 'center',
      width: '4%',
      className: 'deepGray',
    },
    {
      title: '运输节点',
      dataIndex: 'nodeName',
      key: 'nodeName',
      align: 'center',
      width: '10%',
      className: 'deepGray',
    },
    {
      title: '时间',
      dataIndex: 'timeValue',
      key: 'timeValue',
      align: 'center',
      width: '12%',
      className: 'deepGray',
    },
    {
      title: '地点',
      dataIndex: 'addressValue',
      key: 'addressValue',
      align: 'center',
      width: '20%',
      className: 'deepGray',
    },
    {
      title: '里程(KM)',
      dataIndex: 'mileageValue',
      key: 'mileageValue',
      align: 'center',
      width: '10%',
      className: 'deepGray',
    },
    {
      title: '框数',
      dataIndex: 'basketNum',
      key: 'basketNum',
      align: 'center',
      width: '10%',
      className: 'deepGray',
    },
    {
      title: '总重量(KG)',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
      align: 'center',
      width: '6%',
      className: 'deepGray',
    },
    {
      title: '装货单附件',
      dataIndex: 'shipmentOrderPicture',
      key: 'shipmentOrderPicture',
      align: 'center',
      width: '14%',
      className: 'deepGray',
      render: (text: string) => {
        return text ? (
          <>
            {text.split(';').map((val: any, idx: string | number) => {
              return (
                <>
                  <span
                    key={idx + 'text'}
                    style={{
                      color: 'rgb(44, 101, 247)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      marginRight: 10,
                    }}
                    onClick={() => {
                      preViewImg(val);
                    }}
                  >
                    装货单{idx + 1};
                  </span>
                  <Image
                    key={idx + 'img'}
                    style={{ display: 'none' }}
                    preview={{
                      visible,
                      src: imgUrl,
                      onVisibleChange: (value) => {
                        setVisible(value);
                      },
                    }}
                  />
                </>
              );
            })}
          </>
        ) : (
          <></>
        );
      },
    },
    {
      title: '附件/图片组',
      dataIndex: 'attachmentValue',
      key: 'attachmentValue',
      align: 'center',
      width: '14%',
      className: 'deepGray',
      render: (text: string) => {
        return text ? (
          <>
            {text.split(';').map((val: any, idx: string | number) => {
              return (
                <>
                  <span
                    key={idx + 'text'}
                    style={{
                      color: 'rgb(44, 101, 247)',
                      textDecoration: 'underline',
                      cursor: 'pointer',
                      marginRight: 10,
                    }}
                    onClick={() => {
                      preViewImg(val);
                    }}
                  >
                    图片{idx + 1};
                  </span>
                  <Image
                    key={idx + 'img'}
                    style={{ display: 'none' }}
                    preview={{
                      visible,
                      src: imgUrl,
                      onVisibleChange: (value) => {
                        setVisible(value);
                      },
                    }}
                  />
                </>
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
      <Table
        className={styles.tableWarp}
        style={{ marginBottom: 16 }}
        columns={parentColumns}
        bordered
        size="small"
        tableLayout="fixed"
        rowKey="id"
        dataSource={transportColdChainNodeList}
        pagination={false}
      />
    </>
  );
}
