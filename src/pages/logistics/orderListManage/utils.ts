import { randomString } from '@/utils/utils';

// 生成多个运输单信息 卸货信息-货物置空 其他拷贝源数据
export function getNewOneToMultiUnloadObj(orderInfo: any) {
  const basicMsg = {
    id: randomString(10),
    transportGoods: [
      {
        id: randomString(10),
        goodsType: '', //货物类型
        goodsNumber: 1, //货物数量
        goodsAvgWeight: '', //货物重量
        lossQuantity: '', //耗损数（KG）
        remark: '', //备注
        lackQuantity: '', //缺少数（头）
        deathQuantity: '', //死亡数（头）
      },
    ],
    transportOrder: {
      ...orderInfo,
      id: randomString(10), //用来区分数据
      unloadingFarm: '', //卸货场名称
      unloadingFarmId: '', //卸货场id
      unloadingFarmDesc: '', //卸货场描述
      unloadingPlace: '', //卸货地点
      unloadingPointContact: '', //卸货联系人
      unloadingPointTelephone: '', //卸货联系人电话
    },
  };
  return basicMsg;
}
