import React, { useState, useEffect } from 'react';
import { LevelSave, Level } from '../types/game';
import { loadLevelSaves, deleteLevelVersion, deleteLevelSave } from '../utils/storage';

interface LoadModalProps {
  onLoad: (level: Level) => void;
  onClose: () => void;
  onSavesChanged: (saves: LevelSave[]) => void;
}

const DIFFICULTY_LABELS = ['', '简单', '普通', '困难', '地狱', '噩梦'];

export const LoadModal: React.FC<LoadModalProps> = ({ onLoad, onClose, onSavesChanged }) => {
  const [saves, setSaves] = useState<LevelSave[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setSaves(loadLevelSaves());
  }, []);

  const refresh = (updated: LevelSave[]) => {
    setSaves(updated);
    onSavesChanged(updated);
  };

  const handleLoadLatest = (save: LevelSave) => {
    const latest = save.versions[save.versions.length - 1];
    onLoad(latest.level);
    onClose();
  };

  const handleRestoreVersion = (save: LevelSave, version: number) => {
    const v = save.versions.find(v => v.version === version);
    if (v) {
      onLoad(v.level);
      onClose();
    }
  };

  const handleDeleteVersion = (saveId: string, version: number) => {
    const updated = deleteLevelVersion(saveId, version);
    refresh(updated);
  };

  const handleDeleteSave = (saveId: string) => {
    const updated = deleteLevelSave(saveId);
    refresh(updated);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  };

  if (saves.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-gray-800 rounded-xl p-6 max-w-lg w-full mx-4 shadow-2xl border border-gray-700">
          <h3 className="text-xl font-bold mb-4">📂 加载存档</h3>
          <p className="text-gray-400 text-center py-8">暂无存档</p>
          <button
            onClick={onClose}
            className="w-full py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-700">
        <h3 className="text-xl font-bold mb-4">📂 加载存档</h3>

        <div className="space-y-3">
          {saves.map((save) => {
            const latest = save.versions[save.versions.length - 1];
            const isExpanded = expandedId === save.id;

            return (
              <div key={save.id} className="bg-gray-700/60 rounded-lg border border-gray-600 overflow-hidden">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-white font-bold text-lg">{save.name}</span>
                      <span className="text-xs text-gray-400 bg-gray-600 px-2 py-0.5 rounded">
                        {save.versions.length} 个版本
                      </span>
                    </div>
                    <button
                      onClick={() => handleLoadLatest(save)}
                      className="px-3 py-1 bg-green-600 hover:bg-green-500 rounded text-sm font-bold transition-colors"
                    >
                      加载最新版
                    </button>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-400 mb-2">
                    <span>最新: v{latest.version}</span>
                    <span>尺寸: {latest.width}×{latest.height}</span>
                    <span className="text-yellow-400">
                      {'★'.repeat(latest.difficulty)}{'☆'.repeat(5 - latest.difficulty)}
                      <span className="text-gray-500 ml-1">{DIFFICULTY_LABELS[latest.difficulty]}</span>
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">
                    保存时间: {formatTime(latest.savedAt)}
                    {latest.note && <span className="ml-3 text-gray-400">备注: {latest.note}</span>}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : save.id)}
                      className="text-blue-400 hover:text-blue-300 text-sm flex items-center gap-1"
                    >
                      {isExpanded ? '▲ 收起版本历史' : '▼ 展开版本历史'}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`确定删除存档「${save.name}」的所有版本？`)) {
                          handleDeleteSave(save.id);
                        }
                      }}
                      className="text-red-400 hover:text-red-300 text-sm"
                    >
                      🗑️ 删除存档
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-600 p-3 space-y-2 bg-gray-800/50">
                    {[...save.versions].reverse().map((v) => (
                      <div
                        key={v.version}
                        className={`p-3 rounded-lg border ${
                          v.version === latest.version
                            ? 'bg-green-900/20 border-green-700/50'
                            : 'bg-gray-700/40 border-gray-600/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-blue-300">v{v.version}</span>
                            {v.version === latest.version && (
                              <span className="text-xs bg-green-600/30 text-green-400 px-1.5 py-0.5 rounded">
                                最新
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-gray-400">{formatTime(v.savedAt)}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400 mb-2">
                          <span>尺寸: {v.width}×{v.height}</span>
                          <span className="text-yellow-400">
                            {'★'.repeat(v.difficulty)}{'☆'.repeat(5 - v.difficulty)}
                            <span className="text-gray-500 ml-1">{DIFFICULTY_LABELS[v.difficulty]}</span>
                          </span>
                        </div>
                        {v.note && (
                          <div className="text-xs text-gray-400 mb-2 italic">"{v.note}"</div>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRestoreVersion(save, v.version)}
                            className="px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded text-xs transition-colors"
                          >
                            🔄 恢复此版本
                          </button>
                          {save.versions.length > 1 && (
                            <button
                              onClick={() => handleDeleteVersion(save.id, v.version)}
                              className="px-2 py-1 bg-red-700 hover:bg-red-600 rounded text-xs transition-colors"
                            >
                              🗑️ 删除
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <button
            onClick={onClose}
            className="w-full py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};
