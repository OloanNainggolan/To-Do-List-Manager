import { useState, useEffect } from 'react';
import './TaskList.css';

function TaskList({ tasks, onComplete, onDelete }) {
  const [, forceUpdate] = useState();

  // Force update setiap detik untuk countdown
  useEffect(() => {
    const interval = setInterval(() => {
      forceUpdate({});
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getCategoryEmoji = (category) => {
    const emojis = {
      work: '💼',
      personal: '👤',
      shopping: '🛒',
      health: '💪',
      other: '📌'
    };
    return emojis[category] || '📌';
  };

  const getPriorityEmoji = (priority) => {
    const emojis = {
      high: '🔴',
      medium: '🟡',
      low: '🟢'
    };
    return emojis[priority] || '⚪';
  };

  const getCountdown = (dueDate, dueTime, status) => {
    if (status === 'Completed') {
      return { text: '✅ Done', class: 'normal' };
    }

    const now = new Date();
    const due = new Date(dueDate + 'T' + (dueTime || '23:59:59'));
    const diff = due - now;

    if (diff < 0) {
      return { text: '⚠️ OVERDUE!', class: 'overdue' };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    let countdownText = '';
    let countdownClass = 'normal';

    if (days > 0) {
      countdownText = `⏰ ${days}d ${hours}h`;
      countdownClass = days <= 1 ? 'warning' : 'normal';
    } else if (hours > 0) {
      countdownText = `⏱️ ${hours}h ${minutes}m`;
      countdownClass = hours <= 3 ? 'urgent' : 'warning';
    } else {
      countdownText = `⚡ ${minutes}m ${seconds}s`;
      countdownClass = 'urgent';
    }

    return { text: countdownText, class: countdownClass };
  };

  if (tasks.length === 0) {
    return (
      <div className="table-wrapper">
        <table className="todo-table">
          <thead>
            <tr>
              <th><i className="fas fa-star"></i> Priority</th>
              <th><i className="fas fa-tag"></i> Category</th>
              <th><i className="fas fa-clipboard-list"></i> Task</th>
              <th><i className="far fa-calendar"></i> Due Date</th>
              <th><i className="fas fa-clock"></i> Deadline Time</th>
              <th><i className="fas fa-hourglass-half"></i> Countdown</th>
              <th><i className="fas fa-info-circle"></i> Status</th>
              <th><i className="fas fa-cog"></i> Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="8" style={{ textAlign: 'center', padding: '30px' }}>
                No tasks found
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="todo-table">
        <thead>
          <tr>
            <th><i className="fas fa-star"></i> Priority</th>
            <th><i className="fas fa-tag"></i> Category</th>
            <th><i className="fas fa-clipboard-list"></i> Task</th>
            <th><i className="far fa-calendar"></i> Due Date</th>
            <th><i className="fas fa-clock"></i> Deadline Time</th>
            <th><i className="fas fa-hourglass-half"></i> Countdown</th>
            <th><i className="fas fa-info-circle"></i> Status</th>
            <th><i className="fas fa-cog"></i> Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => {
            const countdown = getCountdown(task.date, task.time, task.status);
            return (
              <tr 
                key={task.id} 
                className={task.status === 'Completed' ? 'completed' : ''}
              >
                <td>
                  <span className={`priority-badge priority-${task.priority}`}>
                    {getPriorityEmoji(task.priority)} {task.priority}
                  </span>
                </td>
                <td>
                  <span className="category-badge">
                    {getCategoryEmoji(task.category)} {task.category}
                  </span>
                </td>
                <td style={{ textAlign: 'left' }}>{task.text}</td>
                <td>{new Date(task.date).toLocaleDateString('id-ID')}</td>
                <td>
                  <span className="time-badge">
                    🕒 {task.time || '23:59'}
                  </span>
                </td>
                <td>
                  <span className={`countdown ${countdown.class}`}>
                    {countdown.text}
                  </span>
                </td>
                <td>
                  <span className={`status-badge status-${task.status.toLowerCase()}`}>
                    {task.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    {task.status !== 'Completed' && (
                      <button 
                        className="complete-btn" 
                        onClick={() => onComplete(task.id)}
                      >
                        <i className="fas fa-check"></i> Complete
                      </button>
                    )}
                    <button 
                      className="delete-btn" 
                      onClick={() => onDelete(task.id)}
                    >
                      <i className="fas fa-trash"></i> Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TaskList;
