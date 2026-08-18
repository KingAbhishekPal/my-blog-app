const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || 'null');
if (!token || !user?.isAdmin) window.location.replace('login.html');
const escapeHTML = value => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const logout = () => { localStorage.clear(); window.location.href = '/'; };
document.getElementById('logout').addEventListener('click', logout);
const postsContainer = document.getElementById('admin-posts');
const usersContainer = document.getElementById('admin-users');
const message = document.getElementById('admin-message');
const authHeaders = { Authorization: `Bearer ${token}` };
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...authHeaders, ...options.headers } });
  if (response.status === 401 || response.status === 403) { logout(); return null; }
  return { response, data: await response.json() };
}
async function loadDashboard() {
  try {
    const [postsResult, dashboardResult, usersResult] = await Promise.all([fetch('/api/posts').then(async response => ({ response, data: await response.json() })), api('/api/admin/dashboard'), api('/api/admin/users')]);
    if (!dashboardResult || !usersResult) return;
    if (!postsResult.response.ok || !dashboardResult.response.ok || !usersResult.response.ok) throw new Error('Could not load dashboard data.');
    const { data: posts } = postsResult; const { data: dashboard } = dashboardResult; const { data: users } = usersResult;
    document.getElementById('post-count').textContent = dashboard.totalPosts;
    document.getElementById('author-count').textContent = dashboard.totalContributors;
    document.getElementById('user-count').textContent = dashboard.totalUsers;
    postsContainer.innerHTML = posts.length ? posts.map(post => `<article class="admin-post"><div><p class="post-meta">${escapeHTML(post.author || 'Anonymous')} - ${new Date(post.createdAt).toLocaleDateString('en-IN')}</p><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.content)}</p></div><button class="delete-button" data-post-id="${post._id}">Delete post</button></article>`).join('') : '<p class="empty-state">There are no stories yet.</p>';
    usersContainer.innerHTML = users.length ? users.map(person => `<article class="admin-post"><div><p class="post-meta">${new Date(person.createdAt).toLocaleDateString('en-IN')}</p><h3>${escapeHTML(person.name)} ${person.role === 'admin' ? '<span class="role-badge">Admin</span>' : ''}</h3><p>${escapeHTML(person.email)} ${person.isBlocked ? '<span class="blocked-badge">Blocked</span>' : ''}</p></div>${person.role === 'admin' ? '' : `<div class="user-actions"><button class="block-button" data-user-id="${person._id}">${person.isBlocked ? 'Unblock' : 'Block'}</button><button class="delete-button" data-delete-user-id="${person._id}">Delete user</button></div>`}</article>`).join('') : '<p class="empty-state">No registered users yet.</p>';
  } catch (error) { postsContainer.innerHTML = `<p class="empty-state error">${error.message}</p>`; }
}
document.addEventListener('click', async event => {
  const postButton = event.target.closest('[data-post-id]'); const blockButton = event.target.closest('[data-user-id]'); const userButton = event.target.closest('[data-delete-user-id]');
  if (!postButton && !blockButton && !userButton) return;
  const target = postButton || blockButton || userButton;
  const action = postButton ? 'delete this story permanently' : userButton ? 'delete this user and their posts permanently' : `${blockButton.textContent.toLowerCase()} this user`;
  if (!confirm(`Are you sure you want to ${action}?`)) return;
  target.disabled = true;
  const url = postButton ? `/api/posts/${postButton.dataset.postId}` : userButton ? `/api/admin/users/${userButton.dataset.deleteUserId}` : `/api/admin/users/${blockButton.dataset.userId}/block`;
  const method = blockButton ? 'PATCH' : 'DELETE'; const result = await api(url, { method });
  if (!result) return;
  if (!result.response.ok) { message.textContent = result.data.message || 'Action could not be completed.'; target.disabled = false; return; }
  message.textContent = result.data.message; loadDashboard();
});
loadDashboard();
