<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item :label="t('pageLabels.pb834cc010a')" prop="name">
        <el-input
          v-model="queryParams.name"
          :placeholder="t('pageLabels.p76f5524410')"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.pdba277df58')" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p84e3802f60')" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-:placeholder="t('pageLabels.p1f29196891')"
          end-:placeholder="t('pageLabels.pf4b9b2b5de')"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['bpm:user-group:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list">
      <el-table-column :label="t('pageLabels.p9f42dac67e')" align="center" prop="id" />
      <el-table-column :label="t('pageLabels.pb834cc010a')" align="center" prop="name" />
      <el-table-column :label="t('pageLabels.p412f54dc38')" align="center" prop="description" />
      <el-table-column :label="t('pageLabels.pc1ee9f0190')" align="center">
        <template #default="scope">
          <span v-for="userId in scope.row.userIds" :key="userId" class="pr-5px">
            {{ userNicknameMap[userId] ?? '…' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        :label="t('pageLabels.p84e3802f60')"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
      />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['bpm:user-group:update']"
          >
            {{ t('pageLabels.pa7f814c0a4') }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['bpm:user-group:delete']"
          >
            {{ t('pageLabels.p3755f56f2f') }}
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <UserGroupForm ref="formRef" @success="getList" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as UserGroupApi from '@/api/bpm/userGroup'
import * as UserApi from '@/api/system/user'
import UserGroupForm from './UserGroupForm.vue'

defineOptions({ name: 'BpmUserGroup' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: null,
  status: null,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
/** id -> 昵称（列表展示用，按页懒加载补全） */
const userNicknameMap = reactive<Record<number, string>>({})

const ensureUserNicknames = async (rows: { userIds?: number[] }[]) => {
  const ids = new Set<number>()
  for (const row of rows) {
    for (const uid of row.userIds || []) {
      if (userNicknameMap[uid] == null) ids.add(uid)
    }
  }
  await Promise.all(
    [...ids].map(async (id) => {
      try {
        const u = await UserApi.getUser(id)
        userNicknameMap[id] = u.nickname
      } catch {
        userNicknameMap[id] = `#${id}`
      }
    })
  )
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await UserGroupApi.getUserGroupPage(queryParams)
    list.value = data.list
    total.value = data.total
    await ensureUserNicknames(data.list || [])
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await UserGroupApi.deleteUserGroup(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  await getList()
})
</script>
