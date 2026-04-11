<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.xianSuoMingCheng')" prop="name">
            <el-input v-model="formData.name" :placeholder="t('crm.ui.clue.clue.qingShuRuXianSuoMingCheng')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.customerFollowList.keHuLaiYuan')" prop="source">
            <el-select v-model="formData.source" :placeholder="t('crm.ui.clue.clue.qingXuanZeKeHuLaiYuan')" class="w-1/1">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.CRM_CUSTOMER_SOURCE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.shouJi')" prop="mobile">
            <el-input v-model="formData.mobile" :placeholder="t('crm.ui.clue.clue.qingShuRuShouJi')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.fuZeRen')" prop="ownerUserId">
            <GenericRemoteIdSelect
              v-model="formData.ownerUserId"
              :disabled="formType !== 'create'"
              :placeholder="t('crm.ui.business.business.shuRuXingMingZhangHaoHuoShouJiHaoSouSuo')"
              :build-params="(kw) => ({ keyword: kw || undefined })"
              :load-page="UserApi.getUserPage"
              :load-one="UserApi.getUser"
              :label-formatter="(u) => `${u.nickname}（${u.username}）`"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.dianHua')" prop="telephone">
            <el-input v-model="formData.telephone" :placeholder="t('crm.ui.clue.clue.qingShuRuDianHua')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.youXiang')" prop="email">
            <el-input v-model="formData.email" :placeholder="t('crm.ui.clue.clue.qingShuRuYouXiang')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.clue.clue.weiXin')" prop="wechat">
            <el-input v-model="formData.wechat" :placeholder="t('crm.ui.clue.clue.qingShuRuWeiXin')" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="QQ" prop="qq">
            <el-input v-model="formData.qq" :placeholder="t('crm.ui.clue.clue.qQ')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.keHuHangYe')" prop="industryId">
            <el-select v-model="formData.industryId" :placeholder="t('crm.ui.clue.clue.qingXuanZeKeHuHangYe')" class="w-1/1">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.CRM_CUSTOMER_INDUSTRY)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.keHuJiBie')" prop="level">
            <el-select v-model="formData.level" :placeholder="t('crm.ui.clue.clue.qingXuanZeKeHuJiBie')" class="w-1/1">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.CRM_CUSTOMER_LEVEL)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.diZhi')" prop="areaId">
            <el-cascader
              v-model="formData.areaId"
              :options="areaList"
              :props="defaultProps"
              class="w-1/1"
              clearable
              filterable
              :placeholder="t('crm.ui.clue.clue.qingXuanZeChengShi')"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.clue.clue.xiangXiDiZhi')" prop="detailAddress">
            <el-input v-model="formData.detailAddress" :placeholder="t('crm.ui.clue.clue.qingShuRuXiangXiDiZhi')" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.xiaCiLianXiShiJian')" prop="contactNextTime">
            <el-date-picker
              v-model="formData.contactNextTime"
              :placeholder="t('crm.ui.clue.clue.xuanZeXiaCiLianXiShiJian')"
              type="datetime"
              value-format="x"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item :label="t('crm.ui.backlog.components.clueFollowList.beiZhu')" prop="remark">
            <el-input type="textarea" v-model="formData.remark" :placeholder="t('crm.ui.business.business.qingShuRuBeiZhu')" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('common.ok') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('common.cancel') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as ClueApi from '@/api/crm/clue'
import * as AreaApi from '@/api/system/area'
import { defaultProps } from '@/utils/tree'
import * as UserApi from '@/api/system/user'
import { useUserStore } from '@/store/modules/user'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const areaList = ref([]) // 地区列表
const formData = ref({
  id: undefined,
  name: undefined,
  contactNextTime: undefined,
  ownerUserId: 0,
  mobile: undefined,
  telephone: undefined,
  qq: undefined,
  wechat: undefined,
  email: undefined,
  areaId: undefined,
  detailAddress: undefined,
  industryId: undefined,
  level: undefined,
  source: undefined,
  remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '线索名称不能为空', trigger: 'blur' }],
  ownerUserId: [{ required: true, message: '负责人不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ClueApi.getClue(id)
    } finally {
      formLoading.value = false
    }
  }
  // 获得地区列表
  areaList.value = await AreaApi.getAreaTree()
  // 默认新建时选中自己
  if (formType.value === 'create') {
    formData.value.ownerUserId = useUserStore().getUser.id
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as ClueApi.ClueVO
    if (formType.value === 'create') {
      await ClueApi.createClue(data)
      message.success(t('common.createSuccess'))
    } else {
      await ClueApi.updateClue(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: undefined,
    contactNextTime: undefined,
    ownerUserId: 0,
    mobile: undefined,
    telephone: undefined,
    qq: undefined,
    wechat: undefined,
    email: undefined,
    areaId: undefined,
    detailAddress: undefined,
    industryId: undefined,
    level: undefined,
    source: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
