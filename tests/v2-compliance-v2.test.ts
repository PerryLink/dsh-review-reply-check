import { describe, it, expect } from 'vitest';
import {
  evaluateReviewReply,
  checkRuleFreshness,
  REVIEW_REPLY_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-review-reply-check v2 compliance module', () => {
  it('passes when all review comments are addressed with revision references', () => {
    const res = evaluateReviewReply(
      {
        totalReviewComments: 12,
        addressedCommentCount: 12,
        hasRevisionLocationRefs: true,
        includesTrackedChanges: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags unaddressed comments and separates semantic tone findings', () => {
    const res = evaluateReviewReply(
      {
        totalReviewComments: 8,
        addressedCommentCount: 6,
        hasRevisionLocationRefs: false,
        includesTrackedChanges: true,
      },
      {
        now: new Date('2026-12-19T00:00:00Z'),
        semanticFindings: [
          {
            ruleId: 'SEM-TONE',
            title: '回复措辞礼貌性提示',
            severity: 'info',
            message: '第3条回复措辞略显强硬，建议采用客观学术表达。',
          },
        ],
      }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.source === 'deterministic_rule' && f.ruleId === 'RRC-001')).toBe(true);
    expect(res.findings.some((f) => f.source === 'semantic_llm' && f.ruleId === 'SEM-TONE')).toBe(true);
  });

  it('flags stale low-volatility rules beyond 365 days', () => {
    const warnings = checkRuleFreshness(REVIEW_REPLY_RULES, new Date('2028-01-10T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('365');
  });
});
