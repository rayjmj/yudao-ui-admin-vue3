<template>
  <ContentWrap :bodyStyle="{ padding: '0px' }" class="!mb-0" v-loading="loading">
    <template v-if="!loading">
      <el-result v-if="!src" icon="warning" :title="t('infra.monitorEmbed.adminEmptyTitle')">
        <template #sub-title>
          <p class="monitor-embed-hint">{{ t('infra.monitorEmbed.adminEmptyHint') }}</p>
          <p class="monitor-embed-links">
            <el-link type="primary" href="https://doc.iocoder.cn/server-monitor/" target="_blank">
              Boot
            </el-link>
            <span class="monitor-embed-links__sep">·</span>
            <el-link type="primary" href="https://cloud.iocoder.cn/server-monitor/" target="_blank">
              Cloud
            </el-link>
          </p>
        </template>
      </el-result>
      <IFrame v-else :src="src" />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as ConfigApi from '@/api/infra/config'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineOptions({ name: 'InfraAdminServer' })

const loading = ref(true)
/** 勿使用 VITE_BASE_URL + /admin/applications：那是网关/前端地址，不是 Spring Boot Admin */
const envDefault = String(import.meta.env.VITE_SPRING_BOOT_ADMIN_URL || '').trim()
const src = ref(envDefault)

/** 初始化：优先 url.spring-boot-admin，否则 VITE_SPRING_BOOT_ADMIN_URL */
onMounted(async () => {
  try {
    const data = await ConfigApi.getConfigKey('url.spring-boot-admin')
    const fromApi = data != null && data !== '' ? String(data).trim() : ''
    if (fromApi) {
      src.value = fromApi
    }
  } finally {
    loading.value = false
  }
})
</script>

<style scoped lang="scss">
.monitor-embed-hint {
  margin: 0 0 12px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
  text-align: center;
}

.monitor-embed-links {
  margin: 0;
  text-align: center;
}

.monitor-embed-links__sep {
  margin: 0 8px;
  color: var(--el-text-color-placeholder);
}
</style>
