/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-19 08:31:58
 * @LastEditTime: 2022-07-20 14:40:21
 */
import createAxiosFn from '@/utils/request';
// getToken ()是用来获取当前项目中的token的
import { getToken } from '@/utils/session';
import { message } from 'antd';

export function apiGet(url: string, data: Object) {
  return new Promise((resolve, reject) => {
    return createAxiosFn(getToken())
      .get(url, { params: data })
      .then((res) => {
        if (!res) {
          resolve('error');
          return;
        }
        resolve(res)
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
        .then((res) => {
          if (!res) {
            resolve('error');
            return;
          }
          resolve(res)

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
        resolve(res)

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
        resolve(res)

      })
      .catch((error) => {
        reject(error);
      });
  });
}
