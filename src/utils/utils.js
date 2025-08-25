/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-19 08:32:28
 * @LastEditTime: 2024-07-22 13:52:16
 */

import { useEffect, useState, useRef } from 'react';
import { message } from 'antd';
import axios from 'axios';
import { getToken } from '@/utils/session';
import { DOWNLOAD_URL } from './common';
import moment from 'moment';
import { isEmpty } from 'lodash';
import CryptoJS from 'crypto-js'; //引入

// 系统token名
const SYSTEM_TOKEN = 'breedToken';
/**
 * @description: 格式化日期
 * @param 日期字符串：2022-02-23
 * @return {*}
 * @author: zsf
 */
export function getMomentDate(dateString) {
  if (!dateString) return '';
  return moment(dateString);
}
/**
 * @description:
 * @param {*} state  对象 返回类似setState功能 回调函数中获取最新数据
 * @return {*}
 * @author: zsf
 */
export function useCallbackState(state) {
  const cbRef = useRef();
  const [data, setData] = useState(state);

  useEffect(() => {
    cbRef.current && cbRef.current(data);
  }, [data]);

  return [
    data,
    function (val, callback) {
      cbRef.current = callback;
      setData(val);
    },
  ];
}

/**
 * @description: 将键值对象转换为FormData对象
 * @param {*} params 键值对象
 * @return {*}
 * @author: zsf
 */
export function paramsToFormData(params) {
  const formData = new FormData();
  Object.keys(params).forEach((key) => {
    formData.append(key, params[key]);
  });
  return formData;
}

/**
 * @description: antd表格排序处理
 * @param sort 处理前数据
 * @return 后端接口需要的数据形式
 */
export function sortItemFunction(sort, defalutItem) {
  return {
    Name: sort.field || defalutItem,
    Direction: sort.order === 'ascend' ? 'asc' : 'desc',
  };
}

// }
/**
 * @description: 查找树节点
 * @param {string} value 模糊匹配搜索关键字
 * @param {any} arr  树形数据
 * @param {string} searchName  需匹配的字段
 * @return {*} 树形数据----查找的节点带标记：isSelected：true
 * @author: zsf
 */
export function searchmapTree(value, arr, searchName) {
  let newarr = [];
  arr.forEach((element) => {
    if (element[searchName] && element[searchName].indexOf(value) > -1) {
      // 判断条件
      newarr.push({
        ...element,
        isSelected: true,
      });
    } else if (element.children && element.children.length > 0) {
      let redata = searchmapTree(value, element.children, searchName);
      if (redata && redata.length > 0) {
        let obj = {
          ...element,
          isSelected: false,
          children: redata,
        };
        newarr.push(obj);
      }
    } else {
      newarr.push({
        ...element,
        isSelected: false,
      });
    }
  });
  return newarr;
}
/**
 * @description: 获取树形数据中isSelected为true的parentCode作为展开key
 * @param {*} 树形数据
 * @return {*} 返回选中状态数据的ParentCode
 * @author: zsf
 */
export function getParentId(list) {
  for (let i in list) {
    if (list[i].isSelected) {
      let newData = [''];
      newData = [list[i].Key];
      return newData;
    }
    if (list[i].Children) {
      let node = [];
      node = getParentId(list[i].Children);
      if (node !== undefined) {
        return node.concat(list[i].Key);
      }
    }
  }
}

/**
 * @description: 递归遍历数据 组织成需要的类型 给每个Children数据添加一个ParentCode\默认全都是未选中isSelected:false
 * @param {*} 数据对象 ：{...org}
 * @return {*} 新数据对象：{...org,ParentCode,isSelected,(Children)}
 * @author: zsf
 */
export function getMapTree(org, searchName) {
  const haveChildren = Array.isArray(org.Children) && org.Children.length > 0;
  const { Children, ...restOrg } = org;
  let data = {
    ...restOrg,
    ParentCode: '0',
    isSelected: false,
  };
  if (haveChildren) {
    data.Children = org.Children.map((i) => {
      return {
        ...getMapTree(i),
        ParentCode: org[searchName],
        isSelected: false,
      };
    });
  }
  return data;
}

/**
 * @description: 获取当前星期几
 * @param {*} moment
 * @return {*}
 * @author: zsf
 */
