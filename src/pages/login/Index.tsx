/*
 * @fileTile:
 * @Description:
 * @Autor: zsf
 * @Date: 2022-01-14 09:16:19
 * @LastEditTime: 2023-03-02 17:23:29
 */
// /*
//  * @fileTile: 登录首页
//  * @Description: 包含登录、注册模块切换
//  * @Autor: zsf
//  * @Date: 2022-01-14 09:16:19
//  * @LastEditTime: 2022-01-17 11:18:54
//  */

import React, { useState, useEffect } from 'react';
import styles from './loginStyle.less';
import Login from './LoginItem';

import Register from './Register';
import { removeLocal } from '@/utils/session';
import { notification } from 'antd';
export default function LoginIndex(props: any) {
  const [loginType, setLoginType] = useState('login');
  useEffect(() => {
    removeLocal();
    notification.close('message');
    window.clearInterval(window.timer);
  }, []);
  return (
    <div className={styles.loginIndex}>
      <div className={styles.loginWarp}>
        <div className={styles.loginTitle}>物流管理系统</div>

        {loginType === 'login' && <Login setLoginType={setLoginType} />}
        {loginType === 'register' && <Register setLoginType={setLoginType} />}
      </div>
    </div>
  );
}
