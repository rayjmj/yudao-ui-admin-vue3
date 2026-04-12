<template>
  <ContentWrap :bodyStyle="{ padding: '0px' }" class="!mb-0" v-loading="loading">
    <template v-if="!loading">
      <el-result
        v-if="!src"
        icon="info"
        :title="t('infra.monitorEmbed.skywalkingEmptyTitle')"
        :sub-title="t('infra.monitorEmbed.skywalkingEmptyHint')"
      />
      <IFrame v-else :src="src" />
    </template>
  </ContentWrap>
</template>
<script lang="ts" setup>
import * as ConfigApi from '@/api/infra/config'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineOptions({ name: 'InfraSkyWalking' })

const loading = ref(true)
const envDefault = String(import.meta.env.VITE_SKYWALKING_UI_URL || '').trim()
const src = ref(envDefault)

/** 初始化：优先后端参数 url.skywalking，否则使用环境变量 VITE_SKYWALKING_UI_URL（不再默认第三方演示站） */
onMounted(async () => {
  try {
    const data = await ConfigApi.getConfigKey('url.skywalking')
    const fromApi = data != null && data !== '' ? String(data).trim() : ''
    if (fromApi) {
      src.value = fromApi
    }
  } finally {
    loading.value = false
  }
})
</script>
