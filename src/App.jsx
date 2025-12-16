import { useState, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import Header from './components/Header';
import Stats from './components/Stats';
import TaskForm from './components/TaskForm';
import Filter from './components/Filter';
import TaskList from './components/TaskList';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  // Real-time listener untuk tasks dari Firestore
  useEffect(() => {
    console.log('🔄 Connecting to Firestore...');
    const unsubscribe = onSnapshot(
      collection(db, 'tasks'),
      (snapshot) => {
        console.log('✅ Connected to Firestore! Tasks:', snapshot.size);
        const tasksData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTasks(tasksData);
        setLoading(false);
        setConnected(true);
      },
      (error) => {
        console.error('❌ Error connecting to Firestore:', error);
        console.error('Error details:', error.message);
        alert('Failed to connect to database. Check console for details.');
        setLoading(false);
        setConnected(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Update status overdue secara periodik dan sync ke Firestore
  useEffect(() => {
    const interval = setInterval(async () => {
      const now = new Date();
      
      for (const task of tasks) {
        if (task.status === 'Pending') {
          const due = new Date(task.date + 'T' + (task.time || '23:59:59'));
          if (due < now) {
            try {
              const taskRef = doc(db, 'tasks', task.id);
              await updateDoc(taskRef, { status: 'Overdue' });
            } catch (error) {
              console.error('Error updating task status:', error);
            }
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [tasks]);

  // Fungsi tambah task ke Firestore
  const addTask = async (taskData) => {
    try {
      console.log('➕ Adding task to Firestore:', taskData);
      
      await addDoc(collection(db, 'tasks'), {
        ...taskData,
        status: 'Pending',
        createdAt: serverTimestamp()
      });
      
      console.log('✅ Task added successfully!');
    } catch (error) {
      console.error('❌ Error adding task:', error);
      alert('Failed to add task: ' + error.message);
    }
  };


  // Fungsi complete task di Firestore
  const completeTask = async (id) => {
    try {
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, { status: 'Completed' });
    } catch (error) {
      console.error('Error completing task:', error);
      alert('Failed to complete task. Please try again.');
    }
  };

  // Fungsi delete task dari Firestore
  const deleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteDoc(doc(db, 'tasks', id));
      } catch (error) {
        console.error('Error deleting task:', error);
        alert('Failed to delete task. Please try again.');
      }
    }
  };

  // Fungsi delete all dari Firestore
  const deleteAllTasks = async () => {
    if (window.confirm('Are you sure you want to delete all tasks?')) {
      try {
        const deletePromises = tasks.map(task => 
          deleteDoc(doc(db, 'tasks', task.id))
        );
        await Promise.all(deletePromises);
      } catch (error) {
        console.error('Error deleting all tasks:', error);
        alert('Failed to delete all tasks. Please try again.');
      }
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    
    const dateA = new Date(a.date + 'T' + (a.time || '23:59:59'));
    const dateB = new Date(b.date + 'T' + (b.time || '23:59:59'));
    return dateA - dateB;
  });

  if (loading) {
    return (
      <div className="app-wrapper">
        <div className="container">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <h2>🔄 Connecting to database...</h2>
            <p style={{ color: '#666' }}>Please wait</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      <div className="container">
        {/* Connection Status Indicator */}
        <div style={{
          position: 'fixed',
          top: '10px',
          right: '10px',
          padding: '8px 15px',
          borderRadius: '20px',
          background: connected ? '#4CAF50' : '#f44336',
          color: 'white',
          fontSize: '12px',
          fontWeight: 'bold',
          zIndex: 1000,
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
        }}>
          {connected ? '🟢 Connected to Firebase' : '🔴 Disconnected'}
        </div>
        
        <Header />
        <Stats tasks={tasks} />
        <TaskForm onAddTask={addTask} />
        <Filter 
          searchFilter={searchFilter}
          setSearchFilter={setSearchFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          onDeleteAll={deleteAllTasks}
        />
        <TaskList 
          tasks={sortedTasks}
          onComplete={completeTask}
          onDelete={deleteTask}
        />
      </div>
    </div>
  );
}

export default App;
