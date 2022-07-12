import mockjs from 'mockjs';
import type { Request, Response } from 'express';

const getTemplateList = (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'list|100': [{
        'planId|1-100': 150,
        'planCode|1-100000': 1000,
        planName: '计划名称',
        'planType|0-2':1,
        'planStrategy|0-2':0,
        'planLimit|1-4':1,
        createPerson:'张三',
        'planStatus|0-2':1,
        'isEffect|0-1':0,
        templateFields:[{
        'isChecked|true-false':false,
        templateName:'模板名称1',
        templateId:'模板id',
        }],
        'approvalStrategy|0-1':0,
        'approvalRule|0-1':0,
        'approvalQuota|1-200':12,
        remark:'备注说明'
      }],
      TotalCount:100,
      pageNo:1,
      pageSize:50
    }),

  });
};

const getTaskList = (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'Items|12': [{
        'taskId|1-100': 150,
        'taskCode|0-2': 1,
        createTime: '2022-12-23',
        fodderStartTime: '2022-12-23',
        fodderEndTime: '2022-12-23',
        taskEndTime: '2022-12-23 23:59:59',
        'status|0-1':1,
      }],
    }),

  });
};
const getTaskDetail = (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'Items': [{
        companyName: '公司主体1',
        zone: '安徽大区-淮北战区',
        companyType: '母猪场',
        userList:[{
          userName:'张三',
          userId:'11'
          },{
            userName:'李四',
            userId:'22'
          }]
      },{
        companyName: '公司主体2',
        zone: '安徽大区-淮北战区',
        companyType: '母猪场',
        userList:[{
          userName:'张三',
          userId:'11'
          },{
            userName:'李四',
            userId:'22'
          }]
      },{
        companyName: '公司主体3',
        zone: '安徽大区-六安战区',
        companyType: '母猪场',
        userList:[{
          userName:'张三',
          userId:'11'
          },{
            userName:'李四',
            userId:'22'
          }]
      },{
        companyName: '公司主体4',
        zone: '安徽大区-六安战区',
        companyType: '母猪场',
        userList:[{
          userName:'张三',
          userId:'11'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          },{
            userName:'李四',
            userId:'22'
          }]
      }],
    }),

  });
};
const getTemplateFieldList = (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'Items|16': [{
        'templateName|1-50':4,
        'templateId|1-500':45,
      }],
    }),

  });
};
const getAuthUserList= (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'rows|100': [{
        'key|1-1000000': 100,
        authArray: [0,0],
        userId: '1111',
        orgInfo:'史记生物',
        userName:'张三',
        loginCode:'02029999',
        fodderAuthCreateTime:'2022-12-23 23:59:59',
      }],
      TotalCount:100,
      pageNum:1,
      pageSize:50
    }),
  });
};
const getApproveList=(_: Request,res: Response)=>{
  return res.json({
    data:mockjs.mock({
      'rows|100':[{
        summaryId:'12345',
        summaryCode:'2345',
        processId:'345',
        productUnitId:'怀远服务部',
        productUnitName:'小明',
        taskName:'学习',
        'status|0-3':1,
        createTime:'2022-1-22 10:00:00',
        userName:'小江',//详情-审批人
        remark:'同意', //OA流程流转意见
        taskCode:'1234',//子任务编号
        orgId:'789',
        shenPiGuanLianJiHuaId:'6666',
        planName:'猪场屠宰'
      }],
    }),
  });
};
const getFodderList= (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'Items': [{
        'fodderId|1-1000':122,//饲料Id
        fodderName:808,//饲料名称
      },{
        'fodderId|1-1000':122,//饲料Id
        fodderName:818,//饲料名称
      }],
    }),
  });
};

