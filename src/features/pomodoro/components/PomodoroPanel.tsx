import { useState } from 'react';
import { Settings, RotateCcw, Play, Pause, X } from 'lucide-react';
import { useTimer } from '../hooks/useTimer';
import type { SessionRecord } from '../../../shared/types';

interface PomodoroPanelProps {
  history: SessionRecord[];
  onSaveSession: (record: SessionRecord) => void;
}

export function PomodoroPanel({ history, onSaveSession }: PomodoroPanelProps) {
  const {
    mode, timeRemaining, isRunning, sessionCount, settings, progress,
    formatTime, start, pause, reset, switchMode, toggleSettings,
  } = useTimer(history, onSaveSession);

  const [showSettings, setShowSettings] = useState(false);

  const todayFocusMinutes = history
    .filter(r => r.type === 'focus' && r.date === new Date().toISOString().slice(0, 10))
    .reduce((sum, r) => sum + r.durationMinutes, 0);

  const totalSessions = history.filter(r => r.type === 'focus').length;

  const circumference = 2 * Math.PI * 120;
  const offset = circumference * (1 - progress);

  const recentSessions = history.filter(r => r.type === 'focus').slice(-20);

  return (
    <div className="panel">
      {/* Mode Tabs */}
      <div className="mode-tabs">
        <button
          className={`mode-tab ${mode === 'focus' ? 'active' : ''}`}
          onClick={() => switchMode('focus')}
        >
          🍅 专注
        </button>
        <button
          className={`mode-tab ${mode === 'shortBreak' ? 'active' : ''}`}
          onClick={() => switchMode('shortBreak')}
        >
          ☕ 小憩
        </button>
        <button
          className={`mode-tab ${mode === 'longBreak' ? 'active' : ''}`}
          onClick={() => switchMode('longBreak')}
        >
          🌿 长休
        </button>
      </div>

      {/* Timer Display */}
      <div className="timer-section card" style={{ position: 'relative' }}>
        <button
          className="btn btn-ghost btn-icon settings-toggle"
          onClick={() => setShowSettings(true)}
          title="设置"
        >
          <Settings size={18} />
        </button>

        <div className="timer-mode-label" style={{ textAlign: 'center' }}>
          <span className={mode === 'focus' ? 'focus' : mode === 'longBreak' ? '' : ''}
            style={{
              color: mode === 'focus' ? 'var(--accent-focus)' :
                     mode === 'longBreak' ? 'var(--accent-warm)' : 'var(--text-muted)'
            }}
          >
            {mode === 'focus' ? '· 专注时间 ·' :
             mode === 'longBreak' ? '· 长休时间 ·' : '· 小憩时间 ·'}
          </span>
        </div>

        <div className="progress-ring" style={{ textAlign: 'center', padding: '8px 0' }}>
          <svg width="280" height="280" viewBox="0 0 280 280">
            <circle
              className="bg"
              cx="140" cy="140" r="120"
              fill="none"
              strokeWidth="4"
            />
            <circle
              className={`progress ${mode === 'focus' ? 'focus' : 'break'}`}
              cx="140" cy="140" r="120"
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}>
            <div className="timer-display">{formatTime(timeRemaining)}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="timer-controls">
          {!isRunning ? (
            <button className="btn btn-primary" onClick={start}>
              <Play size={16} /> 开始
            </button>
          ) : (
            <button className="btn" onClick={pause}>
              <Pause size={16} /> 暂停
            </button>
          )}
          <button className="btn btn-ghost" onClick={reset}>
            <RotateCcw size={16} /> 重置
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="card">
        <div className="panel-title">今日统计</div>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">{Math.floor(todayFocusMinutes / 60)}h{todayFocusMinutes % 60}m</div>
            <div className="stat-label">专注时长</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{sessionCount}</div>
            <div className="stat-label">本日番茄</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{totalSessions}</div>
            <div className="stat-label">累计番茄</div>
          </div>
        </div>

        {/* Session History */}
        {recentSessions.length > 0 && (
          <>
            <hr className="section-divider" />
            <div className="panel-title" style={{ marginTop: 8 }}>近期记录</div>
            <div className="session-history">
              {recentSessions.slice(0, 15).map((s, i) => (
                <div key={i} className={`session-dot focus`} title={`${s.durationMinutes}min`} />
              ))}
              {recentSessions.length > 15 && (
                <div className="session-dot overflow">+{recentSessions.length - 15}</div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="settings-panel">
          <div className="settings-panel-header">
            <h2>⏱ 番茄钟设置</h2>
            <button className="btn btn-ghost btn-icon" onClick={() => setShowSettings(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="settings-panel-body">
            <div className="setting-row">
              <span className="setting-label">专注时长</span>
              <div className="setting-control">
                <input
                  type="number"
                  min={1} max={120}
                  value={settings.focusMinutes}
                  onChange={e => toggleSettings({ focusMinutes: Math.max(1, parseInt(e.target.value) || 25) })}
                />
                <span className="badge">分钟</span>
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-label">小憩时长</span>
              <div className="setting-control">
                <input
                  type="number"
                  min={1} max={30}
                  value={settings.shortBreakMinutes}
                  onChange={e => toggleSettings({ shortBreakMinutes: Math.max(1, parseInt(e.target.value) || 5) })}
                />
                <span className="badge">分钟</span>
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-label">长休时长</span>
              <div className="setting-control">
                <input
                  type="number"
                  min={1} max={60}
                  value={settings.longBreakMinutes}
                  onChange={e => toggleSettings({ longBreakMinutes: Math.max(1, parseInt(e.target.value) || 15) })}
                />
                <span className="badge">分钟</span>
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-label">长休间隔（番茄数）</span>
              <div className="setting-control">
                <input
                  type="number"
                  min={1} max={10}
                  value={settings.longBreakInterval}
                  onChange={e => toggleSettings({ longBreakInterval: Math.max(1, parseInt(e.target.value) || 4) })}
                />
                <span className="badge">个</span>
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-label">自动开始休息</span>
              <div className="setting-control">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.autoStartBreaks}
                    onChange={e => toggleSettings({ autoStartBreaks: e.target.checked })}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>
            <div className="setting-row">
              <span className="setting-label">自动开始专注</span>
              <div className="setting-control">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.autoStartFocus}
                    onChange={e => toggleSettings({ autoStartFocus: e.target.checked })}
                  />
                  <span className="slider" />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
