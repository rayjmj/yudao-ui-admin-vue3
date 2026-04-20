<template>
  <div class="cell-value-editor">
    <!-- 父单元格配置 -->
    <div v-show="showParentGroup" ref="parentGroup">
      <div class="form-group" style="margin-bottom:6px">
        <label>{{ $t('property.prop.leftParent') }}：</label>
        <div class="u-inline">
          <u-radio-group
              v-model="leftParentType"
              @change="handleLeftParentTypeChange"
          >
            <u-radio
                v-for="option in parentTypeOptions"
                :key="option.value"
                :label="option.value"
            >
              {{ option.label }}
            </u-radio>
          </u-radio-group>
        </div>
        <div>
          <div class="u-inline">
            <u-select
                v-model="leftParentCellName"
                :clearable="true"
                :disabled="leftParentType !== 'custom'"
                @change="handleLeftParentCellNameChange"
                style="width: 100px;margin-left:10px"
            >
              <u-option
                  v-for="option in leftParentCellNameOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
              />
            </u-select>
          </div>
          <div class="u-inline">
            <u-select
                v-model="leftParentRowNumber"
                :clearable="true"
                :disabled="leftParentType !== 'custom' || leftParentCellName === 'root'"
                @change="handleLeftParentRowNumberChange"
                style="width: 100px;margin-left:10px"
            >
              <u-option
                  v-for="option in leftParentRowNumberOptionsFormatted"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
              />
            </u-select>
          </div>
        </div>
      </div>

      <div class="form-group" style="margin-bottom:6px">
        <label>{{ $t('property.prop.topParent') }}：</label>
        <div class="u-inline">
          <u-radio-group
              v-model="topParentType"
              @change="handleTopParentTypeChange"
          >
            <u-radio
                v-for="option in parentTypeOptions"
                :key="option.value"
                :label="option.value"
            >
              {{ option.label }}
            </u-radio>
          </u-radio-group>
        </div>
        <div>
          <div class="u-inline">
            <u-select
                v-model="topParentCellName"
                :disabled="topParentType !== 'custom'"
                :clearable="true"
                @change="handleTopParentCellNameChange"
                style="width: 100px;margin-left:10px"
            >
              <u-option
                  v-for="option in topParentCellNameOptions"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
              />
            </u-select>
          </div>
          <div class="u-inline">
            <u-select
                v-model="topParentRowNumber"
                :clearable="true"
                :disabled="topParentType !== 'custom' || topParentCellName === 'root'"
                @change="handleTopParentRowNumberChange"
                style="width: 100px;margin-left:10px"
            >
              <u-option
                  v-for="option in topParentRowNumberOptionsFormatted"
                  :key="option.value"
                  :value="option.value"
                  :label="option.label"
              />
            </u-select>
          </div>
        </div>
      </div>
    </div>

    <!-- 渲染器配置 -->
    <div v-show="showRendererGroup" ref="rendererGroup" class="form-group" style="margin-bottom:6px">
      <label>{{ $t('property.prop.renderBean') }}：</label>
      <div class="input-group" style="display: inline-block;width: 290px;height: 22px;">
        <div class="u-inline">
          <u-input
            v-model="rendererBean"
            style="width: 204px"
            @change="handleRendererChange"
          />
        </div>
        <span class="input-group-btn">
          <u-button @click="handleSelectRenderer">
            {{ $t('property.prop.selectBean') }}
          </u-button>
        </span>
      </div>
    </div>

    <!-- 链接配置 -->
    <fieldset v-show="showLinkGroup" ref="linkGroup" class="link-fieldset">
      <legend class="link-legend">
        {{ $t('property.prop.linkConfig') }}
      </legend>
      <div class="form-group" style="margin-bottom:8px">
        <label>URL(<span style="font-size: 12px;color: #747474">{{ $t('property.prop.urlExpressionSupport') }}</span>)：</label>
        <div class="u-inline" style="display:flex;align-items:center;gap:6px">
          <u-input
            v-model="linkUrl"
            :placeholder="$t('property.prop.urlExpressionExample')"
            style="flex:1;min-width:0"
            @change="handleLinkUrlChange"
          />
          <u-button @click="showDrilldownPickerAndLoad()" style="white-space:nowrap">
            选择报表
          </u-button>
        </div>
      </div>
      <!-- 钻取报表选择器 -->
      <div v-if="showDrilldownPicker" class="drilldown-picker">
        <div class="drilldown-picker-header">
          <span>{{ cellType === 'subreport' ? '选择子报表' : '选择钻取目标报表' }}</span>
          <span style="font-size:16px;cursor:pointer" @click="showDrilldownPicker = false">×</span>
        </div>
        <div v-if="drilldownLoading" style="padding:8px;font-size:12px;color:#999">
          加载中...
        </div>
        <div v-else-if="drilldownError" style="padding:8px;font-size:12px;color:#f56c6c">
          加载失败，请检查网络或登录状态
        </div>
        <div v-else-if="drilldownReports.length === 0" style="padding:8px;font-size:12px;color:#999">
          暂无报表
        </div>
        <div
          v-for="r in drilldownReports"
          :key="r.path"
          class="drilldown-report-item"
          @click="selectDrilldownReport(r)"
        >
          <span>{{ r.name }}</span>
          <span style="font-size:11px;color:#909399">{{ r.path }}</span>
        </div>
        <div style="padding:8px;font-size:11px;color:#909399">
          参数示例：在 URL 中追加 &amp;参数名=${单元格字段名}
        </div>
      </div>
      <div class="form-group" style="margin-bottom:0">
        <label>{{ $t('property.prop.target') }}：</label>
        <div class="u-inline">
          <u-select
            v-model="linkTarget"
            :clearable="true"
            @change="handleLinkTargetChange"
            style="width: 120px"
          >
            <u-option
              v-for="option in linkTargetOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </u-select>
        </div>
        <u-button
          type="primary"
          style="margin-left: 10px;"
          @click="handleUrlParameterConfig"
        >
          {{ $t('property.prop.urlParameterConfig') }}
        </u-button>
      </div>
    </fieldset>

    <!-- 单元格类型 -->
    <div v-show="showTypeGroup" ref="typeGroup" class="form-group" style="margin-top: 10px;margin-bottom:10px;">
      <label>{{ $t('property.prop.cellType') }}：</label>
      <div class="u-inline">
          <u-select
            v-model="cellType"
            :clearable="true"
            @change="handleCellTypeChange"
          >
            <u-option
              v-for="option in cellTypeOptions"
              :key="option.value"
              :value="option.value"
              :label="option.label"
            />
          </u-select>
        </div>
    </div>

    <!-- 子报表配置面板 -->
    <div v-if="cellType === 'subreport'" class="subreport-panel">
      <div class="form-group">
        <label>目标报表：</label>
        <div style="display:flex;align-items:center;gap:6px">
          <u-input
            v-model="subreportPath"
            placeholder="db:子报表名称"
            style="width:260px"
            @change="handleSubreportChange"
          />
          <u-button @click="showDrilldownPickerAndLoad()">选择</u-button>
        </div>
      </div>
      <div class="form-group">
        <label>参数映射：</label>
        <div class="subreport-mappings">
          <div
            v-for="(m, idx) in subreportMappings"
            :key="idx"
            class="subreport-mapping-row"
          >
            <u-input v-model="m.parentField" placeholder="主表字段" style="width:110px" @change="handleSubreportChange" />
            <span style="padding:0 6px;color:#909399">→</span>
            <u-input v-model="m.childParam" placeholder="子表参数" style="width:110px" @change="handleSubreportChange" />
            <u-button type="danger" @click="removeMapping(idx)" style="padding:4px 8px">×</u-button>
          </div>
          <u-button @click="addMapping" style="width:100%;margin-top:6px">+ 添加参数映射</u-button>
        </div>
      </div>
    </div>

    <!-- URL参数对话框 -->
    <URLParameterDialog
      v-show="urlParameterDialogVisible"
      :visible="urlParameterDialogVisible"
      :parameters="linkParameters || []"
      @update:visible="handleUrlParameterDialogClose"
      @parameters-change="handleLinkParametersChange"
    />
  </div>
