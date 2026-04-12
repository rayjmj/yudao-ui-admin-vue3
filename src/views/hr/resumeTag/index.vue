<template>
  <ContentWrap>
    <div class="flex items-center justify-between mb-16px">
      <h3 class="font-bold">简历标签管理</h3>
      <el-button type="primary" @click="openForm('create')" v-hasPermi="['hr:resume-tag:create']">
        <Icon icon="ep:plus" class="mr-5px" />新增标签
      </el-button>
    </div>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="80" />
      <el-table-column label="标签名称" align="center" prop="name" min-width="150">
        <template #default="{ row }">
          <el-tag :color="row.color || '#409EFF'" effect="dark" style="border: none">{{ row.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="颜色" align="center" prop="color" width="100">
        <template #default="{ row }">
          <span
            class="inline-block w-24px h-24px rounded"
            :style="{ backgroundColor: row.color || '#409EFF' }"
          ></span>
        </template>
      </el-table-column>
      <el-table-column label="排序" align="center" prop="sort" width="80" />
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column label="操作" align="center" width="150">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="openForm('update', row)"
            v-hasPermi="['hr:resume-tag:update']"
          >编辑</el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(row.id)"
            v-hasPermi="['hr:resume-tag:delete']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
  <!-- 标签表单弹窗 -->
  <Dialog :title="formType === 'create' ? '新增标签' : '编辑标签'" v-model="dialogVisible" width="500px">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <el-form-item label="标签名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入标签名称" />
      </el-form-item>
      <el-form-item label="标签颜色" prop="color">
        <el-color-picker v-model="formData.color" />
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input-number v-model="formData.sort" :min="0" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确认</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ResumeTagApi, TagVO } from '@/api/hr/resumeTag'

defineOptions({ name: 'HrResumeTag' })

const message = useMessage()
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
const rules = reactive({
  name: [{ required: true, message: '标签名称不能为空', trigger: 'blur' }]
})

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
      message.success('创建成功')
    } else {
      await ResumeTagApi.update(formData.value)
      message.success('修改成功')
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
    message.success('删除成功')
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
