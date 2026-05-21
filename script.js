const API_URL = 'http://localhost:5000';

let token = localStorage.getItem('token');

if (token) {
  showDashboard();
  getTasks();
}

// AUTH VIEW HELPERS

function showAuth() {
  document.getElementById('dashboard').classList.add('hidden');
  document.querySelector('.auth-box').classList.remove('hidden');
}

function showDashboard() {
  document.querySelector('.auth-box').classList.add('hidden');
  document.getElementById('dashboard').classList.remove('hidden');
}

// LOGOUT

function logout() {
  localStorage.removeItem('token');
  token = null;
  showAuth();
}

// REGISTER

async function registerUser() {
  const username =
    document.getElementById('username').value;

  const email =
    document.getElementById('email').value;

  const password =
    document.getElementById('password').value;

  try {
    const response = await fetch(
      `${API_URL}/register`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username,
          email,
          password
        })
      }
    );

    const data = await response.json();

    alert(data.message);
  } catch (err) {
    alert('Registration failed: ' + err.message);
  }
}

// LOGIN

async function loginUser() {
  const email =
    document.getElementById('loginEmail').value;

  const password =
    document.getElementById('loginPassword').value;

  try {
    const response = await fetch(
      `${API_URL}/login`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const data = await response.json();
    localStorage.setItem('token', data.token);
    token = data.token;
    showDashboard();
    getTasks();
  } catch (err) {
    alert('Login failed: ' + err.message);
  }
}

// CREATE TASK

async function createTask() {
  const title =
    document.getElementById('title').value;

  const description =
    document.getElementById('description').value;

  const status =
    document.getElementById('status').value;

  const priority =
    document.getElementById('priority').value;

  try {
    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title,
        description,
        status,
        priority
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create task');
    }

    document.getElementById('title').value = '';
    document.getElementById('description').value = '';
    document.getElementById('status').value = 'Pending';
    document.getElementById('priority').value = 'Low';

    getTasks();
  } catch (err) {
    alert('Error creating task: ' + err.message);
  }
}

// GET TASKS

async function getTasks() {
  try {
    const response = await fetch(
      `${API_URL}/tasks`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch tasks');
    }

    const tasks = await response.json();

    const taskDiv =
      document.getElementById('tasks');

    taskDiv.innerHTML = '';

    tasks.forEach((task) => {
      taskDiv.innerHTML += `
        <div class="task">
          <h3>${task.title}</h3>
          <p>${task.description}</p>
          <p>Status: ${task.status}</p>
          <p>Priority: ${task.priority}</p>
          <button onclick="deleteTask(${task.id})">
            Delete
          </button>
          <button onclick="toggleEdit(${task.id}, '${task.title}', '${task.description}', '${task.status}', '${task.priority}')">
            Edit
          </button>
          <button id="save-btn-${task.id}" class="hidden" onclick="editTask(${task.id})">
            Save
          </button>
          <button id="cancel-btn-${task.id}" class="hidden" onclick="cancelEdit(${task.id})">
            Cancel
          </button>
          <div id="edit-${task.id}" class="hidden">
            <input type="text" id="edit-title-${task.id}" value="${task.title}" />
            <textarea id="edit-description-${task.id}">${task.description}</textarea>
            <select id="edit-status-${task.id}">
              <option ${task.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option ${task.status === 'Completed' ? 'selected' : ''}>Completed</option>
            </select>
            <select id="edit-priority-${task.id}">
              <option ${task.priority === 'Low' ? 'selected' : ''}>Low</option>
              <option ${task.priority === 'Medium' ? 'selected' : ''}>Medium</option>
              <option ${task.priority === 'High' ? 'selected' : ''}>High</option>
            </select>
          </div>
        </div>
      `;
    });
  } catch (err) {
    alert('Error fetching tasks: ' + err.message);
  }
}

// DELETE TASK

async function deleteTask(id) {
  try {
    await fetch(`${API_URL}/tasks/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    getTasks();
  } catch (err) {
    alert('Error deleting task: ' + err.message);
  }
}

// EDIT TASK

function showEditForm(id) {
  document.getElementById(`edit-${id}`).classList.remove('hidden');
  document.getElementById(`save-btn-${id}`).classList.remove('hidden');
  document.getElementById(`cancel-btn-${id}`).classList.remove('hidden');
}

function hideEditForm(id) {
  document.getElementById(`edit-${id}`).classList.add('hidden');
  document.getElementById(`save-btn-${id}`).classList.add('hidden');
  document.getElementById(`cancel-btn-${id}`).classList.add('hidden');
}

function toggleEdit(id, title, description, status, priority) {
  const editDiv = document.getElementById(`edit-${id}`);

  if (editDiv.classList.contains('hidden')) {
    showEditForm(id);
  } else {
    hideEditForm(id);
  }
}

function cancelEdit(id) {
  hideEditForm(id);
  getTasks();
}

async function editTask(id) {
  const title =
    document.getElementById(`edit-title-${id}`).value;

  const description =
    document.getElementById(`edit-description-${id}`).value;

  const status =
    document.getElementById(`edit-status-${id}`).value;

  const priority =
    document.getElementById(`edit-priority-${id}`).value;

  try {
    await fetch(`${API_URL}/tasks/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        title,
        description,
        status,
        priority
      })
    });

    getTasks();
  } catch (err) {
    alert('Error updating task: ' + err.message);
  }
}