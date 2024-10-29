/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-19 08:31:58
 * @LastEditTime: 2024-10-28 13:57:55
 */
import createAxiosFn from '@/utils/request';
// getToken ()是用来获取当前项目中的token的
import { getToken } from '@/utils/session';
import { message } from 'antd';
import { removeLocal } from '@/utils/session';
import _ from 'lodash';
import { history } from 'umi';
export function apiGet(url: string, data: Object) {
  const pathName = _.get(history, 'location.pathname', '');
  return new Promise((resolve, reject) => {
    return createAxiosFn(getToken())
      .get(url, { params: data })
      .then((res: any) => {
        if (!res) {
          resolve('error');
          return;
        }
        if (pathName !== '/settleSum') {
          if (res.code === 401) {
            history.push('/login');
            resolve('error');
            removeLocal();
            return;
          }
        }

        resolve(res);
      })
      .catch((error) => {
        reject(error);
      });
  });
}
export function apiPost(url: string, data: Object) {
  if (url.indexOf('uncheck/login') > -1) {
    return new Promise((resolve, reject) => {
      return createAxiosFn('')
        .post(url, data)
        .then((res: any) => {
          if (!res) {
            resolve('error');
            return;
          }
          if (res.code === 401) {
            history.push('/login');
            resolve('error');
            removeLocal();
            return;
          }

          resolve(res);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
  return new Promise((resolve, reject) => {
    return createAxiosFn(getToken())
      .post(url, data)
      .then((res) => {
        if (!res) {
          resolve('error');
          return;
        }
        resolve(res);
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export function apiDelete(url: string, data: any) {
  return new Promise((resolve, reject) => {
    return createAxiosFn(getToken())
      .delete(url, { data: data })
      .then((res) => {
        if (!res) {
          resolve('error');
          return;
        }
        resolve(res);
      })
      .catch((error) => {
        reject(error);
      });
  });
}
