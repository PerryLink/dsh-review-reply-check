export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface ReviewReplyPayload {
  totalReviewComments?: number;
  addressedCommentCount?: number;
  hasRevisionLocationRefs?: boolean;
  includesTrackedChanges?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-review-reply-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const REVIEW_REPLY_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'RRC-001',
    title: '评审意见逐条回复覆盖率校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
  {
    ruleId: 'RRC-002',
    title: '修改定位页码/章节引用与修订留痕校验',
    severity: 'warning',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateReviewReply(
  payload: ReviewReplyPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];
  const total = payload.totalReviewComments ?? 0;
  const addressed = payload.addressedCommentCount ?? 0;

  if (total <= 0) {
    findings.push({
      ruleId: 'RRC-001',
      title: '评审意见逐条回复覆盖率校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'totalReviewComments',
      message: '未检测到评审意见总数，请导入评审意见清单。',
    });
  } else if (addressed < total) {
    findings.push({
      ruleId: 'RRC-001',
      title: '评审意见逐条回复覆盖率校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'addressedCommentCount',
      message: `共有 ${total} 条评审意见，目前仅回复 ${addressed} 条，尚有 ${total - addressed} 条未逐条回应。`,
    });
  }

  if (!payload.hasRevisionLocationRefs || !payload.includesTrackedChanges) {
    findings.push({
      ruleId: 'RRC-002',
      title: '修改定位页码/章节引用与修订留痕校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'hasRevisionLocationRefs',
      message: '建议在回复信中标明修改页码/行号，并随附修订模式稿件。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-review-reply-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(REVIEW_REPLY_RULES, now),
    findings,
    disclaimer: '本结果仅为审稿/评审意见回复形式预检参考，学术或技术实质质量以评审专家判断为准。',
  };
}
