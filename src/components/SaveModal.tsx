import React, { useState, useEffect } from 'react';
import { Level, LevelSave } from '../types/game';
import { addLevelVersion, loadLevelSaves } from '../utils/storage';

interface SaveModalProps {
  level: Level;
  onClose: () => void;
  onSaved: (saves: LevelSave[]) => void;
}

const DIFFICULTY_LABELS = ['', '简单', '普通', '困难', '地狱', '噩梦'];

export const SaveModal: React.FC<SaveModalProps> = ({ level, onClose, onSaved }) => {
  const [name, setName] = useState(level.name);
  const [difficulty, setDifficulty] = useState(1);
  const [note, setNote] = useState('');
  const [existingSaves, setExistingSaves] = useState<LevelSave[]>([]);
  const [expandedSave, setExpandedSave] = useState<string | null>(null);

  useEffect(() => {
    setExistingSaves(loadLevelSaves());
  }, []);

  const handleSave = () => {
    const saves = addLevelVersion(level.id, name, level, difficulty, note);
    onSaved(saves);
    onClose();
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
  };

  const currentSave = existingSaves.find(s => s.id === level.id);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl p-6 max-w-lg w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-700">
        <h3 className="text-xl font-bold mb-4">💾 保存关卡</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 mb-2">关卡名称</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-6">
            <div className="flex-1">
              <label className="block text-gray-400 mb-2">尺寸</label>
              <div className="px-3 py-2 bg-gray-700 rounded border border-gray-600 text-gray-300">
                {level.width} × {level.height}
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-gray-400 mb-2">难度评分</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setDifficulty(star)}
                    className={`text-2xl transition-transform hover:scale-110 ${
                      star <= difficulty ? 'text-yellow-400' : 'text-gray-600'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <span className="text-xs text-gray-500 mt-1">
                {DIFFICULTY_LABELS[difficulty] || ''}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-gray-400 mb-2">备注</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="为本次保存添加备注..."
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
            />
          </div>
        </div>

        {currentSave && currentSave.versions.length > 0 && (
          <div className="mt-6">
            <h4 className="text-white font-bold mb-3">📋 版本历史（已有 {currentSave.versions.length} 个版本）</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {[...currentSave.versions].reverse().map((v) => (
                <div
                  key={v.version}
                  className="p-3 bg-gray-700/60 rounded-lg border border-gray-600"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-blue-300">
                      v{v.version}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatTime(v.savedAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span>尺寸: {v.width}×{v.height}</span>
                    <span className="text-yellow-400">
                      {'★'.repeat(v.difficulty)}{'☆'.repeat(5 - v.difficulty)}
                    </span>
                    {v.note && (
                      <span className="truncate max-w-[120px]" title={v.note}>
                        {v.note}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {existingSaves.filter(s => s.id !== level.id).length > 0 && (
          <div className="mt-6">
            <h4 className="text-white font-bold mb-3">📁 其他存档</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {existingSaves.filter(s => s.id !== level.id).map((save) => (
                <div key={save.id}>
                  <button
                    onClick={() => setExpandedSave(expandedSave === save.id ? null : save.id)}
                    className="w-full flex items-center justify-between p-3 bg-gray-700/60 rounded-lg border border-gray-600 hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-white font-medium">{save.name}</span>
                      <span className="text-xs text-gray-400">{save.versions.length} 个版本</span>
                    </div>
                    <span className="text-gray-400 text-sm">
                      {expandedSave === save.id ? '▲' : '▼'}
                    </span>
                  </button>
                  {expandedSave === save.id && (
                    <div className="mt-1 space-y-1 pl-2">
                      {[...save.versions].reverse().map((v) => (
                        <div
                          key={v.version}
                          className="p-2 bg-gray-700/40 rounded text-xs text-gray-400"
                        >
                          <div className="flex justify-between">
                            <span className="text-blue-300">v{v.version}</span>
                            <span>{formatTime(v.savedAt)}</span>
                          </div>
                          <div className="flex gap-3 mt-1">
                            <span>{v.width}×{v.height}</span>
                            <span className="text-yellow-400">
                              {'★'.repeat(v.difficulty)}{'☆'.repeat(5 - v.difficulty)}
                            </span>
                            {v.note && <span className="truncate max-w-[100px]">{v.note}</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
};
