/*
 * @fileTile: 冷链-调度界面
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-23 11:38:46
 * @LastEditTime: 2022-07-28 08:40:30
 */
import React, { useState } from 'react'
import CustomerTable from './components/CustomerTable'
import CarTable from './components/CarTable'
import BasicMsg from './components/BasicMsg'
import { Button, Space, notification } from 'antd'
import { getMomentDate } from '@/utils/utils'
import {LeftOutlined } from '@ant-design/icons';

import styles from './dispatch.less'
import DispatchResultModal from './components/DispatchResultModal'
const orderInfo = {
  orderNo: '订单号111',
  schedulingInfoList: [{
    carrier: '承运商111',
    transportOrderNo: '运输单号',

    plateNumber: '苏A88888',
    driverName: '驾驶员11',
    mobilePhone: '15626337465',
    remarks: '备注111',
  }],//调度信息列表
  orderInfo: {
    orderId: '订单id',
    salesOrderNo: '销售订单号',
    abutmentTime: '2022-09-22',
    loadingPlace: '装货地点',
    orderType: '24',
    freightAttribution: '运费归属',
    createBy: '创建人',
    createTime: '2022-04-23',
    updateBy: '更新人',
    updateTime: '200-03-04',
    urgentStatus: '是',
    remark: '备注说明',
  },//订单信息
  orderDetailList: [{
    salesman: '业务员11',
    salesmanTelephone: '业务员联系方式',
    salesmanOrderTime: '2022-04-23',
    customeName: '客户名称',
    customerTelephone: '客户联系方式',
    deliveryTime: '2022-05-02',
    customerAddr: '卸货地点',
    goods: [{
      goodsId: '货物Id',
      typeOfGoods: '货物类型',
      productLevel: '产品级别',
      goodsNumber: '数量',
      goodsWeight: '重量',
    }],
  },
  {
    salesman: '业务员22',
    salesmanTelephone: '业务员联系方式',
    salesmanOrderTime: '2022-04-23',
    customeName: '客户名称',
    customerTelephone: '客户联系方式',
    deliveryTime: '2022-05-02',
    customerAddr: '卸货地点',
    goods: [{
      goodsId: '货物Id',
      typeOfGoods: '货物类型',
      productLevel: '产品级别',
      goodsNumber: '',
      goodsWeight: '',
    }],
  }]//订单详情
}
export default function DispatchPage(props:any) {
  const { orderNo } = props.location.query; // url传递的参数

  const [basicForm, setBasicForm] = useState(null)
  const [orderDetail, setOrderDetail] = useState(orderInfo) //订单详情数据
  const [dispatchVisible, setDispatchVisible] = useState(false) //订单详情数据
  const [dialogObj, setDialogObj] = useState({
    msg: '',
    transportOrderNo: '',
    drivers: '',
    smsFlag: '',
  }) //订单详情数据

  const [editingKey, setEditingKey] = useState('');//当前编辑的客户

  // 修改订单
  const submitData = () => {
    // basicForm.submit()
    const { orderDetailList } = orderDetail
    if (editingKey.toString()) {
      notification.warning({
        message: '提示',
        description: `第${editingKey + 1}条数据没保存哦`

      })
    }
    let editGood = []
    for (let i = 0; i < orderDetailList.length; i++) {
      let goods = orderDetailList[i].goods;
      for (let j = 0; j < goods.length; j++) {
        let goodsObj = goods[j];
        const { typeOfGoods, productLevel, goodsNumber, goodsWeight } = goodsObj;
        if (!typeOfGoods || !productLevel || !goodsNumber || !goodsWeight) {
          editGood.push({
            ...goodsObj,
            index: orderDetailList[i].index
          })
        }

      }
    }
    if (editGood.length) {
      notification.warning({
        message: '提示',
        description: <>
          第
          {
            editGood.map((it) => {
              return <span>【{it.index + 1}】</span>
            })
          }
          条数据未保存哦
        </>

      })
    }
    setDialogObj({
      msg: '订单修改成功',
      transportOrderNo: 'ssssss',
      drivers: '司机',
      smsFlag: 'N',
    });
    setDispatchVisible(true)

  }
  // 调度安排
  const handleOrderSchedule = () => {
    setDialogObj({
      msg: '订单修改成功',
      transportOrderNo: 'ssssss',
      drivers: '司机',
      smsFlag: 'Y',
    });
    setDispatchVisible(true)

  }
  const updateOrderDetail = (val: any, name: string) => {
    setOrderDetail({
      ...orderDetail,
      [name]: val
    })
  }
  const dispatchProps = {
    dispatchVisible,
    dialogObj,
    setDispatchVisible
  }
  return (
    <div className={styles.dispatchWarp}>
      {dispatchVisible ? <DispatchResultModal {...dispatchProps} /> : ''}
      <Space align="baseline" className={styles.pageHeader}>
        <div
          onClick={() => {
            history.go(-1);
          }}
        >
          <LeftOutlined />
          订单&调度详情：{orderNo}（
          <span style={{ color: '#1890ff' }}>
            调度待处理
          </span>
          ）
        </div>
      </Space>
      <CarTable schedulingInfoList={orderDetail.schedulingInfoList} />
      <BasicMsg
        orderInfo={{
          ...orderDetail.orderInfo,
          abutmentTime: getMomentDate(orderDetail.orderInfo.abutmentTime),
          createTime: getMomentDate(orderDetail.orderInfo.createTime),
        }}
        setBasicForm={setBasicForm}
        updateOrderDetail={updateOrderDetail} />
      <CustomerTable
        orderDetailList={orderDetail.orderDetailList}
        editingKey={editingKey}
        updateOrderDetail={updateOrderDetail}
        setEditingKey={setEditingKey}
      />
      <div className={styles.btnWarp}>
        <Space>
          <Button type='primary' htmlType="submit" onClick={submitData}>修改订单</Button>
          <Button type='primary' htmlType="submit" onClick={handleOrderSchedule}>调度安排</Button>
          <Button type='primary' htmlType="submit" onClick={() => { basicForm.submit() }}>取消订单</Button>

        </Space>
      </div>

    </div>
  )
}
