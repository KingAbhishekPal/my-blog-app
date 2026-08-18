const token = localStorage.getItem('token');
if (!token) window.location.replace('login.html');
document.getElementById('logout').addEventListener('click', () => { localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/'; });
document.getElementById('create-form').addEventListener('submit', async event => {
  event.preventDefault(); const form = event.currentTarget; const button = form.querySelector('button'); const message = document.getElementById('form-message');
  button.disabled = true; button.textContent = 'Publishing...';
  try { const response = await fetch('/api/posts', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: new FormData(form) }); const rawData = await response.text(); let data = {}; try { data = JSON.parse(rawData); } catch { data.message = `Upload failed (server returned ${response.status}). Check Cloudinary configuration.`; } if (!response.ok) { if (response.status === 401) localStorage.clear(); throw new Error(data.message || data.error || 'Could not publish story.'); } window.location.href = '/'; }
  catch (error) { message.textContent = error.message; button.disabled = false; button.innerHTML = 'Publish story <span>-&gt;</span>'; }
});
