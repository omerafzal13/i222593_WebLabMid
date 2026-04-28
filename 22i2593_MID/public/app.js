$(function () {
  const API = '/api';
  let tasks = [];
  let volunteers = [];
  let currentPriority = 'all';
  let searchQuery = '';

  // ---- Toast ----
  function showToast(message, type) {
    type = type || 'success';
    const $toast = $('<div class="toast ' + type + '">' + message + '</div>');
    if (!$('.toast-container').length) {
      $('body').append('<div class="toast-container"></div>');
    }
    $('.toast-container').append($toast);
    setTimeout(function () {
      $toast.remove();
    }, 3000);
  }

  // ---- Stats ----
  function loadStats() {
    $.get(API + '/status', function (data) {
      $('#stat-active').text(data.activeTasks);
      $('#stat-critical').text(data.criticalTasks);
      $('#stat-volunteers').text(data.totalVolunteers);
      $('#stat-completed').text(data.completedToday);
    });
  }

  // ---- Volunteers ----
  function loadVolunteers() {
    $.get(API + '/volunteers', function (data) {
      volunteers = data;
      renderVolunteers();
    });
  }

  function renderVolunteers() {
    const $list = $('#volunteer-list');
    $list.empty();
    if (volunteers.length === 0) {
      $list.html('<p style="color:var(--color-text-muted);font-size:13px;text-align:center;padding:20px;">No volunteers registered</p>');
      return;
    }
    volunteers.forEach(function (v) {
      const skillsHtml = (v.skills || []).map(function (s) {
        return '<span class="vol-skill-tag">' + s + '</span>';
      }).join('');
      const availClass = v.availability || 'available';
      $list.append(
        '<div class="volunteer-card">' +
          '<div class="vol-name">' + escapeHtml(v.name) + '</div>' +
          '<div class="vol-email">' + escapeHtml(v.email) + '</div>' +
          '<div class="vol-skills">' + skillsHtml + '</div>' +
          '<div class="vol-availability ' + availClass + '">' + availClass + '</div>' +
        '</div>'
      );
    });
  }

  // ---- Tasks ----
  function loadTasks() {
    const url = currentPriority === 'all'
      ? API + '/tasks'
      : API + '/tasks?priority=' + currentPriority;
    $.get(url, function (data) {
      tasks = data;
      renderTasks();
    });
  }

  function renderTasks() {
    const $grid = $('#task-grid');
    $grid.empty();

    const filtered = tasks.filter(function (t) {
      if (!searchQuery) return true;
      return t.title.toLowerCase().indexOf(searchQuery.toLowerCase()) !== -1;
    });

    if (filtered.length === 0) {
      $('#empty-state').show();
      return;
    }
    $('#empty-state').hide();

    filtered.forEach(function (task) {
      const skillsHtml = (task.requiredSkills || []).map(function (s) {
        return '<span class="task-skill-tag">' + s + '</span>';
      }).join('');

      const assignedHtml = (task.assignedVolunteers || []).map(function (v) {
        if (typeof v === 'object' && v.name) {
          return '<span class="assigned-tag">' + escapeHtml(v.name) + '</span>';
        }
        return '';
      }).join('');

      const assignedCount = (task.assignedVolunteers || []).length;
      const statusClass = task.status;
      const statusLabel = task.status.charAt(0).toUpperCase() + task.status.slice(1);

      const volunteerOptions = volunteers
        .filter(function (v) {
          return v.availability === 'available' &&
            !(task.assignedVolunteers || []).some(function (av) {
              const avId = typeof av === 'object' ? av._id : av;
              return avId === v._id;
            });
        })
        .map(function (v) {
          return '<button class="assign-dropdown-item" data-volunteer-id="' + v._id + '" data-task-id="' + task._id + '">' +
            '<span class="item-name">' + escapeHtml(v.name) + '</span>' +
            '<span class="item-skills">' + (v.skills || []).slice(0, 2).join(', ') + '</span>' +
          '</button>';
        }).join('');

      const priorityClass = task.priority;

      $grid.append(
        '<div class="task-card priority-' + priorityClass + '" data-task-id="' + task._id + '">' +
          '<div class="task-card-header">' +
            '<h3 class="task-title">' + escapeHtml(task.title) + '</h3>' +
            '<button class="task-delete" data-task-id="' + task._id + '" title="Delete task">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
            '</button>' +
          '</div>' +
          '<p class="task-description">' + escapeHtml(task.description) + '</p>' +
          '<div class="task-meta">' +
            '<span class="priority-badge ' + priorityClass + '">' + priorityClass + '</span>' +
            '<span class="volunteer-count">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' +
              assignedCount + ' / ' + task.minVolunteers +
            '</span>' +
          '</div>' +
          (skillsHtml ? '<div class="task-skills">' + skillsHtml + '</div>' : '') +
          (assignedHtml ? '<div class="assigned-volunteers">' + assignedHtml + '</div>' : '') +
          '<div class="task-actions">' +
            '<button class="status-badge ' + statusClass + '" data-task-id="' + task._id + '">' +
              '<span class="status-dot"></span>' + statusLabel +
            '</button>' +
            '<div class="assign-dropdown">' +
              '<button class="btn-assign" data-task-id="' + task._id + '">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>' +
                'Assign' +
              '</button>' +
              '<div class="assign-dropdown-menu" id="dropdown-' + task._id + '">' +
                (volunteerOptions || '<div class="assign-empty">No available volunteers</div>') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---- Priority Tabs ----
  $('#priority-tabs').on('click', '.tab', function () {
    $('.tab').removeClass('active');
    $(this).addClass('active');
    currentPriority = $(this).data('priority');
    loadTasks();
  });

  // ---- Search ----
  $('#search-input').on('input', function () {
    searchQuery = $(this).val();
    renderTasks();
  });

  // ---- Status Badge ----
  $(document).on('click', '.status-badge', function () {
    const taskId = $(this).data('task-id');
    $.ajax({
      url: API + '/tasks/' + taskId + '/status',
      method: 'PATCH',
      success: function () {
        showToast('Status updated');
        loadTasks();
        loadStats();
      },
      error: function (xhr) {
        showToast(xhr.responseJSON ? xhr.responseJSON.error : 'Error updating status', 'error');
      },
    });
  });

  // ---- Delete Task ----
  $(document).on('click', '.task-delete', function (e) {
    e.stopPropagation();
    const taskId = $(this).data('task-id');
    if (!confirm('Delete this task?')) return;
    $.ajax({
      url: API + '/tasks/' + taskId,
      method: 'DELETE',
      success: function () {
        showToast('Task deleted');
        loadTasks();
        loadStats();
        loadVolunteers();
      },
      error: function () {
        showToast('Error deleting task', 'error');
      },
    });
  });

  // ---- Assign Dropdown ----
  $(document).on('click', '.btn-assign', function (e) {
    e.stopPropagation();
    const taskId = $(this).data('task-id');
    const $menu = $('#dropdown-' + taskId);
    $('.assign-dropdown-menu').not($menu).removeClass('open');
    $menu.toggleClass('open');
  });

  $(document).on('click', '.assign-dropdown-item', function (e) {
    e.stopPropagation();
    const taskId = $(this).data('task-id');
    const volunteerId = $(this).data('volunteer-id');
    $.ajax({
      url: API + '/tasks/' + taskId + '/assign',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ volunteerId: volunteerId }),
      success: function () {
        showToast('Volunteer assigned');
        loadTasks();
        loadVolunteers();
        loadStats();
      },
      error: function (xhr) {
        showToast(xhr.responseJSON ? xhr.responseJSON.error : 'Error assigning volunteer', 'error');
      },
    });
    $('.assign-dropdown-menu').removeClass('open');
  });

  // Close dropdowns on outside click
  $(document).on('click', function () {
    $('.assign-dropdown-menu').removeClass('open');
  });

  // ---- FAB - New Task ----
  $('#fab-new-task').on('click', function () {
    $('#modal-create-task').addClass('open');
  });

  // ---- Register Volunteer Button ----
  $('#btn-add-volunteer').on('click', function () {
    $('#modal-register-volunteer').addClass('open');
  });

  // ---- Close Modals ----
  $('.modal-close').on('click', function () {
    var modalId = $(this).data('close');
    $('#' + modalId).removeClass('open');
  });

  $('.modal-overlay').on('click', function (e) {
    if ($(e.target).hasClass('modal-overlay')) {
      $(this).removeClass('open');
    }
  });

  // ---- Create Task Form ----
  $('#form-create-task').on('submit', function (e) {
    e.preventDefault();

    const title = $('#task-title').val().trim();
    const description = $('#task-description').val().trim();
    const priority = $('#task-priority').val();
    const minVolunteers = parseInt($('#task-min-volunteers').val(), 10) || 1;
    const requiredSkills = [];
    $('#task-skills-grid input:checked').each(function () {
      requiredSkills.push($(this).val());
    });

    // Validate title
    let valid = true;
    if (title.length < 5) {
      $('#error-title').text('Title must be at least 5 characters');
      $('#task-title').addClass('error');
      valid = false;
    } else {
      $('#error-title').text('');
      $('#task-title').removeClass('error');
    }

    if (!valid) return;

    $.ajax({
      url: API + '/tasks',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        title: title,
        description: description,
        priority: priority,
        minVolunteers: minVolunteers,
        requiredSkills: requiredSkills,
      }),
      success: function () {
        showToast('Task created');
        $('#modal-create-task').removeClass('open');
        $('#form-create-task')[0].reset();
        $('#error-title').text('');
        $('#task-title').removeClass('error');
        loadTasks();
        loadStats();
      },
      error: function (xhr) {
        const err = xhr.responseJSON ? xhr.responseJSON.error : 'Error creating task';
        showToast(err, 'error');
      },
    });
  });

  // Real-time title validation
  $('#task-title').on('input', function () {
    const val = $(this).val().trim();
    if (val.length > 0 && val.length < 5) {
      $('#error-title').text('Title must be at least 5 characters');
      $(this).addClass('error');
    } else {
      $('#error-title').text('');
      $(this).removeClass('error');
    }
  });

  // ---- Register Volunteer Form ----
  $('#form-register-volunteer').on('submit', function (e) {
    e.preventDefault();

    const name = $('#vol-name').val().trim();
    const email = $('#vol-email').val().trim();
    const skills = [];
    $('#vol-skills-grid input:checked').each(function () {
      skills.push($(this).val());
    });

    let valid = true;

    if (!name) {
      $('#error-vol-name').text('Name is required');
      $('#vol-name').addClass('error');
      valid = false;
    } else {
      $('#error-vol-name').text('');
      $('#vol-name').removeClass('error');
    }

    if (!email) {
      $('#error-vol-email').text('Email is required');
      $('#vol-email').addClass('error');
      valid = false;
    } else {
      $('#error-vol-email').text('');
      $('#vol-email').removeClass('error');
    }

    if (skills.length < 4) {
      $('#error-vol-skills').text('Select at least 4 skills');
      valid = false;
    } else {
      $('#error-vol-skills').text('');
    }

    if (!valid) return;

    $.ajax({
      url: API + '/volunteers',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        name: name,
        email: email,
        skills: skills,
        availability: 'available',
      }),
      success: function () {
        showToast('Volunteer registered');
        $('#modal-register-volunteer').removeClass('open');
        $('#form-register-volunteer')[0].reset();
        $('#error-vol-name').text('');
        $('#error-vol-email').text('');
        $('#error-vol-skills').text('');
        loadVolunteers();
        loadStats();
      },
      error: function (xhr) {
        const err = xhr.responseJSON ? xhr.responseJSON.error : 'Error registering volunteer';
        showToast(err, 'error');
      },
    });
  });

  // ---- Initial Load ----
  loadStats();
  loadVolunteers();
  loadTasks();

  // Auto-refresh stats every 30s
  setInterval(loadStats, 30000);
});
