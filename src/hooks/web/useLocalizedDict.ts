/**
 * 字典标签本地化 —— 将后端返回的中文 dict label 映射为当前 locale 翻译
 *
 * 用法:
 *   import { useLocalizedDict } from '@/hooks/web/useLocalizedDict'
 *   const { getLocalizedDictOptions, localizeLabel } = useLocalizedDict()
 *
 *   // 替代 getIntDictOptions —— el-select 下拉选项
 *   getLocalizedDictOptions(DICT_TYPE.HR_RESUME_STATUS)
 *
 *   // 单条 label 翻译 —— 模板插值 / 自定义渲染
 *   localizeLabel(DICT_TYPE.HR_RESUME_STATUS, row.status)
 *
 * 翻译键格式: dict.{dictType}.v{value}
 *   例: dict.hr_resume_status.v0  →  "Pending"
 *   若 locale 中未定义，则 fallback 回后端原始 label。
 */
import { getIntDictOptions, getStrDictOptions, getDictOptions } from '@/utils/dict'
import type { NumberDictDataType } from '@/utils/dict'

export const useLocalizedDict = () => {
  const { t, te } = useI18n()

  /**
   * 获取本地化后的 number 类型字典选项（替代 getIntDictOptions）
   */
  const getLocalizedDictOptions = (dictType: string): NumberDictDataType[] => {
    const options = getIntDictOptions(dictType)
    return options.map((opt) => {
      const key = `dict.${dictType}.v${opt.value}`
      return {
        ...opt,
        label: te(key) ? t(key) : opt.label
      }
    })
  }

  /**
   * 获取本地化后的 string 类型字典选项（替代 getStrDictOptions）
   */
  const getLocalizedStrDictOptions = (dictType: string) => {
    const options = getStrDictOptions(dictType)
    return options.map((opt) => {
      const key = `dict.${dictType}.v${opt.value}`
      return {
        ...opt,
        label: te(key) ? t(key) : opt.label
      }
    })
  }

  /**
   * 将单个字典 value 翻译为本地化 label
   */
  const localizeLabel = (dictType: string, value: number | string | undefined | null): string => {
    if (value === undefined || value === null) return ''
    const key = `dict.${dictType}.v${value}`
    if (te(key)) return t(key)
    // fallback: 从后端字典中查原始 label
    const options = getDictOptions(dictType)
    const opt = options.find((o) => String(o.value) === String(value))
    return opt?.label || String(value)
  }

  return { getLocalizedDictOptions, getLocalizedStrDictOptions, localizeLabel }
}
