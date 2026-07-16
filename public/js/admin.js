// ==========================================================================
// ADMIN DASHBOARD CLIENT-SIDE OPERATIONS (AJAX & COLLAPSES)
// ==========================================================================

/**
 * Toggle collapse/expand on contact message card
 * @param {string} id Message ID
 */
function toggleMessageCollapse(id) {
  const body = document.getElementById(`message-body-${id}`);
  const card = document.getElementById(`message-card-${id}`);
  const icon = document.getElementById(`collapse-icon-${id}`);

  if (!body || !card) return;

  const isCollapsed = body.classList.contains('collapsed');
  
  if (isCollapsed) {
    body.classList.remove('collapsed');
    card.classList.add('expanded');
    
    // Automatically trigger mark read status if it is unread when expanding
    if (card.classList.contains('status-unread')) {
      toggleReadStatus(id, true);
    }
  } else {
    body.classList.add('collapsed');
    card.classList.remove('expanded');
  }
}

/**
 * Toggle Read/Unread status of a contact message
 * @param {string} id Message ID
 * @param {boolean} forceRead Force status to mark as read only
 */
function toggleReadStatus(id, forceRead = false) {
  const card = document.getElementById(`message-card-${id}`);
  const btn = document.getElementById(`read-btn-${id}`);
  
  if (!card) return;

  // If forceRead is true and card is already read, skip AJAX request
  if (forceRead && card.classList.contains('status-read')) return;

  fetch(`/admin/messages/${id}/read`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json'
    }
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      if (data.read) {
        card.classList.remove('status-unread');
        card.classList.add('status-read');
        if (btn) btn.innerHTML = '<i class="fa-regular fa-envelope"></i> Mark Unread';
      } else {
        card.classList.remove('status-read');
        card.classList.add('status-unread');
        if (btn) btn.innerHTML = '<i class="fa-regular fa-envelope-open"></i> Mark Read';
      }
    } else {
      alert('Error updating message status');
    }
  })
  .catch(err => {
    console.error(err);
    alert('Communication error with server');
  });
}

/**
 * Delete a contact message
 * @param {string} id Message ID
 */
function deleteMessage(id) {
  if (!confirm('Are you sure you want to delete this message?')) return;

  fetch(`/admin/messages/${id}`, {
    method: 'DELETE'
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      const card = document.getElementById(`message-card-${id}`);
      if (card) {
        card.style.transition = 'opacity 0.3s ease';
        card.style.opacity = '0';
        setTimeout(() => {
          card.remove();
          // Reload if no messages left to show empty state
          const remaining = document.querySelectorAll('.admin-message-card');
          if (remaining.length === 0) {
            window.location.reload();
          }
        }, 300);
      }
    } else {
      alert('Error deleting message: ' + (data.message || 'unknown error'));
    }
  })
  .catch(err => {
    console.error(err);
    alert('Communication error with server');
  });
}

/**
 * Delete a portfolio project
 * @param {string} id Project ID
 */
function deleteProject(id) {
  if (!confirm('Are you sure you want to delete this project? This will permanently remove its image if hosted locally.')) return;

  fetch(`/admin/projects/${id}`, {
    method: 'DELETE'
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      const row = document.getElementById(`project-row-${id}`);
      if (row) {
        row.style.transition = 'opacity 0.3s ease';
        row.style.opacity = '0';
        setTimeout(() => {
          row.remove();
          const remaining = document.querySelectorAll('[id^="project-row-"]');
          if (remaining.length === 0) {
            window.location.reload();
          }
        }, 300);
      }
    } else {
      alert('Error deleting project: ' + (data.message || 'unknown error'));
    }
  })
  .catch(err => {
    console.error(err);
    alert('Communication error with server');
  });
}

/**
 * Delete a blog post
 * @param {string} id Blog ID
 */
function deleteBlog(id) {
  if (!confirm('Are you sure you want to delete this blog post?')) return;

  fetch(`/admin/blog/${id}`, {
    method: 'DELETE'
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      const row = document.getElementById(`blog-row-${id}`);
      if (row) {
        row.style.transition = 'opacity 0.3s ease';
        row.style.opacity = '0';
        setTimeout(() => {
          row.remove();
          const remaining = document.querySelectorAll('[id^="blog-row-"]');
          if (remaining.length === 0) {
            window.location.reload();
          }
        }, 300);
      }
    } else {
      alert('Error deleting blog: ' + (data.message || 'unknown error'));
    }
  })
  .catch(err => {
    console.error(err);
    alert('Communication error with server');
  });
}

/**
 * Delete a professional certificate
 * @param {string} id Certificate ID
 */
function deleteCertificate(id) {
  if (!confirm('Are you sure you want to delete this certificate? This will permanently remove its image if hosted locally.')) return;

  fetch(`/admin/certificates/${id}`, {
    method: 'DELETE'
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      const row = document.getElementById(`certificate-row-${id}`);
      if (row) {
        row.style.transition = 'opacity 0.3s ease';
        row.style.opacity = '0';
        setTimeout(() => {
          row.remove();
          const remaining = document.querySelectorAll('[id^="certificate-row-"]');
          if (remaining.length === 0) {
            window.location.reload();
          }
        }, 300);
      }
    } else {
      alert('Error deleting certificate: ' + (data.message || 'unknown error'));
    }
  })
  .catch(err => {
    console.error(err);
    alert('Communication error with server');
  });
}
