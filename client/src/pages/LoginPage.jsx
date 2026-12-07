import { useRef, useState } from 'react';
import { GraduationCap, Search, ShieldCheck, FileDown, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ResearchReplay from '../components/ResearchReplay';

const HIGHLIGHTS = [
  {
    icon: Search,
    title: '点开每条结论核对原文页码',
    desc: '联合检索 arXiv / OpenAlex 与上传的 PDF，正文每个 [E01] 引文都能跳回对应物理页与原句摘录。',
  },
  {
    icon: ShieldCheck,
    title: '逐条提示哪些结论需要复核',
    desc: '核验元数据与实验适用场景。例如曾识别出用 Kubernetes 文档问答实验去支撑 6G 运维结论的跨场景误引，并给出保守改写建议。',
  },
  {
    icon: FileDown,
    title: '从阅读直接走到复现、写作与组会',
    desc: '抽取数据集、基线与指标原句，证据带来源进入草稿并做投稿自查，支持国标引文、Word/LaTeX 与六页组会 PPTX 导出。',
  },
];

export default function LoginPage() {
  const { login, register, site: access } = useAuth();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef(null);
  const usernameInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(username.trim(), password);
      } else {
        await register(username.trim(), password, inviteCode);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setError('');
  };

  const focusLoginForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => usernameInputRef.current?.focus(), 250);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:items-center">
        {/* Top on mobile / Left on desktop: Product Identity + Zero-Login Entry */}
        <section className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">研途 ResearchPilot 2.0</h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  比较几篇论文，点开每条结论核对原文
                </p>
              </div>
            </div>

            <ResearchReplay
              variant="hero"
              returnLabel="返回首页"
              extraAction={
                <button
                  type="button"
                  onClick={focusLoginForm}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-800 hover:bg-slate-200 transition-colors lg:hidden"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  登录工作台
                </button>
              }
            />

            <p className="text-xs text-slate-500">
              示例报告与拒答案例均为本地真实归档，免注册、不消耗模型额度，点击即可体验原文页码核对。
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-slate-900">核对原文与科研整理</h2>
            <div className="space-y-2.5">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                    <Icon className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>{title}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Below hero on mobile / Right on desktop: Login / Register Form */}
        <div ref={formRef} className="lg:col-span-5 w-full max-w-md mx-auto">
          <div className="card">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">登录工作台</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                上传 PDF、调研历史、写作草稿按账号隔离保存
              </p>
            </div>

            <div className="flex mb-5 border-b border-gray-200">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 pb-2 text-sm font-medium border-b-2 -mb-px ${
                  mode === 'login'
                    ? 'border-primary-600 text-primary-700'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                登录
              </button>
              {access?.registrationOpen && (
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`flex-1 pb-2 text-sm font-medium border-b-2 -mb-px ${
                    mode === 'register'
                      ? 'border-primary-600 text-primary-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  注册
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">账号</label>
                <input
                  ref={usernameInputRef}
                  className="input-field"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="2-32 位字母、数字、下划线或中文"
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                <input
                  className="input-field"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 6 位"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
              </div>

              {mode === 'register' && access?.inviteRequired && (
                <label className="block text-sm font-medium text-gray-700">
                  体验邀请码
                  <input
                    className="input-field mt-1"
                    type="password"
                    value={inviteCode}
                    onChange={e => setInviteCode(e.target.value)}
                    autoComplete="off"
                    required
                    maxLength={256}
                  />
                </label>
              )}

              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? '请稍候…' : mode === 'login' ? '登录' : '注册并登录'}
              </button>
            </form>

            {mode === 'register' && (
              <p className="text-xs text-gray-400 mt-4">
                {access?.publicDemo ? '示例报告免登录，运行新任务需要体验账号。' : '可在系统设置中配置个人模型。'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
