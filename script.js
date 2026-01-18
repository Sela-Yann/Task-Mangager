 // State Management
        let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        let currentFilter = 'all';
        let currentSearch = '';

        // DOM Elements
        const taskInput = document.getElementById('taskInput');
        const categoryInput = document.getElementById('categoryInput');
        const prioritySelect = document.getElementById('prioritySelect');
        const dueDateInput = document.getElementById('dueDateInput');
        const addTaskBtn = document.getElementById('addTaskBtn');
        const clearAllBtn = document.getElementById('clearAllBtn');
        const tasksList = document.getElementById('tasksList');
        const searchInput = document.getElementById('searchInput');
        const filterBtns = document.querySelectorAll('.filter-btn');

        // Event Listeners
        addTaskBtn.addEventListener('click', addTask);
        clearAllBtn.addEventListener('click', clearAllTasks);
        taskInput.addEventListener('keypress', (e) => e.key === 'Enter' && addTask());
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value.toLowerCase();
            renderTasks();
        });

        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                renderTasks();
            });
        });

        // Add Task
        function addTask() {
            const title = taskInput.value.trim();
            const category = categoryInput.value.trim();
            const priority = prioritySelect.value;
            const dueDate = dueDateInput.value;

            if (!title) {
                alert('Please enter a task title');
                return;
            }

            const newTask = {
                id: Date.now(),
                title,
                category,
                priority,
                dueDate,
                completed: false,
                createdAt: new Date().toISOString()
            };

            tasks.unshift(newTask);
            saveTasks();
            clearInputs();
            renderTasks();
        }

        // Delete Task
        function deleteTask(id) {
            if (confirm('Are you sure you want to delete this task?')) {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }
        }

        // Toggle Task Completion
        function toggleTask(id) {
            const task = tasks.find(t => t.id === id);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        }

        // Clear All Tasks
        function clearAllTasks() {
            if (confirm('Clear all tasks? This cannot be undone!')) {
                tasks = [];
                saveTasks();
                renderTasks();
            }
        }

        // Clear Inputs
        function clearInputs() {
            taskInput.value = '';
            categoryInput.value = '';
            prioritySelect.value = 'medium';
            dueDateInput.value = '';
        }

        // Check if date is overdue
        function isOverdue(dueDate) {
            if (!dueDate) return false;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const due = new Date(dueDate);
            due.setHours(0, 0, 0, 0);
            return due < today;
        }

        // Format date
        function formatDate(dateStr) {
            if (!dateStr) return null;
            const date = new Date(dateStr);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            const checkDate = new Date(dateStr);
            checkDate.setHours(0, 0, 0, 0);

            if (checkDate.getTime() === today.getTime()) return 'Today';
            if (checkDate.getTime() === tomorrow.getTime()) return 'Tomorrow';

            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }

        // Filter Tasks
        function getFilteredTasks() {
            let filtered = tasks;

            // Apply search
            if (currentSearch) {
                filtered = filtered.filter(task =>
                    task.title.toLowerCase().includes(currentSearch) ||
                    task.category.toLowerCase().includes(currentSearch)
                );
            }

            // Apply filter
            switch (currentFilter) {
                case 'active':
                    filtered = filtered.filter(t => !t.completed);
                    break;
                case 'completed':
                    filtered = filtered.filter(t => t.completed);
                    break;
                case 'high':
                    filtered = filtered.filter(t => t.priority === 'high' && !t.completed);
                    break;
                case 'overdue':
                    filtered = filtered.filter(t => !t.completed && isOverdue(t.dueDate));
                    break;
            }

            return filtered;
        }

        // Render Tasks
        function renderTasks() {
            const filteredTasks = getFilteredTasks();
            const completed = tasks.filter(t => t.completed).length;
            const active = tasks.filter(t => !t.completed).length;

            // Update stats
            document.getElementById('totalTasks').textContent = tasks.length;
            document.getElementById('completedTasks').textContent = completed;
            document.getElementById('remainingTasks').textContent = active;
            document.getElementById('taskCount').textContent = `${filteredTasks.length} ${filteredTasks.length === 1 ? 'task' : 'tasks'}`;

            if (filteredTasks.length === 0) {
                tasksList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📭</div>
                        <div class="empty-state-text">No tasks found</div>
                        <div>${currentSearch ? 'Try a different search' : 'Add your first task to get started!'}</div>
                    </div>
                `;
                return;
            }

            tasksList.innerHTML = filteredTasks.map(task => `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                        onchange="toggleTask(${task.id})">
                    <div class="task-content">
                        <div class="task-title">${escapeHtml(task.title)}</div>
                        <div class="task-meta">
                            <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                            ${task.category ? `<span class="category-tag">${escapeHtml(task.category)}</span>` : ''}
                            ${task.dueDate ? `<span class="due-date ${isOverdue(task.dueDate) && !task.completed ? 'overdue' : ''}">📅 ${formatDate(task.dueDate)}</span>` : ''}
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="btn-icon btn-delete" onclick="deleteTask(${task.id})">🗑️</button>
                    </div>
                </div>
            `).join('');
        }

        // Escape HTML
        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Save Tasks
        function saveTasks() {
            localStorage.setItem('tasks', JSON.stringify(tasks));
        }

        // Initial Render
        renderTasks();