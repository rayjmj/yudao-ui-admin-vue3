import request from '@/config/axios'

// ==================== 业务术语 ====================
export interface AqTerminologyVO {
  id?: number
  datasourceId: number
  term: string
  explanation: string
  status: number
  createTime?: Date
}

export const AqTerminologyApi = {
  getTerminologyPage: async (params: any) =>
    await request.get({ url: '/aiquotient/terminology/page', params }),
  getTerminology: async (id: number) =>
    await request.get({ url: `/aiquotient/terminology/get?id=${id}` }),
  getTerminologyList: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/terminology/list?datasourceId=${datasourceId}` }),
  createTerminology: async (data: AqTerminologyVO) =>
    await request.post({ url: '/aiquotient/terminology/create', data }),
  updateTerminology: async (data: AqTerminologyVO) =>
    await request.put({ url: '/aiquotient/terminology/update', data }),
  deleteTerminology: async (id: number) =>
    await request.delete({ url: `/aiquotient/terminology/delete?id=${id}` })
}

// ==================== 训练样例 ====================
export interface AqTrainingVO {
  id?: number
  datasourceId: number
  question: string
  sqlText: string
  status: number
  createTime?: Date
}

export const AqTrainingApi = {
  getTrainingPage: async (params: any) =>
    await request.get({ url: '/aiquotient/training/page', params }),
  getTraining: async (id: number) =>
    await request.get({ url: `/aiquotient/training/get?id=${id}` }),
  getTrainingList: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/training/list?datasourceId=${datasourceId}` }),
  createTraining: async (data: AqTrainingVO) =>
    await request.post({ url: '/aiquotient/training/create', data }),
  updateTraining: async (data: AqTrainingVO) =>
    await request.put({ url: '/aiquotient/training/update', data }),
  deleteTraining: async (id: number) =>
    await request.delete({ url: `/aiquotient/training/delete?id=${id}` })
}

// ==================== 自定义提示词 ====================
export interface AqCustomPromptVO {
  id?: number
  datasourceId: number
  name: string
  content: string
  type: number
  status: number
  createTime?: Date
}

export const AqCustomPromptApi = {
  getCustomPromptPage: async (params: any) =>
    await request.get({ url: '/aiquotient/custom-prompt/page', params }),
  getCustomPrompt: async (id: number) =>
    await request.get({ url: `/aiquotient/custom-prompt/get?id=${id}` }),
  getCustomPromptList: async (datasourceId: number) =>
    await request.get({ url: `/aiquotient/custom-prompt/list?datasourceId=${datasourceId}` }),
  createCustomPrompt: async (data: AqCustomPromptVO) =>
    await request.post({ url: '/aiquotient/custom-prompt/create', data }),
  updateCustomPrompt: async (data: AqCustomPromptVO) =>
    await request.put({ url: '/aiquotient/custom-prompt/update', data }),
  deleteCustomPrompt: async (id: number) =>
    await request.delete({ url: `/aiquotient/custom-prompt/delete?id=${id}` })
}
