import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  clearActionLogs,
  getActionLogs,
  subscribeActionLogs,
} from '../store/middleware/analyticsMiddleware';

export default function MiddlewareInspector({ isOpen, onClose }) {
  const [logs, setLogs] = useState(() => getActionLogs());

  useEffect(() => {
    setLogs(getActionLogs());
    return subscribeActionLogs((nextLogs) => setLogs([...nextLogs]));
  }, []);

  if (!isOpen) return null;

  return (
    <aside className="inspector-drawer" aria-label="Redux Action Analytics Inspector">
      <div className="inspector-header">
        <div>
          <h3>Redux Action Analytics</h3>
          <p>Captured via custom middleware ({logs.length} recent)</p>
        </div>
        <div className="inspector-btns">
          <button
            type="button"
            className="btn btn-sm btn-secondary"
            onClick={clearActionLogs}
            title="Clear logs"
          >
            <Trash2 size={14} />
          </button>
          <button type="button" className="btn btn-sm btn-secondary" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="inspector-list">
        {logs.length === 0 ? (
          <p className="muted-text">Dispatch actions (filter, add to cart, login) to inspect them.</p>
        ) : (
          logs.map((entry) => (
            <div key={entry.id} className="inspector-row">
              <div className="inspector-top">
                <code className={entry.isAsync ? 'async-action' : ''}>{entry.type}</code>
                <span>{entry.durationMs}ms</span>
              </div>
              <span className="inspector-time">{entry.timestamp}</span>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
