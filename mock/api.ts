/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-12 08:50:17
 * @LastEditTime: 2022-07-15 15:47:59
 */
import mockjs from 'mockjs';
import type { Request, Response } from 'express';

const getMenuList = (_: Request, res: Response) => {
  return res.json({
    data: mockjs.mock({
      'data': [{
        "path": "/basic",
        "component": null,

        "title": "基础信息管理",
        "icon": "AuditOutlined",
        "children": [{
          "path": "/basic/carrier",
          "component": "./basicManage/carrierManage/Index",
          "title": "承运商管理",
          "icon": "",
        }]
      }, {
        "path": "/logistics",
        "component": null,
        "title": "物流模块",
        "icon": "BarsOutlined",
        "children": [{
          "path": "/logistics/file",
          "component": "./logistics/fileManage/Index",
          "title": "文件管理",
          "icon": "",
        }, {
          "path": "/logistics/order",
          "component": "./logistics/orderListManage/Index",
          "title": "订单管理",
          "icon": "",
        }]
      }, {
        "path": "/systemManage",
        "component": null,
        "title": "系统管理",
        "icon": "SettingOutlined",
        "children": [{
          "path": "/systemManage/user",
          "component": "./system/userManage/Inde",
          "title": "用户管理",
          "icon": "",
        }, {
          "path": "/systemManage/role",
          "component": "./system/roleManage/Index",
          "title": "角色管理",
          "icon": "",
        }, {
          "path": "/systemManage/menu",
          "component": "./system/menuManage/Index",
          "title": "菜单管理",
          "icon": "",
        }]
      },]
    }),

  });
};

export default {
  'GET  /system/menu/getRouters': getMenuList,
};