<template>
  <div>
    <el-empty v-if="list.length === 0" :description="t('hr.resume.detail.noEducation')" />
    <el-timeline v-else>
      <el-timeline-item
v-for="(edu, index) in list" :key="index" :timestamp="formatPeriod(edu.startDate, edu.endDate)"
        placement="top">
        <el-card shadow="never">
          <div class="flex items-center mb-4px">
            <span class="font-bold text-base mr-8px">{{ edu.school }}</span>
            <el-tag size="small" v-if="edu.degree">
              <dict-tag :type="DICT_TYPE.HR_EDUCATION" :value="edu.degree" />
            </el-tag>
          </div>
          <div class="text-gray-500">{{ t('hr.resume.detail.major') }}：{{ edu.major || '-' }}</div>
          <div v-if="edu.description" class="text-gray-500 mt-4px whitespace-pre-wrap">{{ edu.description }}</div>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import type { ResumeEducationVO } from '@/api/hr/resume'

const { t } = useI18n()
defineProps<{ list: ResumeEducationVO[] }>()

const formatPeriod = (start?: string, end?: string) => {
  const s = start ? start.substring(0, 7) : '?'
  const e = end ? end.substring(0, 7) : t('hr.resume.detail.present')
  return `${s} ~ ${e}`
}
</script>
