<template>
  <div class="entry-form-preview" :class="{ 'is-readonly': readonly }">
    <div v-if="!formConfig || !fields.length" class="form-empty">
      <el-empty description="暂无表单字段" />
    </div>
    <el-form
      v-else
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-position="top"
      class="preview-form"
    >
      <el-form-item
        v-for="field in fields"
        :key="field.key"
        :label="field.label"
        :prop="field.key"
      >
        <template v-if="field.type === 'text'">
          <el-input
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="readonly"
          />
        </template>
        <template v-else-if="field.type === 'number'">
          <el-input-number
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="readonly"
            class="!w-full"
          />
        </template>
        <template v-else-if="field.type === 'date'">
          <el-date-picker
            v-model="formData[field.key]"
            type="date"
            :placeholder="field.placeholder || `请选择${field.label}`"
            :disabled="readonly"
            class="!w-full"
            value-format="YYYY-MM-DD"
          />
        </template>
        <template v-else-if="field.type === 'select'">
          <el-select
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请选择${field.label}`"
            :disabled="readonly"
            class="!w-full"
          >
            <el-option
              v-for="opt in getOptions(field)"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </template>
        <template v-else-if="field.type === 'textarea'">
          <el-input
            v-model="formData[field.key]"
            type="textarea"
            :rows="3"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="readonly"
          />
        </template>
        <template v-else-if="field.type === 'radio'">
          <el-radio-group v-model="formData[field.key]" :disabled="readonly">
            <el-radio
              v-for="opt in getOptions(field)"
              :key="opt.value"
              :label="opt.value"
            >
              {{ opt.label }}
            </el-radio>
          </el-radio-group>
        </template>
        <template v-else-if="field.type === 'checkbox'">
          <el-checkbox-group v-model="formData[field.key]" :disabled="readonly">
            <el-checkbox
              v-for="opt in getOptions(field)"
              :key="opt.value"
              :label="opt.value"
            >
              {{ opt.label }}
            </el-checkbox>
          </el-checkbox-group>
        </template>
        <template v-else>
          <el-input
            v-model="formData[field.key]"
            :placeholder="field.placeholder || `请输入${field.label}`"
            :disabled="readonly"
          />
        </template>

        <div v-if="field.required" class="field-required-tip">
          <el-tag size="small" type="danger" effect="plain">必填</el-tag>
        </div>
        <div v-if="field.validation" class="field-validation-tip">
          <span class="tip-text">格式：{{ field.validation }}</span>
        </div>
      </el-form-item>

      <div v-if="!readonly" class="form-actions">
        <el-button
          type="primary"
          :loading="submitting"
          class="submit-btn"
          @click="handleSubmit"
        >
          提交
        </el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'DatabiEntryFormPreview' })

const props = defineProps<{
  formConfig: any
  readonly?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', data: Record<string, any>): void
}>()

const formRef = ref()
const submitting = ref(false)
const formData = reactive<Record<string, any>>({})

const fields = computed<any[]>(() => {
  if (!props.formConfig) return []
  return props.formConfig.fields || []
})

const formRules = computed(() => {
  const rules: Record<string, any[]> = {}
  fields.value.forEach((field) => {
    const fieldRules: any[] = []
    if (field.required) {
      fieldRules.push({
        required: true,
        message: `${field.label}不能为空`,
        trigger: ['blur', 'change'],
      })
    }
    if (field.validation) {
      fieldRules.push({
        pattern: new RegExp(field.validation),
        message: `${field.label}格式不正确`,
        trigger: 'blur',
      })
    }
    if (fieldRules.length > 0) {
      rules[field.key] = fieldRules
    }
  })
  return rules
})

const getOptions = (field: any) => {
  if (Array.isArray(field.options)) {
    return field.options.map((o: any) => {
      if (typeof o === 'string') return { label: o, value: o }
      return o
    })
  }
  if (typeof field.optionsText === 'string' && field.optionsText) {
    return field.optionsText
      .split('\n')
      .map((s: string) => s.trim())
      .filter(Boolean)
      .map((s: string) => ({ label: s, value: s }))
  }
  return []
}

const initFormData = () => {
  fields.value.forEach((field) => {
    if (field.type === 'checkbox') {
      formData[field.key] = field.defaultValue ? [field.defaultValue] : []
    } else {
      formData[field.key] = field.defaultValue ?? ''
    }
  })
}

watch(fields, initFormData, { immediate: true })

const handleSubmit = async () => {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitting.value = true
  try {
    emit('submit', { ...formData })
  } finally {
    submitting.value = false
  }
}

const handleReset = () => {
  formRef.value?.resetFields()
  initFormData()
}
</script>

<style scoped lang="scss">
.entry-form-preview {
  padding: 16px;
  background: #fff;
  border-radius: 8px;
}

.form-empty {
  padding: 32px 0;
}

.preview-form {
  max-width: 640px;
  margin: 0 auto;
}

.field-required-tip {
  margin-top: 4px;
}

.field-validation-tip {
  margin-top: 4px;

  .tip-text {
    font-size: 11px;
    color: #909399;
  }
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;

  .submit-btn {
    min-width: 100px;
  }
}

.is-readonly {
  .preview-form {
    pointer-events: none;
    opacity: 0.8;
  }
}
</style>