export function getWeekDay(date) {
  let week = moment(date).day();
  switch (week) {
    case 1:
      return '星期一';
    case 2:
      return '星期二';
    case 3:
      return '星期三';
    case 4:
      return '星期四';
    case 5:
      return '星期五';
    case 6:
      return '星期六';
    case 0:
      return '星期日';
  }
}
/**
 * @description: 平铺树形数组
 * @param {Array} tree 原树数据
 * @return {Array} array 新数组
 */
export function flatTree(tree) {
  const dataList = [];
  const generateList = (data) => {
    for (let i = 0; i < data.length; i++) {
      const node = data[i];
      dataList.push(node);
      if (node.children) {
        generateList(node.children);
      }
    }
  };
  generateList(tree);
  return dataList;
}
/**
 * @description: 公司列表查找树节点
 * @param {string} value 模糊匹配搜索关键字
 * @param {any} arr  树形数据
 * @param {string} searchName  需匹配的字段
 * @return {*} 树形数据----查找的节点带标记：isSelected：true,获得其parentCode
 * @author: yxr
 */
export function searchmapcompanyTree(value, gData, searchName) {
  const dataList = [];
  let searchArr = [];
  const generateList = (data) => {
    // tree树片扁平化
    for (let i = 0; i < data.length; i++) {
      const node = data[i];
      dataList.push(node);
      if (node.children) {
        generateList(node.children);
      }
    }
  };
  generateList(gData); // tree树片扁平化

  const getsearchParentKey = (key, tree) => {
    // 获取父元素key
    let parentKey;
    if (tree) {
      for (let i = 0; i < tree.length; i++) {
        const node = tree[i];
        if (node.children) {
          if (node.children.some((item) => item.id === key)) {
            parentKey = node.id.toString();
          } else if (getsearchParentKey(key, node.children)) {
            parentKey = getsearchParentKey(key, node.children);
          }
        }
      }
    }
    return parentKey;
  };
  const expandedKeysList = dataList
    .map((item) => {
      if (item[searchName] && item[searchName].indexOf(value) > -1) {
        return getsearchParentKey(item.id, gData);
      }
      return null;
    })
    .filter((item, index, self) => item && self.indexOf(item) === index);
  return expandedKeysList;
}

/**
 * @description: 获取选择的公司
 * @param {*}
 * @return {*}
 * @author: zsf
 */
export function getCompany() {
  let currentCompany = localStorage.getItem('company');

  return currentCompany ? JSON.parse(currentCompany) : [];
}

// antd DatePicker只能选当前日期下个月第一天到最后一天
export function disabledTodayAfter(current) {
  const day1 = moment().add(1, 'months').startOf('month');
  const day2 = moment().add(1, 'months').endOf('month');
  return current < day1 || current > day2;
  // return current && current < moment().endOf('day');
}
// 下载文件
export function downloadUrl(url, name) {
  const aLink = document.createElement('a');
  document.body.appendChild(aLink);
  aLink.href = url;
  aLink.download = name;
  aLink.click();
  document.body.removeChild(aLink);
}
// get请求导出数据
export function exportData(url, params, callback, name, method) {
  axios({
    method: method || 'get',
    url: url,
    responseType: 'blob',
    timeout: 600 * 1000,
    [method ? 'data' : 'params']: {
      ...params,
    },
    headers: {
      Authorization: getToken(),
    },
  })
    .then((response) => {
      if (response.data) {
        let blob = new Blob([response.data], { type: 'application/vnd.ms-excel,charset=utf-8' });
        let url = window.URL.createObjectURL(blob);
        downloadUrl(url, `${name}`);
        if (callback) {
          callback(false);
        }
        message.success('导出成功');
      } else {
        message.error('下载失败');
        if (callback) {
          callback(false);
        }
      }
    })
    .catch((err) => {
      message.error('接口超时咯，下载失败');
      callback(false);
    });
}

