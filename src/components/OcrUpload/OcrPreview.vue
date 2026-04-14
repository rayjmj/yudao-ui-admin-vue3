<template>
  <el-dialog
    v-model="visible"
    :title="t('ocr.previewTitle')"
    width="700px"
    append-to-body
    destroy-on-close
  >
    <div class="flex justify-center">
      <el-image
        v-if="isImage"
        :src="fileUrl"
        fit="contain"
        style="max-height: 500px; max-width: 100%"
        :preview-src-list="[fileUrl]"
      />
      <iframe
        v-else-if="isPdf"
        :src="fileUrl"
        style="width: 100%; height: 500px; border: none"
      ></iframe>
      <div v-else class="flex flex-col items-center py-20px">
        <Icon icon="ep:document" :size="48" color="#909399" />
        <el-link :href="fileUrl" target="_blank" type="primary" class="mt-10px">
          {{ t('ocr.downloadFile') }}
        </el-link>
      </div>
    </div>
  </el-dialog>
</template>

<script lang="ts" setup>
defineOptions({ name: 'OcrPreview' })

const { t } = useI18n()

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  fileUrl: {
    type: String,
    default: ''
  }
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val: boolean) => emit('update:modelValue', val)
})

/** Check if the file is an image */
const isImage = computed(() => {
  if (!props.fileUrl) return false
  const ext = props.fileUrl.split('?')[0].split('.').pop()?.toLowerCase()
  return ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext || '')
})

/** Check if the file is a PDF */
const isPdf = computed(() => {
  if (!props.fileUrl) return false
  const ext = props.fileUrl.split('?')[0].split('.').pop()?.toLowerCase()
  return ext === 'pdf'
})
</script>
