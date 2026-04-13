<template>
  <div>
    <el-empty v-if="list.length === 0" :description="t('hr.resume.detail.noWorkExp')" />
    <el-timeline v-else>
      <el-timeline-item
v-for="(work, index) in list" :key="index"
        :timestamp="formatPeriod(work.startDate, work.endDate, work.isCurrent)" placement="top">
        <el-card shadow="never">
          <div class="flex items-center mb-4px">
            <span class="font-bold text-base mr-8px">{{ work.company }}</span>
            <el-tag v-if="work.isCurrent === 1" type="success" size="small">{{ t('hr.resume.detail.current') }}</el-tag>
          </div>
          <div class="text-gray-500">
            {{ [work.position, work.department].filter(Boolean).join(' / ') }}
          </div>
          <div v-if="work.description" class="text-gray-500 mt-4px whitespace-pre-wrap">{{ work.description }}</div>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import type { ResumeWorkExpVO } from '@/api/hr/resume'

const { t } = useI18n()
defineProps<{ list: ResumeWorkExpVO[] }>()

const formatPeriod = (start?: string, end?: string, isCurrent?: number) => {
  const s = start ? start.substring(0, 7) : '?'
  const e = isCurrent === 1 ? t('hr.resume.detail.present') : (end ? end.substring(0, 7) : '?')
  return `${s} ~ ${e}`
}
</script>
