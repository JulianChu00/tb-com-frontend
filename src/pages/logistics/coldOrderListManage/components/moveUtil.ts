/*
 * @fileTile: 
 * @Description: 
 * @Autor: zsf
 * @Date: 2022-07-25 14:33:23
 * @LastEditTime: 2022-08-05 10:10:15
 */
/**
 * @description: 
 * @param {any} record 操作的当前数据
 * @param {any} dataSource 数据源 list
 * @param {any} callBack 存储数据的方法
 * @return {*}
 * @author: zsf
 */
export const upDataList = (record: any, dataSource: any, callBack: any) => {
    const currentIndex = record.index
    let dataSourceCopy = dataSource;
    let index = null;
    dataSourceCopy.forEach((item: any, i) => {
        if (item.index === currentIndex) index = i;
    });
    if (index != null) {
        if (index === 0) {
            console.log('数据已置顶！');
        } else {
            let newCustomerData = [...dataSourceCopy];
            let downPoint = newCustomerData[index];
            let nowIndex = downPoint.index;
            // 索引调换
            downPoint.index = newCustomerData[index - 1].index;
            newCustomerData[index - 1].index = nowIndex;
            // 位置调换
            newCustomerData[index] = newCustomerData[index - 1];
            newCustomerData[index - 1] = downPoint;
            let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
            callBack(new_data,'salesOrderList')

        }
    }

}
// 下移
export const downDataList = (record: any, dataSource: any, callBack: any) => {
    const currentIndex = record.index
    let dataSourceCopy = dataSource;
    let index = null;
    dataSourceCopy.forEach((item: any, i) => {
        if (item.index === currentIndex) index = i;
    });
    if (index != null) {
        if (index === dataSourceCopy.length - 1) {
            console.log('数据置底')
        } else {
            let newCustomerData = [...dataSourceCopy];
            let downPoint = newCustomerData[index];
            let nowIndex = downPoint.index;
            // 索引调换
            downPoint.index = newCustomerData[index + 1].index;
            newCustomerData[index + 1].index = nowIndex;
            // 位置调换
            newCustomerData[index] = newCustomerData[index + 1];
            newCustomerData[index + 1] = downPoint;
            let new_data = newCustomerData.sort((a, b) => { return a.index - b.index })
            callBack(new_data,'salesOrderList')
        }
    }
}

// 置顶
export const topDataList= (record: any, dataSource: any, callBack: any) =>{
    const index=record.index
	
	let newList = dataSource;
	//置顶操作的原理，将 当前index的元素通过unshift()方法添加到数组最前面，添加之后长度+1，之后并删除原本index+1 元素
	newList.unshift(newList[index]);
	newList.splice(index + 1, 1);
    let new_data=newList.map((it,index)=>{
        return {
            ...it,
            index
        }
    })
    
    callBack(new_data,'salesOrderList')
}
// 置底
export const bottomDataList = (record: any, dataSource: any, callBack: any) => {
  
    const index=record.index;
	let newList = dataSource
	//置底操作的原理，将 当前index元素 用push（） 添加到数组最后 ，并删除原本index 元素
	newList.push(newList[index]);
	newList.splice(index, 1);
    let new_data=newList.map((it,index)=>{
        return {
            ...it,
            index
        }
    })
    
    callBack(new_data,'salesOrderList')
}