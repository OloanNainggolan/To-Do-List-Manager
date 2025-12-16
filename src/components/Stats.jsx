import './Stats.css';

function Stats({ tasks }) {
  const total = tasks.length;
  const pending = tasks.filter(t => t.status === 'Pending').length;
  const completed = tasks.filter(t => t.status === 'Completed').length;
  const overdue = tasks.filter(t => {
    const now = new Date();
    const due = new Date(t.date + 'T' + (t.time || '23:59:59'));
    return due < now && t.status === 'Pending';
  }).length;

  return (
    <div className="stats-container">
      <div className="stat-card">
        <i className="fas fa-list"></i>
        <div className="stat-info">
          <span className="stat-number">{total}</span>
          <span className="stat-label">Total</span>
        </div>
      </div>
      <div className="stat-card">
        <i className="fas fa-clock"></i>
        <div className="stat-info">
          <span className="stat-number">{pending}</span>
          <span className="stat-label">Pending</span>
        </div>
      </div>
      <div className="stat-card">
        <i className="fas fa-check-circle"></i>
        <div className="stat-info">
          <span className="stat-number">{completed}</span>
          <span className="stat-label">Completed</span>
        </div>
      </div>
      <div className="stat-card">
        <i className="fas fa-exclamation-triangle"></i>
        <div className="stat-info">
          <span className="stat-number">{overdue}</span>
          <span className="stat-label">Overdue</span>
        </div>
      </div>
    </div>
  );
}

export default Stats;
