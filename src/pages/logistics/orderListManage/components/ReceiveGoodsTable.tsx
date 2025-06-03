/*
 * @Author: 你的名字
 * @Date: 2024-08-02 13:11:04
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2024-11-14 14:19:12
 * @FilePath: \tb-com-frontend\src\pages\logistics\orderListManage\components\ReceiveGoodsTable.tsx
 * @Description:
 */
import React, { useState } from 'react';
import { Input, Popover, Select, Table, Image, Tag, Badge } from 'antd';
import { vmpFileUrl } from '@/utils/common';
import styles from './receiveGoodsTable.less';
import ImagePreview from '@/components/ImagePreview';
export default function ReceiveGoodsTable(props: any) {
  const { detailInfo, allPigType, allFeedType, updateOrderDetail } = props;
  const {
    orderInfo: { orderType, orderNo } = {},
    oneToMultiUnloadList = [],
    transportGoodsList,
    feedReweight,
    feedReweightDetail,
    transportOrderInfo,
    mileageAndFeeInfo,
    transportOrderNode,
  } = detailInfo;
  console.log('feedReweight......')
  console.log(JSON.stringify(feedReweight))
  console.log('feedReweight......')
  console.log('feedReweightDetail......')
  console.log(JSON.stringify(feedReweightDetail))
  console.log('feedReweightDetail......')
  const envHost = sessionStorage.getItem('host');

  const [imgVisible, setVisible] = useState(false);
  const [imgIds, setImgIds] = useState([]);
  const [isUrl, setIsUrl] = useState(true);

  const errorFilesList: any = transportOrderInfo.errorFiles
    ? transportOrderInfo.errorFiles?.split(';')
    : [];

  const imgDataSource = feedReweight?.dataSource || 0

  const entranceWeightAttachement = feedReweight?.entranceWeightAttachement
    ? feedReweight?.entranceWeightAttachement.split(',')
    : [];
  const exitWeightAttachement = feedReweight?.exitWeightAttachement
    ? feedReweight?.exitWeightAttachement.split(',')
    : [];

  // 复磅总和
  const totalWeight = feedReweightDetail
    ? feedReweightDetail.reduce((pre, cur) => {
        return pre + cur.totalWeight;
      }, 0)
    : 0;

  const isFeedOrder = orderType == '1'; // 饲料订单
  const isPigOrder = ['2', '3', '5'].includes(orderType); // 猪订单

  // 找出当前运输单的卸货点
  const unloadPoint = transportOrderNode.find((it) => it.nodeType == 2);
  // 有签收 标记
  let signData = unloadPoint.otherValue && unloadPoint.otherValue !== '0' ? unloadPoint : {};

  let allGoodsType = isPigOrder ? allPigType : isFeedOrder ? allFeedType : [];
  // 输入操作
  const inputChange = (val: any, name: string, id: number) => {
    const newTransportGoodsList = transportGoodsList.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          [name]: val,
        };
      } else {
        return {
          ...item,
        };
      }
    });
    // goodsAvgWeight字段求和
    const totalWeight = newTransportGoodsList.reduce((pre, cur) => {
      return pre + cur.goodsAvgWeight;
    }, 0);
    const referPrice = mileageAndFeeInfo.journeyInfo.referPrice || 0;
    // 预结算金额=收货重量之和 * 吨运价（重量单位是吨）
    const preSettleAmount = Number((Number(totalWeight / 1000) * referPrice).toFixed(2));
    updateOrderDetail({
      transportGoodsList: newTransportGoodsList,
      transportOrderInfo: {
        ...transportOrderInfo,
        preSettleAmount,
      },
    });
  };

  const columns2 = [
    {
      title: '运输单',
      dataIndex: 'transportOrderNo',
      key: 'transportOrderNo',
      render: (text: string) => {
        return (
          <>
            <span style={{ color: '#0071FF' }}>{text}</span>
            {text === transportOrderInfo.transportOrderNo ? (
              <Tag color="#0071FF" style={{ marginLeft: 5 }}>
                当前
              </Tag>
            ) : (
              ''
            )}
          </>
        );
      },
    },
    {
      title: '收货重量(KG)',
      dataIndex: 'totalWeight',
      key: 'totalWeight',
    },
    {
      title: '签收人',
      dataIndex: 'nodeRemark',
      key: 'nodeRemark',
    },
    {
      title: '签收时间/地点',
      dataIndex: 'addressValue',
      key: 'addressValue',
      render: (text: string, record: any) => {
        return (
          <>
            <div>{record.timeValue}</div>
            <div>{record.addressValue}</div>
          </>
        );
      },
    },
  ];
  const content = (
    <Table
      dataSource={feedReweightDetail}
      rowKey="id"
      columns={columns2}
      pagination={false}
      size="small"
      bordered
    />
  );

  const columns = [
    {
      title: '货物名称/类型',
      dataIndex: 'goodsType',
      key: 'goodsType',
      width: '15%',
      render: (text: string, record: any) => {
        return (
          <div>
            <Select
              value={text}
              showSearch
              placeholder="请选择"
              options={allGoodsType}
              fieldNames={{ label: 'dictLabel', value: 'dictValue' }}
              style={{ width: '70%' }}
              onChange={(value) => {
                inputChange(value, 'goodsType', record.id);
              }}
            />
            <span style={{ paddingLeft: 10, color: '#999999' }}>{record.goodsTypeUnload}</span>
          </div>
        );
      },
    },
    {
      title: '收货重量(KG)',
      dataIndex: 'goodsAvgWeight',
      key: 'goodsAvgWeight',
      width: '15%',
      render: (text: number, record: any) => {
        const { goodsAvgWeight, goodsAvgWeightUnload } = record;
        return (
          <div>
            <Input
              style={{
                width: '70%',
                color: goodsAvgWeight !== goodsAvgWeightUnload ? 'red' : '#000',
              }}
              value={text}
              onChange={(e) => {
                inputChange(e.target.value, 'goodsAvgWeight', record.id);
              }}
            />
            <span style={{ paddingLeft: 10, color: '#999999' }}>{record.goodsAvgWeightUnload}</span>
          </div>
        );
      },
    },
    {
      title: (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>收货复磅重量(KG)</span>
          <Popover
            content={content}
            title={<div>收货复磅重量(KG):{totalWeight}</div>}
            trigger="click"
          >
            <span style={{ color: '#0071FF', cursor: 'pointer' }}>全部运输单</span>
          </Popover>
        </div>
      ),
      dataIndex: 'bbb',
      key: 'bbb',
      colSpan: 2,
      width: '20%',
      onCell: (_, index) => {
        if (index === 0) {
          return { rowSpan: transportGoodsList.length };
        }
        return { rowSpan: 0 };
      },
      render: () => {
        return (
          <div>
            <span>进场重量</span>
            <Input
              disabled
              style={{ width: '50%', margin: '0 10px' }}
              value={feedReweight?.entranceWeight}
            />
            {entranceWeightAttachement.length ? (
              <Badge
                size="small"
                count={entranceWeightAttachement.length > 1 ? entranceWeightAttachement.length : 0}
              >
                <Image
                  width={50}
                  height={32}
                  preview={{ visible: false }}
                  onClick={() => {
                    setImgIds(entranceWeightAttachement);
                    setTimeout(() => {
                      setVisible(true);
                    }, 100);
                  }}
                  src={imgDataSource != 1 ? `${vmpFileUrl}/api/sysFileInfo/preview-file?id=${entranceWeightAttachement[0]}`
                    : `${envHost}logistics/fileUploadBase/preview?id=${entranceWeightAttachement[0]}`
                  }
                />
              </Badge>
            ) : (
              ''
            )}
          </div>
        );
      },
    },
    {
      title: 'Phone',
      colSpan: 0,
      dataIndex: 'ee',
      key: 'ee',
      width: '20%',
      onCell: (_, index) => {
        if (index === 0) {
          return { rowSpan: transportGoodsList.length };
        }
        return { rowSpan: 0 };
      },
      render: () => {
        return (
          <div>
            <span>出场重量</span>
            <Input
              disabled
              style={{ width: '50%', margin: '0 10px' }}
              value={feedReweight?.exitWeight}
            />
            {exitWeightAttachement.length ? (
              <Badge
                size="small"
                count={exitWeightAttachement.length > 1 ? exitWeightAttachement.length : 0}
              >
                <Image
                  preview={{ visible: false }}
                  onClick={() => {
                    setImgIds(exitWeightAttachement);
                    setTimeout(() => {
                      setVisible(true);
                    }, 100);
                  }}
                  width={50}
                  height={32}
                  src={imgDataSource != 1 ? `${vmpFileUrl}/api/sysFileInfo/preview-file?id=${exitWeightAttachement[0]}` :
                    `${envHost}logistics/fileUploadBase/preview?id=${exitWeightAttachement[0]}`
                  }
                />
              </Badge>
            ) : (
              ''
            )}
          </div>
        );
      },
    },

    {
      title: '备注说明',
      dataIndex: 'remark',
      key: 'remark',
      width: '15%',
      render: (text: number, record: any) => {
        return (
          <div>
            <Input
              style={{ width: '70%' }}
              value={text}
              onChange={(e) => {
                inputChange(e.target.value, 'remark', record.id);
              }}
            />
          </div>
        );
      },
    },
  ];

  return (
    <>
      {imgVisible ? (
        <ImagePreview
          imgVisible={imgVisible}
          setImgVisible={setVisible}
          imgIds={imgIds}
          previewUrl={isUrl ? 
            (imgDataSource != 1 ? `${vmpFileUrl}/api/sysFileInfo/preview-file` : `${envHost}logistics/fileUploadBase/preview`) 
          : ''}
        />
      ) : (
        ''
      )}
      <Table
        dataSource={transportGoodsList}
        rowKey="id"
        columns={columns}
        pagination={false}
        size="small"
        bordered
      />
      <div className={styles.signTitle}>
        <span>签收信息</span>
        <span className={styles.remarkInfo}>提示：【收货复磅重量】可以对多个运输单合并复磅</span>
      </div>
      <div className={styles.signTable}>
        <div className={styles.signTime}>
          <span className={styles.signLabel}>签收状态：</span>
          {signData.otherValue == '9' ? (
            <span>
              <span style={{ color: '#ff0000' }}>签收异常</span>
              <span style={{ paddingRight: 5 }}>
                ({transportOrderInfo.abnormalReason}
                {transportOrderInfo.abnormalMsg ? `:${transportOrderInfo.abnormalMsg}` : ''})
              </span>
              {errorFilesList.length ? (
                <Badge size="small" count={errorFilesList.length > 1 ? errorFilesList.length : 0}>
                  <Image
                    preview={{ visible: false }}
                    width={50}
                    height={30}
                    src={`${envHost}logistics/fileUploadBase/download?id=${errorFilesList?.[0]}`}
                    onClick={() => {
                      setIsUrl(false);
                      setImgIds(errorFilesList);
                      setTimeout(() => {
                        setVisible(true);
                      }, 100);
                    }}
                  />
                </Badge>
              ) : (
                ''
              )}
            </span>
          ) : !signData.otherValue ? (
            ''
          ) : (
            <span>签收正常</span>
          )}
        </div>
        <div className={styles.signTime}>
          <span className={styles.signLabel}>签收时间：</span>
          <span>{signData?.timeValue}</span>
        </div>
        <div className={styles.signTime}>
          <span className={styles.signLabel}>签收人：</span>
          <span>
            {signData?.nodeRemark}
            {signData?.otherValueRemark}
          </span>
        </div>
        <div className={styles.signAddr}>
          <span className={styles.signLabel}>签收地址：</span>
          <span>{signData?.addressValue}</span>
        </div>
      </div>
    </>
  );
}
