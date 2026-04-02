<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true">
      <el-form-item label="会议名称" prop="eventName">
        <el-input v-model="queryParams.eventName" placeholder="请输入" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" />重置</el-button>
        <el-button type="primary" plain @click="openForm('create')"><Icon icon="ep:plus" />新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="会议名称" prop="eventName" />
      <el-table-column label="会议日期" prop="eventDate" width="180" />
      <el-table-column label="地点" prop="location" />
      <el-table-column label="操作" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
</template>

<script setup lang="ts">
defineOptions({ name: 'CrmAcademicEvent' })
const loading = ref(true)
const total = ref(0)
const list = ref([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, eventName: undefined })
const getList = async () => { loading.value = false }
const handleQuery = () => { getList() }
const resetQuery = () => { queryParams.eventName = undefined; handleQuery() }
const openForm = (type: string, id?: number) => {}
onMounted(() => getList())
</script>