const getReportList= (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'Items|3': [{
        taskInfo:'计划名称',
        taskCode:'任务编号',
        'taskId|1-1000':199,
        children:[{
          userName:'张三',
          userId:'1111',
          'status|0-1':0,
          submitTime:'2022-02-02 23:23:23',
          orgName:'泰安战区',
        }]
      }],
    }),
  });
};
const getSummaryDetailById=(_: Request,res: Response)=>{
  return res.json({
    data:mockjs.mock({
      'rows':[{
        fodderId:'1',//
        submitMan:'张三',//上报人
        feedId:4567,//料号
        fodderReferenceNumber: 345678,//参考值
        fodderPlanNumber:34.78,//上报量
        submitTime: '2022-02-02 23:23:23',//上报时间
        fodderFactoryName:'怀远服务部',//饲料代工厂
        fodderFactoryId: '5767349',
        reportSource:1,
      },{
        fodderId:'1',//
        submitMan:'张三',//上报人
        feedId:808,//料号
        fodderReferenceNumber: 348,//参考值
        fodderPlanNumber:34.8,//上报量
        createTime: '2021-02-02 23:23:23',//上报时间
        fodderFactoryName:'史记服务部',//饲料代工厂
        fodderFactoryId: '576749',
        reportSource:1,
      },{
        fodderId:'2',//
        submitMan:'李四',//上报人
        feedId:45,//料号
        fodderReferenceNumber: 345678,//参考值
        fodderPlanNumber:34.78,//上报量
        createTime: '2022-02-02 23:23:23',//上报时间
        fodderFactoryName:'怀远服务部',//饲料代工厂
        fodderFactoryId: '5767349',
        reportSource:0,
      },{
        fodderId:'2',//
        submitMan:'李四',//上报人
        feedId:47,//料号
        fodderReferenceNumber: 378,//参考值
        fodderPlanNumber:36,//上报量
        createTime: '2022-03-02 23:23:23',//上报时间
        fodderFactoryName:'安徽服务部',//饲料代工厂
        fodderFactoryId: '57649',
        reportSource:0,
      },{
        fodderId:'3',//
        submitMan:'王麻子',//上报人
        feedId:4,//料号
        fodderReferenceNumber: 38,//参考值
        fodderPlanNumber:39,//上报量
        createTime: '2022-01-02 23:23:23',//上报时间
        fodderFactoryName:'南京服务部',//饲料代工厂
        fodderFactoryId: '58349',
        reportSource:0,
      }],
    }),
  });
};
const getSummaryFeed=(_: Request,res: Response)=>{
  return res.json({
    data:mockjs.mock({
      "rows":[{
            "fodderMap":
            {
                "未指定代工厂":
                [
                    {
                        "fodderId": "858",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "989",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "969",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "979",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "878",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "818",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "828",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "800",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "838",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "999",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "868",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    },
                    {
                        "fodderId": "848",
                        "fodderFactoryName": "未指定代工厂",
                        "fodderPlanNumber": 0,
                        "fodderReferenceNumber": 0
                    }
                ]
            },
            "zone3Name": "和含服务部",
            "zone3": "F6128357-ECAC-4809-8755-F67113D03B78",
            "zone1Name": "安徽大区",
            "zone1": "BC1EC602-A399-40EC-96A4-E8F2E1299F6C"
        }]
    }),
  });
};
//个体猪
const getPigFiles=(_: Request,res: Response)=>{
  return res.json({
    data:mockjs.mock({
      'rows':[{
        reference: '开发中...',
        pigNum: 'O1283',
        earsNum: 'A124',
        outOrd: '2019030-李威光',
        sapOrd: '2208769',
        position: '妊娠舍-1',
        yearDay: 326,
        liYear: 6,
        bornData: '2018-06-26',
        putYear: 45,
        inputData: '2022-12-2',
        bornState: '已配种',
        stateDate: '2022-3-4(12)',
        preBorn: '2022-3-3',
        stateIoo: '在养'
      },{
        reference: '开发中...',
        pigNum: 'O1283',
        earsNum: 'A124',
        outOrd: '2019030-李威光',
        sapOrd: '2208769',
        position: '妊娠舍-1',
        yearDay: 326,
        liYear: 6,
        bornData: '2018-06-26',
        putYear: 45,
        inputData: '2022-12-2',
        bornState: '已配种',
        stateDate: '2022-3-4(12)',
        preBorn: '2022-3-3',
        stateIoo: '在养'
      },{
        reference: '开发中...',
        pigNum: 'O1283',
        earsNum: 'A124',
        outOrd: '2019030-李威光',
        sapOrd: '2208769',
        position: '妊娠舍-1',
        yearDay: 326,
        liYear: 6,
        bornData: '2018-06-26',
        putYear: 45,
        inputData: '2022-12-2',
        bornState: '已配种',
        stateDate: '2022-3-4(12)',
        preBorn: '2022-3-3',
        stateIoo: '在养'
      },{
        reference: '开发中...',
        pigNum: 'O1283',
        earsNum: 'A124',
        outOrd: '2019030-李威光',
        sapOrd: '2208769',
        position: '妊娠舍-1',
        yearDay: 326,
        liYear: 6,
        bornData: '2018-06-26',
        putYear: 45,
        inputData: '2022-12-2',
        bornState: '已配种',
        stateDate: '2022-3-4(12)',
        preBorn: '2022-3-3',
        stateIoo: '在养'
      },{
        reference: '开发中...',
        pigNum: 'O1283',
        earsNum: 'A124',
        outOrd: '2019030-李威光',
        sapOrd: '2208769',
        position: '妊娠舍-1',
        yearDay: 326,
        liYear: 6,
        bornData: '2018-06-26',
        putYear: 45,
        inputData: '2022-12-2',
        bornState: '已配种',
        stateDate: '2022-3-4(12)',
        preBorn: '2022-3-3',
        stateIoo: '在养'
      }],
    }),
  });
};
export default {
  'GET  /fodder/plan/getTemplateList': getTemplateList,
  'GET  /fodder/plan/getTaskList': getTaskList,
  'GET  /fodder/plan/getTaskDetail': getTaskDetail,
  'GET  /fodder/plan/getTemplateFieldList': getTemplateFieldList,
  'GET  /common/getAuthUserList': getAuthUserList,
  'GET  /fodder/getFodderList': getFodderList,
  'GET  /fodder/report/getTaskDetail': getReportList,
  'GET  /fodder/approve/getApproveList': getApproveList,
  'GET  /fodder/summary/getSummaryDetailById': getSummaryDetailById,
  'GET  /fodder/summary/getFactorySummary': getSummaryFeed,
  'GET  /fodder/report/getPigFiles': getPigFiles,
};