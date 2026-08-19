const STORAGE_KEY = 'taskflow_todos';

let state = {
  todos: JSON.parse(localStorage.getItem(STORAGE_KEY)) || [],
  filter: 'all'
};

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterNav = document.querySelector('.filter-nav');
const itemsLeftCounter = document.getElementById('items-left');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
}

function addTodo(text) {
  state.todos.push({
    id: crypto.randomUUID(),
    text: text.trim(),
    completed: false,
    isEditing: false
  });
  saveState();
  render();
}

function toggleTodo(id) {
  state.todos = state.todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveState();
  render();
}

function deleteTodo(id) {
  state.todos = state.todos.filter(t => t.id !== id);
  saveState();
  render();
}

function toggleEditMode(id) {
  state.todos = state.todos.map(t => t.id === id ? { ...t, isEditing: !t.isEditing } : t);
  render();
}

function updateTodoText(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    deleteTodo(id);
    return;
  }
  state.todos = state.todos.map(t => t.id === id ? { ...t, text: trimmed, isEditing: false } : t);
  saveState();
  render();
}

function clearCompleted() {
  state.todos = state.todos.filter(t => !t.completed);
  saveState();
  render();
}

function getFilteredTodos() {
  if (state.filter === 'active') return state.todos.filter(t => !t.completed);
  if (state.filter === 'completed') return state.todos.filter(t => t.completed);
  return state.todos;
}

function render() {
  const filtered = getFilteredTodos();
  todoList.innerHTML = filtered.map(todo => {
    if (todo.isEditing) {
      return `
        <li class="todo-item" data-id="${todo.id}">
          <input type="text" class="edit-input" value="${escapeHtml(todo.text)}">
          <div class="actions">
            <button class="btn-icon save-btn">✓</button>
          </div>
        </li>`;
    }
    return `
      <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
        <div class="todo-content">
          <input type="checkbox" class="toggle-checkbox" ${todo.completed ? 'checked' : ''}>
          <span class="todo-text">${escapeHtml(todo.text)}</span>
        </div>
        <div class="actions">
          <button class="btn-icon edit-btn">✏️</button>
          <button class="btn-icon delete">🗑️</button>
        </div>
      </li>`;
  }).join('');

  const editInput = todoList.querySelector('.edit-input');
  if (editInput) editInput.focus();

  const activeCount = state.todos.filter(t => !t.completed).length;
  itemsLeftCounter.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (todoInput.value.trim()) {
    addTodo(todoInput.value);
    todoInput.value = '';
  }
});

todoList.addEventListener('click', (e) => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = item.dataset.id;
  if (e.target.classList.contains('toggle-checkbox')) toggleTodo(id);
  if (e.target.classList.contains('delete')) deleteTodo(id);
  if (e.target.classList.contains('edit-btn')) toggleEditMode(id);
  if (e.target.classList.contains('save-btn')) updateTodoText(id, item.querySelector('.edit-input').value);
});

todoList.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('edit-input')) {
    updateTodoText(e.target.closest('.todo-item').dataset.id, e.target.value);
  }
});

filterNav.addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-btn')) return;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  state.filter = e.target.dataset.filter;
  render();
});

clearCompletedBtn.addEventListener('click', clearCompleted);

render();