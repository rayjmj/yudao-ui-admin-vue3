<template>
  <ContentWrap>
    <!-- 操作工具栏 -->
    <el-upload
      action=""
      :before-upload="handleUpload"
      :show-file-list="false"
      accept=".woff2,.woff,.ttf,.otf"
      v-hasPermi="['databi:font:create']"
    >
      <el-button type="primary" plain>
        <Icon icon="ep:upload" class="mr-5px" /> 上传字体
      </el-button>
    </el-upload>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="字体名称" align="center" prop="name" min-width="150" />
      <el-table-column label="Font Family" align="center" prop="fontFamily" min-width="150" />
      <el-table-column label="文件大小" align="center" width="120">
        <template #default="scope">
          {{ (scope.row.fileSize / 1024).toFixed(1) }} KB
        </template>
      </el-table-column>
      <el-table-column label="预览" align="center" min-width="200">
        <template #default="scope">
          <span :style="{ fontFamily: scope.row.fontFamily }">
            The quick brown fox 中文预览 1234
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="100">
        <template #default="scope">
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['databi:font:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 空状态 -->
    <el-empty v-if="!loading && list.length === 0" description="暂无字体数据" />
  </ContentWrap>
</template>
<script lang="ts" setup>
import { FontApi } from '@/api/databi/font'

defineOptions({ name: 'DatabiFont' })

const message = useMessage()
const loading = ref(false)
const list = ref<any[]>([])

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    list.value = await FontApi.getFontList()
  } finally {
    loading.value = false
  }
}

/** 上传字体 */
const handleUpload = async (file: File) => {
  const name = file.name.replace(/\.[^/.]+$/, '')
  const fontFamily = name
  await FontApi.uploadFont(file, name, fontFamily)
  message.success('上传成功')
  await getList()
  return false
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await FontApi.deleteFont(id)
    message.success('删除成功')
    await getList()
  } catch {}
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
