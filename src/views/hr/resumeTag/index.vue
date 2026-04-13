<template>
  <ContentWrap>
    <div class="flex items-center justify-between mb-16px">
      <h3 class="font-bold">{{ t('hr.resumeTag.title') }}</h3>
      <el-button type="primary" @click="openForm('create')" v-hasPermi="['hr:resume-tag:create']">
        <Icon icon="ep:plus" class="mr-5px" />{{ t('hr.resumeTag.add') }}
      </el-button>
    </div>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="80" />
      <el-table-column :label="t('hr.resumeTag.tagName')" align="center" prop="name" min-width="120">
        <template #default="{ row }">
          <el-tag :color="row.color || '#409EFF'" effect="dark" style="border: none">{{ row.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resumeTag.tagColor')" align="center" prop="color" width="110">
        <template #default="{ row }">
          <span
            class="inline-block w-24px h-24px rounded"
            :style="{ backgroundColor: row.color || '#409EFF' }"
          ></span>
        </template>
      </el-table-column>
      <el-table-column :label="t('hr.resumeTag.sort')" align="center" prop="sort" width="80" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('common.operate')" align="center" width="150">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="openForm('update', row)"
            v-hasPermi="['hr:resume-tag:update']"
          >{{ t('action.edit') }}</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(row.id)"
            v-hasPermi="['hr:resume-tag:delete']"
          >{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
  <!-- 标签表单弹窗 -->
  <Dialog :title="formType === 'create' ? t('hr.resumeTag.createTitle') : t('hr.resumeTag.editTitle')" v-model="dialogVisible" width="500px">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <el-form-item :label="t('hr.resumeTag.tagName')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('hr.resumeTag.tagNamePlaceholder')" />
      </el-form-item>
      <el-form-item :label="t('hr.resumeTag.tagColor')" prop="color">
        <el-color-picker v-model="formData.color" />
      </el-form-item>
      <el-form-item :label="t('hr.resumeTag.sort')" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">{{ t('common.ok') }}</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ResumeTagApi, TagVO } from '@/api/hr/resumeTag'

defineOptions({ name: 'HrResumeTag' })

const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<TagVO[]>([])

const getList = async () => {
  loading.value = true
  try {
    list.value = await ResumeTagApi.getList()
  } finally {
    loading.value = false
  }
}

// === 表单 ===
const dialogVisible = ref(false)
const formLoading = ref(false)
const formType = ref('create')
const formRef = ref()
const formData = ref<TagVO>({ name: '', color: '#409EFF', sort: 0 } as TagVO)
const rules = computed(() => ({
  name: [{ required: true, message: t('hr.resumeTag.tagNameRequired'), trigger: 'blur' }]
}))

const openForm = (type: string, row?: TagVO) => {
  dialogVisible.value = true
  formType.value = type
  formData.value = row ? { ...row } : { name: '', color: '#409EFF', sort: 0 } as TagVO
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'create') {
      await ResumeTagApi.create(formData.value)
      message.success(t('common.createSuccess'))
    } else {
      await ResumeTagApi.update(formData.value)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    await getList()
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ResumeTagApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
