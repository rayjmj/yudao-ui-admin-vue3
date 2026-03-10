<template>
  <div class="p-16px">
    <el-card shadow="never" class="mb-12px">
      <template #header>
        <div class="font-bold">{{ t('dataease.portal.title') }}</div>
      </template>
      <div class="text-14px text-[var(--el-text-color-secondary)] mb-12px">
        {{ t('dataease.portal.description') }}
      </div>
      <el-button type="primary" @click="openFullDataEase" v-hasPermi="['system:dataease:dashboard']">
        {{ t('dataease.portal.enterDataEase') }}
      </el-button>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
defineOptions({ name: 'DataEasePortal' })

const { t } = useI18n() // 国际化

const router = useRouter()

// DataEase 默认 hash 路由（数据大屏/工作台）
const DATAEASE_DEFAULT_TARGET = '/#/panel'

const openFullDataEase = () => {
  router.push('/dataease/container?target=' + encodeURIComponent(DATAEASE_DEFAULT_TARGET))
}
</script>
