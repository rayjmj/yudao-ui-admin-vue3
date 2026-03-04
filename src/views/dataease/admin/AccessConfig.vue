<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">访问配置</span>
          <el-button @click="loadConfig">刷新</el-button>
        </div>
      </template>
      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item label="集成状态">
          <el-tag :type="config.integrationStatus === 'UP' ? 'success' : 'danger'">
            {{ config.integrationStatus || '-' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="启用状态">{{ config.enabled ? '已启用' : '未启用' }}</el-descriptions-item>
        <el-descriptions-item label="BaseUrl">{{ config.baseUrl || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiBaseUrl">{{ config.apiBaseUrl || config.baseUrl || '-' }}</el-descriptions-item>
        <el-descriptions-item label="HealthPath">{{ config.healthPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SyncMode">{{ config.syncMode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="默认组织ID">{{ config.orgDefaultId ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="FullSyncPath">{{ config.fullSyncPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IncrementSyncPath">{{ config.incrementSyncPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SwitchOrgPath">{{ config.switchOrgPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SwitchOrgMethod">{{ config.switchOrgMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用户更新">{{ config.userUpdateEnabled === true ? '已启用' : config.userUpdateEnabled === false ? '未启用' : '-' }}</el-descriptions-item>
        <el-descriptions-item label="UserUpdatePath">{{ config.userUpdatePath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiContextPath">{{ config.apiContextPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiBaseHost">{{ config.apiBaseHost || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数据权限过滤">{{ config.dataFilterEnabled === true ? '已启用' : config.dataFilterEnabled === false ? '未启用' : '-' }}</el-descriptions-item>
        <el-descriptions-item label="OIDC SocialType">{{ config.oidcSocialType ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="Redirect 白名单">
          <el-tag
            v-for="item in config.oidcRedirectWhitelist || []"
            :key="item"
            class="mr-6px mb-4px"
          >
            {{ item }}
          </el-tag>
          <span v-if="!(config.oidcRedirectWhitelist?.length)">-</span>
        </el-descriptions-item>
        <el-descriptions-item label="检查信息" :span="2">
          {{ config.integrationMessage || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">Embed 嵌入配置</span>
          <el-button type="primary" :loading="embedSaving" @click="saveEmbedConfig">保存</el-button>
        </div>
      </template>
      <el-form
        :model="embedForm"
        label-width="120px"
        class="max-w-480px"
      >
        <el-form-item label="APP ID">
          <el-input
            v-model="embedForm.appId"
            placeholder="DataEase 系统设置 → 嵌入式管理 中获取"
            clearable
          />
        </el-form-item>
        <el-form-item label="APP Secret">
          <el-input
            v-model="embedForm.appSecret"
            type="password"
            :placeholder="embedForm.appSecretConfigured ? '留空则保留原值' : '请输入 APP Secret'"
            show-password
            clearable
            autocomplete="new-password"
          />
        </el-form-item>
        <el-form-item label="嵌入入口路径">
          <el-input
            v-model="embedForm.chartViewPath"
            placeholder="/#/chart-view（DataEase hash 路由，须含 #）"
            clearable
          />
          <div class="text-gray-500 text-12px mt-4px">官网推荐固定为 /#/chart-view，仪表板与数据大屏均通过 postMessage 传 dvId</div>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import {
  getDataEaseConfig,
  getDataEaseEmbedConfig,
  saveDataEaseEmbedConfig,
  type DataEaseEmbedConfigSaveReqVO
} from '@/api/dataease'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DataEaseAccessConfig' })

const loading = ref(false)
const embedSaving = ref(false)
const embedForm = reactive<{
  appId: string
  appSecret: string
  chartViewPath: string
  appSecretConfigured?: boolean
}>({
  appId: '',
  appSecret: '',
  chartViewPath: '/#/chart-view'
})
const config = reactive<any>({
  integrationStatus: '',
  enabled: false,
  baseUrl: '',
  healthPath: '',
  fullSyncPath: '',
  incrementSyncPath: '',
  oidcSocialType: null,
  oidcRedirectWhitelist: [],
  integrationMessage: ''
})

const loadConfig = async () => {
  loading.value = true
  try {
    const res = await getDataEaseConfig()
    const data = (res as any)?.data ?? res
    Object.assign(config, data)
  } finally {
    loading.value = false
  }
}

const loadEmbedConfig = async () => {
  try {
    const res = await getDataEaseEmbedConfig()
    const data = (res as any)?.data ?? res
    if (data) {
      embedForm.appId = data.appId || ''
      embedForm.chartViewPath = data.chartViewPath || '/#/chart-view'
      embedForm.appSecretConfigured = data.appSecretConfigured
      embedForm.appSecret = ''
    }
  } catch (e) {
    ElMessage.error((e as Error)?.message || '加载嵌入配置失败')
  }
}

const saveEmbedConfig = async () => {
  if (!embedForm.appId?.trim()) {
    ElMessage.warning('请填写 APP ID')
    return
  }
  embedSaving.value = true
  try {
    const data: DataEaseEmbedConfigSaveReqVO = {
      appId: embedForm.appId.trim(),
      chartViewPath: embedForm.chartViewPath?.trim() || '/#/chart-view'
    }
    if (embedForm.appSecret?.trim()) {
      data.appSecret = embedForm.appSecret.trim()
    }
    await saveDataEaseEmbedConfig(data)
    ElMessage.success('保存成功')
    await loadEmbedConfig()
  } catch (e) {
    ElMessage.error((e as Error)?.message || '保存失败')
  } finally {
    embedSaving.value = false
  }
}

onMounted(() => {
  loadConfig().catch((e) => ElMessage.error(e?.message || '加载失败'))
  loadEmbedConfig().catch(() => {})
})
</script>
