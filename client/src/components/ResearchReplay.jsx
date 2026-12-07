import { useEffect, useRef, useState } from 'react';
import { BookOpen, ShieldAlert, ArrowRight } from 'lucide-react';
import reports from './replays.json';
import MarkdownRenderer from './MarkdownRenderer';

const GUIDED_DEMO = {
  label: 'E02',
  conclusion: 'Self-RAG 通过反思令牌（reflection tokens）按需决定是否检索，并自评生成质量。',
  highlight: 'while SELF-RAG uses reflection tokens to decide the need for retrieval and to self-evaluate generation quality.',
};

function renderHighlightedExcerpt(excerpt, highlight) {
  if (!highlight) return <>{excerpt}…</>;
  const idx = excerpt.indexOf(highlight);
  if (idx < 0) return <>{excerpt}…</>;
  return (
    <>
      {excerpt.slice(0, idx)}
      <mark className="bg-amber-200/80 text-slate-900 px-1 rounded font-medium">{highlight}</mark>
      {excerpt.slice(idx + highlight.length)}…
    </>
  );
}

export default function ResearchReplay({ returnLabel = '返回工作台', variant = 'compact', extraAction = null }) {
  const [report, setReport] = useState(null);
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const evidenceDialog = useRef(null);
  useEffect(() => { if (report) dialog.current.showModal(); }, [report]);
  useEffect(() => { if (selected) evidenceDialog.current.showModal(); }, [selected]);
  const inspect = id => setSelected(report.evidences.find(e => e.label === id));

  const positive = reports[0];
  const abstention = reports[1];
  const isPositive = report?.reason === 'sufficient_evidence';
  const guidedEvidence = isPositive ? report.evidences.find(e => e.label === GUIDED_DEMO.label) : null;

  return (
    <section aria-label="示例报告回放" className={variant === 'hero' ? 'flex flex-wrap items-center gap-2.5' : 'flex flex-wrap items-center gap-2 text-sm'}>
      {variant === 'hero' ? (
        <>
          {positive && (
            <button
              type="button"
              onClick={() => setReport(positive)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-colors"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              免登录看示例报告
            </button>
          )}
          {abstention && (
            <button
              type="button"
              onClick={() => setReport(abstention)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
              看系统何时拒答
            </button>
          )}
          {extraAction}
        </>
      ) : (
        <>
          {positive && (
            <button type="button" className="action border" onClick={() => setReport(positive)}>
              看示例报告
            </button>
          )}
          {abstention && (
            <button type="button" className="action border" onClick={() => setReport(abstention)}>
              看拒答案例
            </button>
          )}
        </>
      )}

      <dialog className="tutorial w-full" ref={dialog} onClose={() => setReport(null)} aria-label="示例报告回放">
        {report && (
          <>
            <header className="flex justify-between gap-2 sticky top-0 bg-white py-2 border-b border-slate-100">
              <strong>{report.title}</strong>
              <button type="button" className="action" onClick={() => dialog.current.close()}>{returnLabel}</button>
            </header>

            <p className="text-sm my-2 text-slate-700">
              {isPositive
                ? '历史核验结果：' + report.supported + '/' + report.total + ' 条论断获支持，引文元数据有效率 ' + Math.round(report.validity * 100) + '%（静态历史回放，不消耗模型额度）。'
                : '证据相关性不足：以下论文仅词面命中了检索词，无法证明题目中的协议或吞吐量，系统按门限拒绝编造数字。'}
            </p>

            {guidedEvidence && (
              <div className="my-3 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 space-y-2">
                <div className="text-xs font-semibold text-blue-900">快速体验：一步核对结论与原文页码</div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  “{GUIDED_DEMO.conclusion}” <span className="font-mono text-xs text-blue-700">[{GUIDED_DEMO.label}]</span>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => inspect(GUIDED_DEMO.label)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  >
                    查看这句话的依据
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs text-slate-500">下方完整报告与其余引文均可自由点击核查</span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1 my-2">
              {report.evidences.map(e => (
                <button type="button" key={e.label} className="citation" onClick={() => inspect(e.label)}>
                  [{e.label}]
                </button>
              ))}
            </div>
            <MarkdownRenderer content={report.report} evidences={report.evidences} onCitation={inspect} />
            <small className="text-slate-400">历史任务 {report.id}</small>
          </>
        )}
      </dialog>

      <dialog className="tutorial space-y-3" ref={evidenceDialog} onClose={() => setSelected(null)} aria-label="历史引文依据">
        {selected && (
          <>
            <div className="space-y-1">
              <strong className="block text-base text-slate-900">[{selected.label}] {selected.title}</strong>
              <p className="text-xs font-medium text-blue-700">
                {selected.kind === 'full_text' ? '全文定位 · 第 ' + selected.page + ' 页' : '摘要级证据'}
              </p>
            </div>
            {selected.label === GUIDED_DEMO.label && (
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                对应结论：{GUIDED_DEMO.conclusion}
              </p>
            )}
            <blockquote className="text-sm text-slate-800 leading-relaxed border-l-2 border-blue-500 pl-3 py-1 bg-slate-50 rounded-r">
              {renderHighlightedExcerpt(
                selected.excerpt,
                selected.label === GUIDED_DEMO.label ? GUIDED_DEMO.highlight : null
              )}
            </blockquote>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {selected.url && (
                <a href={selected.url} className="action" target="_blank" rel="noreferrer">
                  公开文献来源
                </a>
              )}
              <button type="button" className="action" onClick={() => evidenceDialog.current.close()}>
                返回引文
              </button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
