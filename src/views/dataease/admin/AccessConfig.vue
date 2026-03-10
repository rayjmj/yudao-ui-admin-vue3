<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">{{ t('dataease.access.accessConfig') }}</span>
          <el-button @click="loadConfig">{{ t('common.reload') }}</el-button>
        </div>
      </template>
      <el-descriptions :column="2" border v-loading="loading">
        <el-descriptions-item :label="t('dataease.access.integrationStatus')">
          <el-tag :type="config.integrationStatus === 'UP' ? 'success' : 'danger'">
            {{ config.integrationStatus || '-' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.enabledStatus')">
          {{ config.enabled ? t('common.enabled') : t('common.disabled') }}
        </el-descriptions-item>
        <el-descriptions-item label="BaseUrl">{{ config.baseUrl || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiBaseUrl">{{ config.apiBaseUrl || config.baseUrl || '-' }}</el-descriptions-item>
        <el-descriptions-item label="HealthPath">{{ config.healthPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SyncMode">{{ config.syncMode || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.defaultOrgId')">{{ config.orgDefaultId ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="FullSyncPath">{{ config.fullSyncPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="IncrementSyncPath">{{ config.incrementSyncPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SwitchOrgPath">{{ config.switchOrgPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SwitchOrgMethod">{{ config.switchOrgMethod || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.userUpdate')">
          {{
            config.userUpdateEnabled === true
              ? t('common.enabled')
              : config.userUpdateEnabled === false
                ? t('common.disabled')
                : '-'
          }}
        </el-descriptions-item>
        <el-descriptions-item label="UserUpdatePath">{{ config.userUpdatePath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiContextPath">{{ config.apiContextPath || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ApiBaseHost">{{ config.apiBaseHost || '-' }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.dataFilter')">
          {{
            config.dataFilterEnabled === true
              ? t('common.enabled')
              : config.dataFilterEnabled === false
                ? t('common.disabled')
                : '-'
          }}
        </el-descriptions-item>
        <el-descriptions-item label="OIDC SocialType">{{ config.oidcSocialType ?? '-' }}</el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.redirectWhitelist')">
          <el-tag
            v-for="item in config.oidcRedirectWhitelist || []"
            :key="item"
            class="mr-6px mb-4px"
          >
            {{ item }}
          </el-tag>
          <span v-if="!(config.oidcRedirectWhitelist?.length)">-</span>
        </el-descriptions-item>
        <el-descriptions-item :label="t('dataease.access.checkMessage')" :span="2">
          {{ config.integrationMessage || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-600">{{ t('dataease.access.embedConfig') }}</span>
          <el-button type="primary" :loading="embedSaving" @click="saveEmbedConfig">{{ t('common.save') }}</el-button>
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
            :placeholder="t('dataease.access.appIdPlaceholder')"
            clearable
          />
        </el-form-item>
        <el-form-item label="APP Secret">
          <el-input
            v-model="embedForm.appSecret"
            type="password"
            :placeholder="embedForm.appSecretConfigured ? t('dataease.access.keepOriginalIfEmpty') : t('dataease.access.appSecretPlaceholder')"
            show-password
            clearable
            autocomplete="new-password"
          />
        </el-form-item>
        <el-form-item :label="t('dataease.access.embedEntryPath')">
          <el-input
            v-model="embedForm.chartViewPath"
            :placeholder="t('dataease.access.chartViewPathPlaceholder')"
            clearable
          />
          <div class="text-gray-500 text-12px mt-4px">{{ t('dataease.access.chartViewPathHelp') }}</div>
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

const { t } = useI18n() // 国际化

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
    ElMessage.error((e as Error)?.message || t('dataease.access.loadEmbedConfigFailed'))
  }
}

const saveEmbedConfig = async () => {
  if (!embedForm.appId?.trim()) {
    ElMessage.warning(t('dataease.access.appIdRequired'))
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
    ElMessage.success(t('dataease.access.saveSuccess'))
    await loadEmbedConfig()
  } catch (e) {
    ElMessage.error((e as Error)?.message || t('dataease.access.saveFailed'))
  } finally {
    embedSaving.value = false
  }
}

onMounted(() => {
  loadConfig().catch((e) => ElMessage.error(e?.message || t('dataease.access.loadFailed')))
  loadEmbedConfig().catch(() => {})
})
</script>
