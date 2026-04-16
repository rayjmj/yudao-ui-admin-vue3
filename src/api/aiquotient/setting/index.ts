import request from '@/config/axios'

export interface AqSettingVO {
  id?: number
  settingKey: string
  settingValue: string
  description?: string
}

export const AqSettingApi = {
  getSettingList: async () =>
    await request.get({ url: '/aiquotient/setting/list' }),
  getSettingByKey: async (key: string) =>
    await request.get({ url: `/aiquotient/setting/get?key=${key}` }),
  updateSetting: async (data: { key: string; value: string }) =>
    await request.put({ url: '/aiquotient/setting/update', data })
}