// get请求导出数据
export function exportFile(url, params, name, callback) {
  axios({
    method: 'get',
    url: url,
    responseType: 'blob',
    timeout: 600 * 1000,
    params: {
      ...params,
    },
    headers: {
      Authorization: getToken(),
    },
  })
    .then((response) => {
      if (response.data) {
        let blob = new Blob([response.data]);
        let url = window.URL.createObjectURL(blob);
        //文件扩展名的正则表达式
        const patternFileExtension = /\.([0-9a-z]+)(?:[\?#]|$)/i;
        //获得文件扩展名
        const fileExtension = name.match(patternFileExtension);
        if (fileExtension) {
          downloadUrl(url, `${name}`);
        } else {
          downloadUrl(url, `${name}.${response.headers['content-disposition'].split('.').pop()}`);
        }
        if (callback) {
          callback(false);
        }
        message.success('导出成功');
      } else {
        message.error('下载失败');
        if (callback) {
          callback(false);
        }
      }
    })
    .catch((err) => {
      message.error('接口超时咯，下载失败');
      callback?.(false);
    });
}
/**
 * @description: 获取url参数
 * @param  url: http://localhost:8000/#/report/list?username=111&password=222
 * @return {*} obj:{username:111,password:222}
 * @author: zsf
 */
export const getQuery = (url) => {
  // str为？之后的参数部分字符串
  const str = url.substr(url.indexOf('?') + 1);
  // arr每个元素都是完整的参数键值
  const arr = str.split('&');
  // result为存储参数键值的集合
  const result = {};
  for (let i = 0; i < arr.length; i++) {
    // item的两个元素分别为参数名和参数值
    const item = arr[i].split('=');
    result[item[0]] = item[1];
  }
  return result;
};

// 数组对象去重
export const removeDuplicateObj = (arr, field) => {
  let obj = {};
  arr = arr.reduce((newArr, next) => {
    obj[next[field]] ? '' : (obj[next[field]] = true && newArr.push(next));
    return newArr;
  }, []);
  return arr;
};

// 只有这角色名包含这写的，才能进行填报的提交按钮
export const isCanSumbitFn = (roleName) => {
  let onOff = false;
  if (roleName.indexOf('技术员') > -1 || roleName.indexOf('内勤') > -1) {
    onOff = true;
  }
  return onOff;
};
/**
 * @description: 生成随机字符串
 * @param {*} len 想要生成的字符串长度
 * @return {*}
 * @author: zsf
 */
export const randomString = (len) => {
  len = len || 32;
  let $chars = '0123456789';
  let maxPos = $chars.length;
  let pwd = '';
  for (let i = 0; i < len; i++) {
    pwd += $chars.charAt(Math.floor(Math.random() * maxPos));
  }
  return Number(pwd);
};
// 只有这角色名包含这写的，才能进行汇总的提交按钮，汇总的退回按钮和对应页面的写入权限
export const isCanSumbitAllFn = (roleName) => {
  let onOff = false;
  if (roleName.indexOf('内勤') > -1 && roleName.indexOf('省区内勤') === -1) {
    onOff = true;
  }
  return onOff;
};
// 按照field分类
export function groupArr(list, field) {
  if (!list.length) return [];
  let fieldList = [];
  let groupList = [];
  // 获取数组指定字段值，并去重
  list.map((element) => {
    if (fieldList.indexOf(element[field]) === -1) {
      fieldList.push(element[field]);
    }
  });
  for (let i = 0; i < fieldList.length; i++) {
    //过滤出匹配到的数据
    let arr = list.filter((element) => {
      return element[field] === fieldList[i];
    });
    groupList.push({
      fodderName: arr[0][field],
      list: arr,
    });
  }
  return groupList;
}
/**
 * @description: 按照中文排序
 * @param {*} param1 上一条数据字段
 * @param {*} param2 下一条数据字段
 * @return {*}
 * @author: zsf
 */
export function compareFunc(param1, param2) {
  //如果两个参数均为字符串类型
  if (typeof param1 == 'string' && typeof param2 == 'string') {
    return param1.localeCompare(param2);
  }
}
/**
 * @description: 获取标准日期展示
 * @param {*} date moment日期
 * @return {*}
 * @author: zsf
 */
export function getFormatDate(date, formate = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return '';
  const dateFormat = formate;
  const newDate = date ? moment(date).format(dateFormat) : '';
  return newDate;
}
/**
 * @description: 排序参数
 * @param {*} sorter
 * @return {*}
 * @author: zsf
 */
export const pageSort = (sorter) => {
  let sortList = {};
  for (const key in sorter) {
    if (sorter[key] && sorter[key] === 'descend') {
      sortList = { sortBy: key, desc: true };
    }
    if (sorter[key] && sorter[key] === 'ascend') {
      sortList = { sortBy: key, desc: false };
    }
  }
  return sortList;
};
/**
 * @description: 将key value对象 转换成数组list
 * @param {*} data {A:B}
 * @return {*} [{value:A,label:B}]
 * @author: zsf
 */
export function getSelectData(data) {
  let res = [];
  for (let key in data) {
    res.push({
      value: key,
      label: data[key],
    });
  }
  return res;
}
/**
 * @description: 下载物流订单模板
 * @return {*}
 * @author: zsf
 */
export function downloadFile() {
  downloadUrl(DOWNLOAD_URL, '');
}

export function getIdListForTree(list, idList) {
  Array.isArray(list) &&
    list.forEach((item) => {
      idList.push(item.key);
      getIdListForTree(item.children, idList);
    });
}

export function getKey(list) {
  let idList = [];
  getIdListForTree(list, idList);
  return idList;
}
/**
 * @description: 获取当前日期
 * @return {*}
 * @author: zsf
 */
export function getCurrentDate(formate, _date) {
  const date = _date ? new Date(_date) : new Date();
  const year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  month = month > 9 ? month : '0' + month;
  day = day < 10 ? '0' + day : day;

  // date.getYear(); // 获取当前年份(2 位)
  // date.getFullYear(); // 获取完整的年份(4 位, 1970-????)
  // date.getMonth(); // 获取当前月份(0-11,0 代表 1 月)
  // date.getDate(); // 获取当前日(1-31)
  // date.getDay(); // 获取当前星期 X(0-6,0 代表星期天)
  // date.getTime(); // 获取当前时间(从 1970.1.1 开始的毫秒数)
  // date.getHours(); // 获取当前小时数(0-23)
  // date.getMinutes(); // 获取当前分钟数(0-59)
  // date.getSeconds(); // 获取当前秒数(0-59)
  // date.getMilliseconds(); // 获取当前毫秒数(0-999)
  // date.toLocaleDateString(); // 获取当前日期
  // date.toLocaleTimeString(); // 获取当前时间
  // date.toLocaleString(); // 获取日期与时间
  if (formate == 'YY-MM-DD') {
    return year + '-' + month + '-' + day;
  } else if (formate == 'MM-DD') {
    return month + '-' + day;
  } else if (formate == 'YYMMDD') {
    return '' + year + month + day;
  } else if (formate == 'MMDD') {
    return '' + month + day;
  } else if (formate == 'YYMM') {
    return '' + year + month;
  }
}

/**
 * @description: 四舍五入保留两位小数，不够位补0
 * @return {*}
 * @author: zsf
 */
export function limitTwoDecimal(num) {
  let result = parseFloat(num);
  if (isNaN(result)) {
    return '';
  }
  result = Math.round(num * 100) / 100;
  let s_x = result.toString();
  let pos_decimal = s_x.indexOf('.'); // 小数点索引
  // 当整数时，pos_decimal = -1, 小数位自动补0
  if (pos_decimal < 0) {
    pos_decimal = s_x.length;
    s_x += '.';
  }
  // 当整数长度 < 小数点索引 + 2时，补0
  while (s_x.length <= pos_decimal + 2) {
    s_x += '0';
  }
  return s_x;
}

/**
 * @description: 设置价格限制小数位数(小数点后面两位数)
 * @return {*}
 * @author: zsf
 */
export function limitDecimalPoint(value) {
  let reg = /^(-)*(\d+)\.(\d\d).*$/;
  return `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, '').replace(reg, '$1$2.$3');
}

/**
 * @description: 设置价格过滤掉非数字的输入
 * @return {*}
 * @author: zsf
 */
export function priceFilterNoNum(value) {
  let reg = /^(-)*(\d+)\.(\d\d).*$/;
  return value.replace(/[^\.\d]/g, '').replace(reg, '$1$2.$3');
}
// 判断对象中是否每一项都有值
export function objectValueAllEmpty(object) {
  let isEmpty = true;
  Object.keys(object).forEach(function (x) {
    if (object[x] === null || !object[x]) {
      isEmpty = false;
    }
  });
  if (isEmpty) {
    //全有值
    return true;
  }
  return false;
}
// 根据身份证号获取出生日期
export function getBirth(idCard) {
  let birthday = '';
  if (idCard != null && idCard != '') {
    if (idCard.length == 15) {
      birthday = '19' + idCard.slice(6, 12);
    } else if (idCard.length == 18) {
      birthday = idCard.slice(6, 14);
    }
    // $1,$2表示匹配中之后相应的分组
    // console.log(birthday.match(/(.{4})(.{2})(.{2})/))
    birthday = birthday.replace(/(.{4})(.{2})/, '$1-$2-');
    //通过正则表达式来指定输出格式为:1990-01-01
  }
  return birthday;
}

/**
 * 格式化字典接口数据成valueEnum格式（对象格式）
 * @param {*} data {dictValue: "1",dictLabel: "第三方公司车辆"}
 * @returns obj {"1":"第三方公司车辆"}
 */
export function formatDictData(data) {
  let obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].dictValue] = data[i].dictLabel;
  }
  return obj;
}

// 表格多行合并
export function getRowSpanData(dataSource, field1, filed2) {
  // 先按照大区排序 以免合并行数据时发生错乱
  let data = dataSource.sort((a, b) => {
    return compareFunc(a[field1], b[field1]);
  });

  const new_list = data.map((item, index) => {
    return {
      ...item,
      index,
    };
  });
  let zones = new_list.map((item) => item[field1]);
  let zones3 = new_list.map((item) => `${item[field1]}-${item[filed2]}`);
  let obj = {};
  zones.forEach((item) => {
    obj[item] = obj[item] + 1 || 1;
  });
  let obj3 = {};
  zones3.forEach((item) => {
    obj3[item] = obj3[item] + 1 || 1;
  });
  // 按照大区名称合并行
  let dataList = new_list.map((item, index) => {
    let weizhi = zones.findIndex((cur) => {
      return cur == item[field1];
    });

    let weizhi3 = zones3.findIndex((cur) => {
      return cur == `${item[field1]}-${item[filed2]}`;
    });

    if (weizhi == index) {
      if (obj[item[field1]] > 1) {
        item.rowSpan = obj[item[field1]];
      }
    } else {
      item.rowSpan = 0;
    }

    if (weizhi3 == index) {
      if (obj3[`${item[field1]}-${item[filed2]}`] > 1) {
        item.rowSpan2 = obj3[`${item[field1]}-${item[filed2]}`];
      }
    } else {
      item.rowSpan2 = 0;
    }

    return item;
  });
  return dataList;
}
// 表格多行合并(无需排序)
export function getRowSpanDataNoSort(dataSource, field1, filed2) {
  // 先按照大区排序 以免合并行数据时发生错乱
  let data = dataSource;

  const new_list = data.map((item, index) => {
    return {
      ...item,
      index,
    };
  });
  let zones = new_list.map((item) => item[field1]);
  let zones3 = new_list.map((item) => `${item[field1]}-${item[filed2]}`);
  let obj = {};
  zones.forEach((item) => {
    obj[item] = obj[item] + 1 || 1;
  });
  let obj3 = {};
  zones3.forEach((item) => {
    obj3[item] = obj3[item] + 1 || 1;
  });
  // 按照大区名称合并行
  let dataList = new_list.map((item, index) => {
    let weizhi = zones.findIndex((cur) => {
      return cur == item[field1];
    });

    let weizhi3 = zones3.findIndex((cur) => {
      return cur == `${item[field1]}-${item[filed2]}`;
    });

    if (weizhi == index) {
      if (obj[item[field1]] > 1) {
        item.rowSpan = obj[item[field1]];
      }
    } else {
      item.rowSpan = 0;
    }

    if (weizhi3 == index) {
      if (obj3[`${item[field1]}-${item[filed2]}`] > 1) {
        item.rowSpan2 = obj3[`${item[field1]}-${item[filed2]}`];
      }
    } else {
      item.rowSpan2 = 0;
    }

    return item;
  });
  return dataList;
}
export const getResidueHeightByDOMRect = () => {
  const bodyHeight = document.body.offsetHeight; // 网页可见区域高 (包括边线的高)
  const tableBodyTop = document
    .getElementsByClassName('ant-table-body')[0]
    .getBoundingClientRect().top; // tableBody距离顶部距离
  const paginationHeight = 44; // 分页器高度(包括间距);
  const tabContentBottomPadding = 24; // tab子元素区域下padding
  const contentBottomPadding = 24; // content区域的底部padding
  const extraHeight = 110; // 额外高度
  const residueHeight =
    bodyHeight -
    tableBodyTop -
    paginationHeight -
    contentBottomPadding -
    tabContentBottomPadding -
    extraHeight;
  // window.console.log('DOMRect-residueHeight', bodyHeight, tableBodyTop, residueHeight);
  return residueHeight;
};

/**
 * 判断是否是物流调度角色||大区物流经理，且不是总部管理角色、运输业务部调度专员生猪、运输业务部调度专员饲料、财务部会计、综合部物流专员
 * @param Array currentUserRole
 * @returns Boolean
 */
export const isWlzxddDqwljlRole = (currentUserRole) => {
  const weakRoles = ['wlzxdd', 'dqwljl'];
  const strongRoles = [
    'admin',
    'zbgl',
    'ysywbddzy-sz',
    'ysywbddzy-sl',
    'cwbkj',
    'zhbwlzy',
    'wlgssjqx',
  ];
  for (let i = 0; i < currentUserRole.length; i++) {
    if (strongRoles.includes(currentUserRole[i])) return false;
    if (weakRoles.includes(currentUserRole[i])) {
      if (i === currentUserRole.length - 1) return true;
      continue;
    }
  }
  return false;
};

/**
 * 弱角色，不能修改承运商、司机、车辆的非第三方数据
 * 判断是否不是总部管理角色、运输业务部调度专员生猪、运输业务部调度专员饲料、财务部会计、综合部物流专员
 * @param Array currentUserRole
 * @returns Boolean
 */
export const isWeakRole = (currentUserRole) => {
  const strongRoles = [
    'admin',
    'zbgl',
    'ysywbddzy-sz',
    'ysywbddzy-sl',
    'cwbkj',
    'zhbwlzy',
    'wlgssjqx',
  ];
  for (let i = 0; i < currentUserRole.length; i++) {
    if (strongRoles.includes(currentUserRole[i])) return false;
  }
  return true;
};

/**
 * @description:对比两个对象，取出不一样的值的key-value
 * @param1 newobj
 * @param2 oldobj
 * @returns {key1:value1,key2:value2,...}
 */
export const compare2Obj = (newobj, oldobj) => {
  const result = {};
  for (let key1 in newobj) {
    for (let key2 in oldobj) {
      if (
        (key1 === key2 && JSON.stringify(newobj[key1]) !== JSON.stringify(oldobj[key2])) ||
        (newobj[key1] && !oldobj[key1])
      ) {
        result[key1] = newobj[key1];
      }
    }
  }
  return result;
};
/**
 * @description:新窗口打开路由文件
 * @param  跳转路由
 * @returns
 */
export const openNewRoute = (pathname) => {
  let url = window.location.href;
  url = url.substring(0, url.lastIndexOf('/#/'));
  let link = document.createElement('a');
  link.href = url + pathname;
  //新页面打开
  link.target = '_blank';
  // 其他浏览器未测试
  link.rel = 'opener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
// 分钟转换显示
export function toHoursAndMinutes(totalMinutes) {
  if (!totalMinutes || totalMinutes === '0') return '';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}小时${minutes > 0 ? `${minutes}分钟` : ''}`;
}
/**
 * @description:当前用户角色是否包含特定角色
 * @param  currentUserRole:当前用户角色  roles:符合条件的角色
 * @returns
 */
export const getRolesAuthority = (currentUserRole, roles) => {
  let result =
    currentUserRole.filter((i) => {
      return roles.includes(i);
    }) || [];
  return result.length;
};
/**
 * 替换路由的 url （使用 js 原生方式更新 url 避免组件不必要的更新）
 * react 的 history.push 和 history.replace 都会导致组件更新(不仅是重新渲染，组件的所有 state 都会被重置)
 */
export const replaceRouteUrl = () => {
  // 用 window.history.replaceState 方式更改 url 不会让组件重新渲染
  //（用 this.props.history.replace(path) 会让组件重新渲染，这不是想要的效果）
  const originUrl = window.location.href; // 获取当前完整的 url
  const valiable = originUrl.split('?')[0]; // 截取出 问号? 前面的路由 url（去掉参数部分）
  window.history.replaceState(null, '', valiable); // 重新替换 参数部分
};
/**处理所属大区枚举 */
export function getDeptsList(data) {
  const obj = {};
  for (let i = 0; i < data.length; i++) {
    obj[data[i].deptId] = data[i].deptName;
  }
  return obj;
}
/**隐私数据脱敏处理 */
// 需要保留的位数，例如
// cellphone/bankcard/identity/name如果是手机号保留前3后4，银行卡前4后6，身份证号前6后4，姓名前1
const preserveNum = {
  cellphone: 7,
  bankCard: 10,
  identity: 10,
  name: 1,
};
export function handleFormat(value, format) {
  if (!value) {
    return '';
  }
  let str = '';
  const len = value.length;
  const star = Math.max(0, len - preserveNum[format]);
  if (len <= preserveNum[format]) {
    str = value;
  } else {
    switch (format) {
      case 'cellphone':
        str = value.slice(0, 3) + '*'.repeat(star) + value.slice(3 + star);
        break;
      case 'bankCard':
        str = value.slice(0, 4) + '*'.repeat(star) + value.slice(4 + star);
        break;
      case 'identity':
        str = value.slice(0, 6) + '*'.repeat(star) + value.slice(6 + star);
        break;
      case 'name':
        str = value.slice(0, 1) + '*'.repeat(star);
        break;
      default:
        str = value;
        break;
    }
  }
  return str;
}
// 数字金额千分位加逗号
export function money2Thousandth(val) {
  if (!val || isNaN(Number(val))) return 0;
  const int = parseInt(val); // 整数部分
  const intS = int + '';
  const decimal = `${val}`.split('.')[1] || ''; // 小数部分
  const integerStr = intS.replace(/\d{1,3}(?=(\d{3})+$)/g, function (s) {
    return s + ', ';
  });
  let result;
  if (decimal) {
    result = integerStr + '.' + decimal;
  } else {
    result = integerStr;
  }
  return result;
}
// 超过一万转成万显示
export const formatNumber = (num) => {
  if (num > 10000) {
    return `${(num / 10000).toFixed(2)}`;
  } else {
    return num;
  }
};
// 处理option，递归构造valueMap
const valueMap = {};
function loops(list, parent) {
  return (list || []).map(({ children, value, ...rest }) => {
    const node = (valueMap[value] = {
      parent,
      value,
      ...rest,
    });
    node.children = loops(children, node);
    return node;
  });
}
function getPath(val) {
  const path = [];
  let current = valueMap[val];
  while (current) {
    path.unshift({ ...current, parent: null });
    current = current.parent;
  }
  return path;
}
// 清除对象数据
function clear(obj) {
  const keys = Object.keys(obj);
  const len = keys.length;
  for (let i = 0; i < len; i++) {
    delete obj[keys[i]];
  }
}
// 获取完整节点信息（包含父节点信息）
export function getFullPath(list, code) {
  if (isEmpty(valueMap)) {
    clear(valueMap);
    loops(list);
  }
  return getPath(code);
}
export function getYearWeek(weekData, separator, complement) {
  let week = moment(weekData).week(); // 获取当前日期为该年的第几周
  if (complement && week < 10) {
    week = '0' + week;
  }
  if (separator) {
    if (typeof separator == 'string') {
      return `${weekData.split('-')[0]}${separator}${week}`;
    } else {
      return `${weekData.split('-')[0]}-${week}`;
    }
  } else {
    return `${weekData.split('-')[0]}${week}`;
  }
}
// 是否有指定角色
export function hasRole(code) {
  if (!code) return false;
  const userInfo = JSON.parse(sessionStorage.getItem('userInfo') || '{}');
  const userRoles = userInfo?.roles || [];
  return userRoles?.some((val) => code.includes(val.roleKey));
}
export const hideColumns = (displayColumns, key) => {
  return !displayColumns.some((val) => val.key === key);
};
export const hideParentColumns = (displayColumns, key) => {
  return !displayColumns.some((val) => val.description === key);
};
//   登录加密方法
export function encryption(keys, params) {
  let key = keys.secret; // 从接口获取
  let iv = keys.iv; // 从接口获取
  key = CryptoJS.enc.Utf8.parse(key);
  iv = CryptoJS.enc.Utf8.parse(iv);
  let data = CryptoJS.enc.Utf8.parse(params);
  let result = CryptoJS.AES.encrypt(data, key, {
    iv: iv, //偏移量
    mode: CryptoJS.mode.CBC, //加密模式
  }).toString();
  return result;
}
