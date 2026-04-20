<template>
  <u-button
      :title="$t('tools.save.save')"
      class="tool-button"
      icon="icon-save2"
      @click="handleClick"
  >
    <SaveDialog
      :visible="visible"
      @update:visible="visible = $event"
      @saveAfter="handleSaveAfter"
    />
  </u-button>
</template>

<script>
import { showAlert } from '@/utils/comnon.js';
import { resetDirty, tableToXml } from '@/utils/table.js';
import { saveReportFile } from '@/api/designer/index.js';
import UButton from "@/components/button/index.vue";
import SaveDialog from "@/views/report/designer/tool-bar/save-as-tool/save-dialog/index.vue";
import { mapGetters } from 'vuex';

export default {
  name: 'SaveTool',
  components: {SaveDialog, UButton},
  data() {
    return {
      visible: false
    };
  },
  computed: {
    ...mapGetters('report', ['getSaveStatus', 'getFileName', 'getContext']),
    context() {
      return this.getContext;
    }
  },
  methods: {
    handleClick() {
      if (!this.getSaveStatus) {
        this.visible = true;
        return;
      }

      const content = tableToXml(this.context);
      const fullFileName = this.getFileName + ".ureport.xml";
      saveReportFile(fullFileName, content)
          .then(() => {
            showAlert(this.$t('tools.save.successSave'));
            resetDirty();
            // 保存成功后，检查是否有待归入的文件夹
            this.assignPendingFolder('db:' + this.getFileName);
          })
          .catch(error => {
            console.error('保存失败:', error);
            if (error.msg) {
              showAlert("服务端错误：" + error.msg);
            } else {
              showAlert(this.$t('tools.save.failSave'));
            }
          });
    },

    async handleSaveAfter(fullFile){
      // 首次保存（另存为）时也触发文件夹归入
      // fullFile 格式: "db:报表名.ureport.xml"
      const reportPath = fullFile.startsWith('db:') ? fullFile : 'db:' + fullFile.replace(/\.ureport\.xml$/, '');
      await this.assignPendingFolder(reportPath);  // 必须 await，否则 replace 会取消请求
      window.location.replace("?reportPath=" + fullFile);
    },

    // 保存完成后，将报表移入待归入的文件夹
    async assignPendingFolder(reportPath) {
      try {
        // 从 URL 参数读唯一 folderKey，避免多标签冲突
        const params = new URLSearchParams(window.location.search);
        const folderKey = params.get('folderKey');
        if (!folderKey) return;

        const folderIdStr = localStorage.getItem(folderKey);
        if (!folderIdStr) return;
        const folderId = parseInt(folderIdStr);
        if (isNaN(folderId)) return;

        // 通过 Vue3 host 注册的 window bridge 调用 yudao API
        const bridge = window.__yudaoLuckReport__;
        if (!bridge) return;

        const list = await bridge.getReportList();
        if (!Array.isArray(list)) return;

        const cleanPath = reportPath.replace(/\.ureport\.xml$/, '');
        const match = list.find(r => r.path === cleanPath || r.path === reportPath);
        if (!match) return;

        await bridge.moveReportToFolder(match.id, folderId);

        // 用完即删，避免后续保存重复触发
        localStorage.removeItem(folderKey);
      } catch (e) {
        console.warn('[文件夹归入] 失败', e);
      }
    }
  }
};
</script>

<style scoped>
</style>
