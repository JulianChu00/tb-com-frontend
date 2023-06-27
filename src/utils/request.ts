/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-19 08:28:32
 * @LastEditTime: 2022-11-30 15:40:11
 */
import axios from 'axios';
import { message } from 'antd';
import { history } from 'umi';
import { removeLocal } from '@/utils/session';

const createAxiosFn = (token: string | null) => {
  let headerParams = {
    Authorization: `${token}`,
  };

  let service = axios.create({
    timeout: 180 * 1000,
    headers: {
      ...headerParams,
    },
  });
  // 第二步，请求拦截
  service.interceptors.request.use(
    function (config) {
      // 请求发生前处理
      return config;
    },
    function (error) {
      // 请求错误处理
      return Promise.reject(error);
    },
  );

  // 第三步，响应阻拦
  service.interceptors.response.use(
    function (response) {
      return response.data;
    },
    function (error) {
      const { message: errMessage } = error;
      if (error.response) {
        switch (error.response.status) {
          case 400:
            message.error('系统接口' + errMessage.substr(errMessage.length - 3) + '异常');
            return;
          case 401:
            // 返回 401 清除token信息并跳转到登录页面
            message.error('登录过期');
            history.push('/login');

            removeLocal();
            return;
          case 403:
            // 返回 401 清除token信息并跳转到登录页面
            message.error('没有权限');
            history.push('/login');

            removeLocal();
            return;
          case 500:
            message.error('服务器出错');
            return;
          case 404:
            message.error('资源未找到');
            return;
        }
      }
      // 响应错误处理
      return Promise.reject(error);
    },
  );
  return service;
};
export default createAxiosFn;