</template>

<script>
import { showAlert } from '@/utils/comnon.js';
import { setDirty } from '@/utils/table.js';
import { deepCopy } from '@/components/utils/index.js';
import { getCell, getCellName, setCell } from "@/utils/contextActions";
import URLParameterDialog from '@/views/report/designer/resource-panel/property-panel/url-parameter-dialog/index.vue';
import USelect from '@/components/select/index.vue';
import UOption from '@/components/option/index.vue';
import URadioGroup from '@/components/radio-group/index.vue';
import URadio from '@/components/radio/index.vue';
import UInput from '@/components/input/index.vue';
import UButton from '@/components/button/index.vue';
import TableManager from '@/views/report/designer/edit-table/manager.js';
import request from '@/utils/request';

export default {
  name: 'CellValueEditor',
  components: {
    URLParameterDialog,
    USelect,
    UOption,
    URadioGroup,
    URadio,
    UInput,
    UButton
  },
  props: {
    showParentGroup: {
      type: Boolean,
      default: false
    },
    showRendererGroup: {
      type: Boolean,
      default: false
    },
    showLinkGroup: {
      type: Boolean,
      default: false
    },
    showTypeGroup: {
      type: Boolean,
      default: false
    },
    rowIndex: {
      type: Number,
      default: 0
    },
    colIndex: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      urlParameterDialogVisible: false,
      leftParentCellNameOptions: [],
      leftParentRowNumberOptions: [],
      topParentCellNameOptions: [],
      topParentRowNumberOptions: [],
      leftParentType: 'default',
      topParentType: 'default',
      leftParentCellName: '',
      leftParentRowNumber: '',
      topParentCellName: '',
      topParentRowNumber: '',
      rendererBean: '',
      linkUrl: '',
      linkTarget: '_blank',
      cellType: 'simple',
      linkParameters: [],
      // 钻取报表选择器
      showDrilldownPicker: false,
      drilldownReports: [],
      drilldownLoading: false,
      drilldownError: false,
      // 子报表配置
      subreportPath: '',
      subreportMappings: []  // [{parentField, childParam}]
    };
  },
  computed: {
    parentTypeOptions() {
      return [
        { label: this.$t('property.prop.default'), value: 'default' },
        { label: this.$t('property.prop.custom'), value: 'custom' }
      ];
    },
    leftParentRowNumberOptionsFormatted() {
      return this.leftParentRowNumberOptions.map(num => ({
        label: num,
        value: num.toString()
      }));
    },
    topParentRowNumberOptionsFormatted() {
      return this.topParentRowNumberOptions.map(num => ({
        label: num,
        value: num.toString()
      }));
    },
    linkTargetOptions() {
      return [
        { label: this.$t('property.prop.newWindow'), value: '_blank' },
        { label: this.$t('property.prop.currentWindow'), value: '_self' },
        { label: this.$t('property.prop.parentWindow'), value: '_parent' },
        { label: this.$t('property.prop.topWindow'), value: '_top' }
      ];
    },
    cellTypeOptions() {
      return [
        { label: this.$t('property.prop.text'), value: 'simple' },
        { label: this.$t('property.prop.expr'), value: 'expression' },
        { label: this.$t('property.prop.dataset'), value: 'dataset' },
        { label: this.$t('property.prop.image'), value: 'image' },
        { label: this.$t('property.prop.slash'), value: 'slash' },
        { label: this.$t('property.prop.qrcode'), value: 'qrcode' },
        { label: this.$t('property.prop.barcode'), value: 'barcode' },
        { label: this.$t('property.prop.chart'), value: 'chart' },
        { label: this.$t('property.prop.subreport'), value: 'subreport' }
      ];
    }
  },
  watch: {
    rowIndex() {
      this.buildParentCellNameOptions();
      this.buildParentRowNumberOptions();
      this.updateLinkParameters();
    },
    colIndex() {
      this.buildParentCellNameOptions();
      this.buildParentRowNumberOptions();
      this.updateLinkParameters();
    }
  },
  mounted() {
    this.buildParentCellNameOptions();
    this.buildParentRowNumberOptions();
    this.updateLinkParameters();
  },
  methods: {
    updateLinkParameters() {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (cellDef && cellDef.linkParameters) {
        this.linkParameters = cellDef.linkParameters;
      } else {
        this.linkParameters = [];
      }
    },
    buildParentCellNameOptions() {
      const hot = TableManager.get();
      const countCols = hot.countCols();
      const cellDef = getCell(this.rowIndex, this.colIndex);

      this.leftParentCellNameOptions = [{ value: 'root', label: this.$t('property.prop.none') }];
      this.topParentCellNameOptions = [{ value: 'root', label: this.$t('property.prop.none') }];

      for (let j = 0; j < countCols; j++) {
        let name = getCellName(null, j);
        this.leftParentCellNameOptions.push({ value: name, label: name });
        this.topParentCellNameOptions.push({ value: name, label: name });
      }

      if (cellDef && cellDef.leftParentCellName) {
        this.leftParentType = 'custom';
        const name = cellDef.leftParentCellName;
        if (name === 'root') {
          this.leftParentCellName = 'root';
          this.leftParentRowNumber = '';
        } else {
          const data = this.parseCellName(name);
          this.leftParentCellName = data.name;
          this.leftParentRowNumber = data.num;
        }
      } else {
        this.leftParentType = 'default';
        if (this.colIndex === 0) {
          this.leftParentCellName = 'root';
          this.leftParentRowNumber = '';
        } else {
          let row = this.rowIndex, col = this.colIndex - 1;
          const hot = TableManager.get();
          const td = hot.getCell(row, col);
          if (this.isCellHidden(td)) {
            const mergeCells = hot.getSettings().mergeCells;
            for (const item of mergeCells) {
              const rowStart = item.row, rowspan = item.rowspan, colStart = item.col, colspan = item.colspan;
              const rowEnd = rowStart + rowspan - 1, colEnd = colStart + colspan - 1;
              if (row >= rowStart && row <= rowEnd && col >= colStart && col <= colEnd) {
                row = rowStart;
                col = colStart;
                break;
              }
            }
          }
          const cellName = getCellName(row, col);
          const data = this.parseCellName(cellName);
          this.leftParentCellName = data.name;
          this.leftParentRowNumber = data.num;
        }
      }

      if (cellDef && cellDef.topParentCellName) {
        this.topParentType = 'custom';
        const name = cellDef.topParentCellName;
        if (name === 'root') {
          this.topParentCellName = 'root';
          this.topParentRowNumber = '';
        } else {
          const data = this.parseCellName(name);
          this.topParentCellName = data.name;
          this.topParentRowNumber = data.num;
        }
      } else {
        this.topParentType = 'default';
        if (this.rowIndex === 0) {
          this.topParentCellName = 'root';
          this.topParentRowNumber = '';
        } else {
          let row = this.rowIndex - 1, col = this.colIndex;
          const hot = TableManager.get();
          const td = hot.getCell(row, col);
          if (this.isCellHidden(td)) {
            const mergeCells = hot.getSettings().mergeCells;
            for (const item of mergeCells) {
              const rowStart = item.row, rowspan = item.rowspan, colStart = item.col, colspan = item.colspan;
              const rowEnd = rowStart + rowspan - 1, colEnd = colStart + colspan - 1;
              if (row >= rowStart && row <= rowEnd && col >= colStart && col <= colEnd) {
                row = rowStart;
                col = colStart;
                break;
              }
            }
          }
          const cellName = getCellName(row, col);
          const data = this.parseCellName(cellName);
          this.topParentCellName = data.name;
          this.topParentRowNumber = data.num;
        }
      }

      if (cellDef && cellDef.cellStyle && cellDef.cellStyle.renderer) {
        this.rendererBean = cellDef.cellStyle.renderer;
      } else {
        this.rendererBean = '';
      }

      if (cellDef) {
        this.linkUrl = cellDef.linkUrl || '';
        this.linkTarget = cellDef.linkTargetWindow || '_blank';
      } else {
        this.linkUrl = '';
        this.linkTarget = '_blank';
      }

      if (cellDef && cellDef.value) {
        let type = cellDef.value.type || 'simple';
        if (type === 'zxing') {
          this.cellType = cellDef.value.category;
        } else {
          this.cellType = type;
        }
        // 回填子报表配置
        if (type === 'subreport') {
          this.subreportPath = cellDef.value.reportPath || '';
          this.subreportMappings = (cellDef.value.mappings || []).map(m => ({
            parentField: m.parentField || '',
            childParam: m.childParam || ''
          }));
        }
      } else {
        this.cellType = 'simple';
      }
    },

    buildParentRowNumberOptions() {
      const hot = TableManager.get();
      const countRows = hot.countRows();

      this.leftParentRowNumberOptions = [];
      this.topParentRowNumberOptions = [];

      for (let j = 0; j < countRows; j++) {
        this.leftParentRowNumberOptions.push(j + 1);
        this.topParentRowNumberOptions.push(j + 1);
      }
    },

    handleLeftParentTypeChange(value) {
      if (value === 'default') {
        this.setParentCell(null, true);
      }
    },

    handleLeftParentCellNameChange(value) {
      if (value === 'root') {
        this.setParentCell('root', true);
      } else {
        const num = this.leftParentRowNumber;
        if (value !== '' && num !== '') {
          this.setParentCell(value + num.toString(), true);
        }
      }
    },

    handleLeftParentRowNumberChange(value) {
      const name = this.leftParentCellName;
      if (name === 'root') {
        this.setParentCell('root', true);
      } else {
        if (name !== '' && value !== '') {
          this.setParentCell(name + value.toString(), true);
        }
      }
    },

    handleTopParentTypeChange(value) {
      if (value === 'default') {
        this.setParentCell(null, false);
      }
    },

    handleTopParentCellNameChange(value) {
      if (value === 'root') {
        this.setParentCell('root', false);
      } else {
        const num = this.topParentRowNumber;
        if (value !== '' && num !== '') {
          this.setParentCell(value + num.toString(), false);
        }
      }
    },

    handleTopParentRowNumberChange(value) {
      const name = this.topParentCellName;
      if (name === 'root') {
        this.setParentCell('root', false);
      } else {
        if (name !== '' && value !== '') {
          this.setParentCell(name + value.toString(), false);
        }
      }
    },

    setParentCell(parentCellName, isLeft) {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) {
        return;
      }
      const newCellDef = deepCopy(cellDef);
      if (isLeft) {
        newCellDef.leftParentCellName = parentCellName;
      } else {
        newCellDef.topParentCellName = parentCellName;
      }
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
    },

    isCellHidden(td) {
      return td && td.style && td.style.display === 'none';
    },

    parseCellName(cellName) {
      let pos = -1;
      for (let i = 0; i < cellName.length; i++) {
        const char = cellName.charAt(i);
        const num = parseInt(char);
        if (!isNaN(num)) {
          pos = i;
          break;
        }
      }
      const name = cellName.substring(0, pos);
      const num = cellName.substring(pos, cellName.length);
      return { name, num: num.toString() };
    },

    handleRendererChange(value) {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) {
        return;
      }
      const newCellDef = deepCopy(cellDef);
      if (!newCellDef.cellStyle) {
        newCellDef.cellStyle = {};
      }
      newCellDef.cellStyle.renderer = value;
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
    },

    handleSelectRenderer() {
      this.$emit('select-renderer');
    },

    handleLinkUrlChange(value) {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) {
        return;
      }
      const newCellDef = deepCopy(cellDef);
      newCellDef.linkUrl = value;
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
    },

    handleLinkTargetChange(value) {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) {
        return;
      }
      const newCellDef = deepCopy(cellDef);
      newCellDef.linkTargetWindow = value;
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
    },

    handleUrlParameterConfig() {
      if (!this.linkUrl || this.linkUrl === '') {
        showAlert(this.$t('property.prop.urlTip'));
        return;
      }
      this.urlParameterDialogVisible = true;
    },

    // ======== 钻取报表选择器 ========
    async showDrilldownPickerAndLoad() {
      this.showDrilldownPicker = true;
      if (this.drilldownReports.length > 0) return;
      this.drilldownLoading = true;
      this.drilldownError = false;
      try {
        // 通过 Vue3 host 注册的 window bridge 调用 yudao API
        // 避免嵌入库直接拼 URL 走 nginx SPA fallback 返回 index.html
        const bridge = window.__yudaoLuckReport__;
        if (!bridge || !bridge.getReportList) throw new Error('bridge not ready');
        const list = await bridge.getReportList();
        if (Array.isArray(list)) {
          this.drilldownReports = list.map(r => ({ name: r.name, path: r.path }));
        } else {
          this.drilldownError = true;
        }
      } catch (e) {
        console.warn('[钻取] 加载报表列表失败', e);
        this.drilldownError = true;
      } finally {
        this.drilldownLoading = false;
      }
    },

    getAuthToken() {
      // yudao 使用 WebStorageCache 序列化存储，key=ACCESS_TOKEN，value 是 JSON 包裹的字符串
      try {
        const raw = localStorage.getItem('ACCESS_TOKEN');
        if (raw) {
          // WebStorageCache 存储格式：{"val":"token值","exp":...} 或直接字符串
          try {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.val) return parsed.val;
          } catch {}
          return raw; // 直接字符串时
        }
      } catch {}
      return null;
    },

    getTenantId() {
      try {
        const raw = localStorage.getItem('tenantId');
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.val != null) return String(parsed.val);
          } catch {}
          return raw;
        }
      } catch {}
      return null;
    },

    selectDrilldownReport(report) {
      if (this.cellType === 'subreport') {
        // 子报表模式：填 reportPath
        this.subreportPath = report.path;
        this.handleSubreportChange();
      } else {
        // 钻取链接模式：生成预览 URL
        const base = `/databi/lreport/preview?reportPath=${encodeURIComponent(report.path)}`;
        this.linkUrl = base + '&参数名=${字段名}';
        this.linkTarget = '_blank';
        this.handleLinkUrlChange(this.linkUrl);
        this.handleLinkTargetChange(this.linkTarget);
      }
      this.showDrilldownPicker = false;
    },

    // ======== 子报表配置 ========
    addMapping() {
      this.subreportMappings.push({ parentField: '', childParam: '' });
    },
    removeMapping(idx) {
      this.subreportMappings.splice(idx, 1);
      this.handleSubreportChange();
    },
    handleSubreportChange() {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) return;
      const newCellDef = deepCopy(cellDef);
      newCellDef.value = {
        type: 'subreport',
        reportPath: this.subreportPath,
        width: '100%',
        mappings: this.subreportMappings.filter(m => m.parentField && m.childParam)
      };
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
    },

    handleUrlParameterDialogClose() {
      this.urlParameterDialogVisible = false;
    },

    handleLinkParametersChange(value) {
      const cellDef = getCell(this.rowIndex, this.colIndex);
      if (!cellDef) {
        return;
      }
      const newCellDef = deepCopy(cellDef);
      newCellDef.linkParameters = value || [];
      setCell(this.rowIndex, this.colIndex, newCellDef);
      setDirty();
      this.linkParameters = value || [];
    },

    handleCellTypeChange(value) {
      this.$emit('cell-type-change', value);
    }
  }
};
</script>

<style scoped>
.cell-value-editor {
  width: 100%;
}

.link-fieldset {
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #d9d9d9;
  border-radius: 2px;
}

.link-legend {
  padding: 0 5px;
  font-size: 12px;
  font-weight: bold;
}

.drilldown-picker {
  max-height: 220px;
  margin-top: 8px;
  margin-bottom: 8px;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}

.drilldown-picker-header {
  display: flex;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: bold;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
  justify-content: space-between;
  align-items: center;
}

.drilldown-report-item {
  display: flex;
  padding: 7px 10px;
  font-size: 12px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  flex-direction: column;
  gap: 2px;
}

.drilldown-report-item:hover {
  color: #1677ff;
  background: #f0f7ff;
}

/* ===== 子报表配置面板 ===== */
.subreport-panel {
  padding: 8px;
  margin-top: 8px;
  background: #f9fafb;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
}

.subreport-mappings {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.subreport-mapping-row {
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
