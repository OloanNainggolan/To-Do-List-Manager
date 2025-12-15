document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const taskInput = document.getElementById('task-input');
    const dateInput = document.getElementById('date-input');
    const categoryInput = document.getElementById('category-input');
    const priorityInput = document.getElementById('priority-input');
    const filterInput = document.getElementById('filter-input');
    const filterStatus = document.getElementById('filter-status');
    const filterPriority = document.getElementById('filter-priority');
    const todoList = document.querySelector('#todo-list tbody');
    const deleteAll = document.getElementById('delete-all');
    
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let countdownInterval;

    // Update waktu dan tanggal real-time
    function updateDateTime() {
        const now = new Date();
        
        // Format waktu
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        document.getElementById('current-time').textContent = `${hours}:${minutes}:${seconds}`;
        
        // Format tanggal
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        const dateString = now.toLocaleDateString('id-ID', options);
        document.getElementById('current-date').textContent = dateString;
    }
    
    // Update setiap detik
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Update statistik
    function updateStats() {
        const total = tasks.length;
        const pending = tasks.filter(t => t.status === 'Pending').length;
        const completed = tasks.filter(t => t.status === 'Completed').length;
        const overdue = tasks.filter(t => {
            const now = new Date();
            const due = new Date(t.date);
            return due < now && t.status === 'Pending';
        }).length;
        
        document.getElementById('total-tasks').textContent = total;
        document.getElementById('pending-tasks').textContent = pending;
        document.getElementById('completed-tasks').textContent = completed;
        document.getElementById('overdue-tasks').textContent = overdue;
    }

    // Tambah task
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const taskText = taskInput.value.trim();
        const taskDate = dateInput.value;
        const category = categoryInput.value;
        const priority = priorityInput.value;

        if (taskText && taskDate && category && priority) {
            tasks.push({ 
                text: taskText, 
                date: taskDate, 
                category: category,
                priority: priority,
                status: 'Pending',
                createdAt: new Date().toISOString()
            });
            taskInput.value = '';
            dateInput.value = '';
            categoryInput.value = '';
            priorityInput.value = '';
            saveTasks();
            renderTasks();
            startCountdown();
        }
    });

    // Filter task
    filterInput.addEventListener('input', () => {
        renderTasks();
    });
    
    filterStatus.addEventListener('change', () => {
        renderTasks();
    });
    
    filterPriority.addEventListener('change', () => {
        renderTasks();
    });

    // Hapus semua
    deleteAll.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all tasks?')) {
            tasks = [];
            saveTasks();
            renderTasks();
        }
    });
    
    // Simpan ke localStorage
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Hitung countdown
    function getCountdown(dueDate, status) {
        if (status === 'Completed') {
            return { text: '✅ Done', class: 'normal' };
        }
        
        const now = new Date();
        const due = new Date(dueDate + 'T23:59:59');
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
    }

    // Get emoji untuk kategori
    function getCategoryEmoji(category) {
        const emojis = {
            work: '💼',
            personal: '👤',
            shopping: '🛒',
            health: '💪',
            other: '📌'
        };
        return emojis[category] || '📌';
    }
    
    // Get emoji untuk prioritas
    function getPriorityEmoji(priority) {
        const emojis = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };
        return emojis[priority] || '⚪';
    }

    // Render task
    function renderTasks() {
        todoList.innerHTML = '';
        
        const searchFilter = filterInput.value.toLowerCase();
        const statusFilter = filterStatus.value;
        const priorityFilter = filterPriority.value;
        
        let filteredTasks = tasks.filter(task => {
            const matchesSearch = task.text.toLowerCase().includes(searchFilter);
            const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
            return matchesSearch && matchesStatus && matchesPriority;
        });
        
        // Update status overdue
        filteredTasks.forEach(task => {
            const now = new Date();
            const due = new Date(task.date);
            if (due < now && task.status === 'Pending') {
                task.status = 'Overdue';
            }
        });

        if (filteredTasks.length === 0) {
            todoList.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 30px;">No tasks found</td></tr>';
            updateStats();
            return;
        }

        // Sort berdasarkan prioritas dan tanggal
        filteredTasks.sort((a, b) => {
            const priorityOrder = { high: 1, medium: 2, low: 3 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[a.priority] - priorityOrder[b.priority];
            }
            return new Date(a.date) - new Date(b.date);
        });

        filteredTasks.forEach((task, index) => {
            const countdown = getCountdown(task.date, task.status);
            const row = document.createElement('tr');
            
            if (task.status === 'Completed') {
                row.classList.add('completed');
            }
            
            const taskIndex = tasks.indexOf(task);
            
            row.innerHTML = `
                <td>
                    <span class="priority-badge priority-${task.priority}">
                        ${getPriorityEmoji(task.priority)} ${task.priority}
                    </span>
                </td>
                <td>
                    <span class="category-badge">
                        ${getCategoryEmoji(task.category)} ${task.category}
                    </span>
                </td>
                <td style="text-align: left;">${task.text}</td>
                <td>${new Date(task.date).toLocaleDateString('id-ID')}</td>
                <td><span class="countdown ${countdown.class}">${countdown.text}</span></td>
                <td>
                    <span class="status-badge status-${task.status.toLowerCase()}">
                        ${task.status}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        ${task.status !== 'Completed' ? 
                            `<button class="complete-btn" data-index="${taskIndex}">
                                <i class="fas fa-check"></i> Complete
                            </button>` : ''}
                        <button class="delete-btn" data-index="${taskIndex}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            `;
            todoList.appendChild(row);
        });

        // Event listeners untuk tombol
        document.querySelectorAll('.complete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                tasks[index].status = 'Completed';
                saveTasks();
                renderTasks();
            });
        });
        
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                if (confirm('Are you sure you want to delete this task?')) {
                    tasks.splice(index, 1);
                    saveTasks();
                    renderTasks();
                }
            });
        });
        
        updateStats();
    }

    // Update countdown setiap detik
    function startCountdown() {
        if (countdownInterval) clearInterval(countdownInterval);
        countdownInterval = setInterval(() => {
            if (tasks.length > 0) {
                renderTasks();
            }
        }, 1000);
    }

    // Inisialisasi aplikasi
    renderTasks();
    startCountdown();
    
    // Set minimum date ke hari ini
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
});
