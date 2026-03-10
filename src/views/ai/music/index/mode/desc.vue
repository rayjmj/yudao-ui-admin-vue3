<template>
  <div>
    <Title
      :title="t('ai.music.generate.desc.title')"
      :desc="t('ai.music.generate.desc.desc')"
    >
      <el-input
        v-model="formData.desc"
        :autosize="{ minRows: 6, maxRows: 6}"
        resize="none"
        type="textarea"
        maxlength="1200"
        show-word-limit
        :placeholder="t('ai.music.generate.desc.placeholder')"
      />
    </Title>

    <Title
      :title="t('ai.music.generate.desc.pureTitle')"
      :desc="t('ai.music.generate.desc.pureDesc')"
    >
      <template #extra>
        <el-switch v-model="formData.pure" size="small"/>
      </template>
    </Title>

    <Title
      :title="t('ai.music.generate.desc.versionTitle')"
      :desc="t('ai.music.generate.desc.versionDesc')"
    >
      <el-select
        v-model="formData.version"
        :placeholder="t('ai.music.generate.desc.versionPlaceholder')"
      >
        <el-option
          v-for="item in [{
            value: '3',
            label: 'V3'
          }, {
            value: '2',
            label: 'V2'
          }]"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </Title>
  </div>
</template>

<script lang="ts" setup>
import Title from '../title/index.vue'
import { useI18n } from '@/hooks/web/useI18n'

defineOptions({ name: 'Desc' })

const { t } = useI18n()

const formData = reactive({
  desc: '',
  pure: false,
  version: '3'
})

defineExpose({
  formData
})

</script>
