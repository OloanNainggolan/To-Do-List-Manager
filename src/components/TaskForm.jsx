import { useState } from 'react';
import './TaskForm.css';

function TaskForm({ onAddTask }) {
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (text && date && category && priority) {
      onAddTask({
        text,
        date,
        time: time || '23:59',
        category,
        priority
      });
      
      // Reset form
      setText('');
      setDate('');
      setTime('');
      setCategory('');
      setPriority('');
    }
  };

  // Set minimum date ke hari ini
  const today = new Date().toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="todo-form">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a new task..."
        required
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="category-select"
        required
      >
        <option value="" disabled>Category</option>
        <option value="work">💼 Work</option>
        <option value="personal">👤 Personal</option>
        <option value="shopping">🛒 Shopping</option>
        <option value="health">💪 Health</option>
        <option value="other">📌 Other</option>
      </select>
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="priority-select"
        required
      >
        <option value="" disabled>Priority</option>
        <option value="high">🔴 High</option>
        <option value="medium">🟡 Medium</option>
        <option value="low">🟢 Low</option>
      </select>
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        min={today}
        required
      />
      <input
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        placeholder="Deadline Time"
      />
      <button type="submit" className="add-btn">
        <i className="fas fa-plus"></i>
      </button>
    </form>
  );
}

export default TaskForm;
