import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { describeTablePlugin } from './table-plugin-suite.ts'
import { Config } from '../src/config.ts'
import { parseMaterial, runCheck, SPEC } from '../src/model.ts'
import { buildView } from '../src/view.ts'
import { inject, name, readMaterial, resolvePackageFile, TOOL_NAME } from '../src/index.ts'

describeTablePlugin({
  name,
  inject,
  TOOL_NAME,
  resolvePackageFile,
  Config,
  rulesFile: 'rules/review-reply-check.yaml',
  parseMaterial,
  runCheck,
  buildView,
  columnNames: SPEC.columns,
  samples: {
    good: {
          "manuscriptNo": "XYZ-2026-0186",
          "title": "某某研究",
          "journal": "某某学报",
          "round": "第 1 轮",
          "dueAt": "2026-05-10",
          "rows": [
                {
                      "序号": "R1-1",
                      "审稿人": "审稿人一",
                      "意见类型": "方法",
                      "指向位置": "第 3 节 3.2",
                      "审稿意见": "3.2 节的样本量未说明估算依据，请补充。",
                      "重要程度": "重要",
                      "作者回应": "同意补充。已在 3.2 节末增加样本量估算说明，并引用既往研究作为依据。",
                      "修改说明": "新增一段样本量估算依据，引用两项既往研究并给出效应量假设。",
                      "修改位置": "第 8 页第 12—18 行（修订稿 3.2 节末）",
                      "处理状态": "已修改",
                      "回应人": "通讯作者",
                      "回应日期": "2026-05-06"
                }
          ]
    },
    unknownColumn: { rows: [{ 备注: '甲' }] },
  },
})

describe('material byte cap (review)', () => {
  it('rejects a material file and inline text over maxBytes before reading', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'review-cap-'))
    try {
      const file = path.join(dir, 'material.json')
      await writeFile(file, '{"rows":[{"x":"1"}],"padding":"' + 'x'.repeat(200) + '"}', 'utf8')
      const signal = new AbortController().signal
      await expect(readMaterial(file, undefined, signal, 50)).rejects.toThrow(/过大/u)
      await expect(readMaterial(undefined, 'x'.repeat(200), signal, 50)).rejects.toThrow(/过大/u)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
