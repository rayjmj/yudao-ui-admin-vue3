<template>
  <ContentWrap>
    <el-tabs>
      <el-tab-pane :label="t('pageLabels.p13d00fbccf')">
        <ChatConversationList />
      </el-tab-pane>
      <el-tab-pane :label="t('pageLabels.p450739982d')">
        <ChatMessageList />
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
</template>

<script setup lang="ts">
import ChatConversationList from './ChatConversationList.vue'
import ChatMessageList from './ChatMessageList.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


/** AI 聊天对话 列表 */
defineOptions({ name: 'AiChatManager' })
</script>
