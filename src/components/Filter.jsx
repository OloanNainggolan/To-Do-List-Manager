import './Filter.css';

function Filter({ 
  searchFilter, 
  setSearchFilter, 
  statusFilter, 
  setStatusFilter, 
  priorityFilter, 
  setPriorityFilter, 
  onDeleteAll 
}) {
  return (
    <div className="filter">
      <input
        type="text"
        value={searchFilter}
        onChange={(e) => setSearchFilter(e.target.value)}
        placeholder="🔍 Search tasks..."
      />
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="filter-select"
      >
        <option value="all">All Status</option>
        <option value="Pending">Pending</option>
        <option value="Completed">Completed</option>
        <option value="Overdue">Overdue</option>
      </select>
      <select
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
        className="filter-select"
      >
        <option value="all">All Priority</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <button onClick={onDeleteAll} className="delete-all">
        <i className="fas fa-trash"></i> Delete All
      </button>
    </div>
  );
}

export default Filter;
