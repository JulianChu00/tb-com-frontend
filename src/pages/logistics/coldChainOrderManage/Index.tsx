//运输单管理---冷链
import React from 'react';



const data=[
{
  transportPermitFileId: "4beaa8ed6d03411abcffce765b29e208",//运输单编号
  ywType: "食品冷链订单",//业务类型
  orderType: '24小时',//订单类型
  carrierName: "南京邦尼物流有限公司",//承运商
  carId:'苏A889991',//车配号
  legalPerson: "张志祥",//驾驶员
  phone: "15905150891",//联系方式
  ktTime: "2022-07-21",//靠台时间
  status: '',
  address: "江苏自贸区南京片区浦滨路320号科创一号大厦B812",//装货地址
  contractStartTime: "2022-07-21",
  contractStatus: "0",
  createBy: null,
  createTime: null,
  id: 99,
  
  params: {},
  phone: "15905150891",
  qualification: "私营企业",
  registrationMoney: "800万",
  registrationTime: "2020-10-16",
  remark: null,
  searchValue: null,
  updateBy: null,
  updateTime: "2022-07-22 13:57:14",
},
{
  address: "安徽省马鞍山市和县乌江工业园通江大道18号",
  businessLicenseFileId: "707f3b6452db47ffb08775a2b5eb7c1c",
  carrierName: "马鞍山开物物流有限公司",
  contractEndTime: "2022-01-01",
  contractStartTime: "2022-01-01",
  contractStatus: "0",
  createBy: null,
  createTime: null,
  id: 100,
  legalPerson: "王振坤",
  params: {},
  phone: "15905150891",
  qualification: "私营企业",
  registrationMoney: "800万",
  registrationTime: "2018-01-30",
  remark: null,
  searchValue: null,
  transportPermitFileId: "88c2b0f6308b43a2a1dbceb638402d72",
  updateBy: null,
  updateTime: "2022-07-22 15:15:25",
}]

export default function Index() {
  return (
    <div>运输单管理---冷链</div>
  )
}

