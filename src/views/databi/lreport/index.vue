<template>
  <div class="lreport-list">
    <el-card shadow="never">
      <template #header>
        <div class="lreport-list__header">
          <span>报表管理</span>
          <el-button type="primary" @click="openDesigner()">
            <el-icon><Plus /></el-icon>
            新建报表
          </el-button>
        </div>
      </template>

      <el-table v-loading="loading" :data="reportList" border stripe>
        <el-table-column label="报表名称" prop="name" min-width="200" />
        <el-table-column label="路径" prop="path" min-width="260" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDesigner(row.path)">设计</el-button>
            <el-button type="success" link @click="openPreview(row.path)">预览</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { LuckReportApi, type ReportFile } from '@/api/databi/lreport'

const router = useRouter()
const loading = ref(false)
const reportList = ref<ReportFile[]>([])

async function fetchList() {
  loading.value = true
  try {
    reportList.value = await LuckReportApi.getReportList()
  } catch (e) {
    ElMessage.error('获取报表列表失败')
  } finally {
    loading.value = false
  }
}

function openDesigner(reportPath?: string) {
  const route = router.resolve({
    name: 'LuckReportDesigner',
    query: reportPath ? { reportPath } : {}
  })
  window.open(route.href, '_blank')
}

function openPreview(reportPath: string) {
  const route = router.resolve({
    name: 'LuckReportPreview',
    query: { reportPath }
  })
  window.open(route.href, '_blank')
}

async function handleDelete(row: ReportFile) {
  await ElMessageBox.confirm(`确认删除报表「${row.name}」？`, '提示', { type: 'warning' })
  await LuckReportApi.deleteReport(row.path)
  ElMessage.success('删除成功')
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped lang="scss">
.lreport-list {
  padding: 16px;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
