/*
 * @Author: zsf
 * @Date: 2024-07-28 14:20:23
 * @fileName:
 * @LastEditTime: 2024-08-28 10:47:44
 * @Description:
 */
const location: any = window.location;
let NODE_ENV: string;
switch (location.hostname) {
  case 'tbwlmanagetest.tianbang.com':
    NODE_ENV = 'test';
    break;
  case 'tbwlmanagedev.tianbang.com':
    NODE_ENV = 'dev';
    break;
  case 'tbwlmanage.tianbang.com':
    NODE_ENV = 'prod';
    break;
  default:
    NODE_ENV = 'localhost';
    break;
}
export default NODE_ENV;
