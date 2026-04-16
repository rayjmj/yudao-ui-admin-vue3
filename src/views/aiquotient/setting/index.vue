<template>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="配置键" align="center" prop="settingKey" />
      <el-table-column label="配置值" align="center" min-width="200">
        <template #default="scope">
          <el-input v-model="scope.row.settingValue" placeholder="请输入配置值" />
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="description" />
      <el-table-column label="操作" align="center" width="100">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="handleSave(scope.row)"
            v-hasPermi="['ai:aq-setting:update']"
          >
            保存
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { AqSettingApi } from '@/api/aiquotient/setting'

defineOptions({ name: 'AqSetting' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const list = ref([]) // 列表的数据

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    list.value = await AqSettingApi.getSettingList()
  } finally {
    loading.value = false
  }
}

/** 保存按钮操作 */
const handleSave = async (row: any) => {
  try {
    await AqSettingApi.updateSetting({ key: row.settingKey, value: row.settingValue })
    message.success('保存成功')
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
