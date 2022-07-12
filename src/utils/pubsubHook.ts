/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-04-21 10:21:48
 * @LastEditTime: 2022-04-21 10:27:14
 */
 
import PubSub from 'pubsub-js';
 
export function useSubscribe (msg:any, callback:(msg:any,data:any)=>void) {
    return PubSub.subscribe(msg, callback);
}
export function usePublish () {
    return PubSub.publish;
}
export function useUnsubscribe () {
    return PubSub.unsubscribe;
}
 