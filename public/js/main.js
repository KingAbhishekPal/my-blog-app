const user = JSON.parse(localStorage.getItem('user') || 'null');
const authLink = document.getElementById('auth-link');
if (user && authLink) { authLink.textContent = `Hi, ${user.name.split(' ')[0]}`; authLink.href = 'create.html'; }
if (user) document.getElementById('dashboard-link')?.classList.remove('hidden');
if (user?.isAdmin) document.getElementById('admin-link')?.classList.remove('hidden');
const escapeHTML = value => String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const mustSignIn = () => { if (!user?.id) { window.location.href = 'login.html'; return true; } return false; };
const formatDate = date => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
function postTemplate(post, index) {
  const liked = user?.id && (post.likes || []).some(id => String(id) === String(user.id));
  const comments = post.comments || [];
  return `<article class="post-card" data-post-id="${post._id}">${post.image ? `<img class="post-image" src="${encodeURI(post.image)}" alt="Cover for ${escapeHTML(post.title)}">` : ''}<div class="post-number">0${index + 1}</div><p class="post-meta">${escapeHTML(post.author || 'Anonymous')} - ${formatDate(post.createdAt)}</p><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.content)}</p><div class="social-actions"><button class="social-button ${liked ? 'liked' : ''}" data-action="like" aria-label="Like post">&#9825; <span>${post.likes?.length || 0}</span></button><button class="social-button" data-action="comments" aria-label="Show comments">&#128172; <span>${comments.length}</span></button><button class="social-button" data-action="share" aria-label="Share post">&#8599; <span>Share</span></button></div><div class="comments-panel" hidden><div class="comment-list">${comments.map(comment => `<p><strong>${escapeHTML(comment.author)}</strong> ${escapeHTML(comment.text)}</p>`).join('') || '<p class="no-comments">Be the first to comment.</p>'}</div><form class="comment-form"><input name="text" maxlength="400" placeholder="Add a comment..." required><button type="submit">Post</button></form></div></article>`;
}
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('blog-container');
  try { const response = await fetch('/api/posts'); const posts = await response.json(); if (!response.ok || !Array.isArray(posts)) throw new Error(posts.message || 'Unable to load stories'); if (!posts.length) { container.innerHTML = '<p class="empty-state">No stories yet. Be the first to share one.</p>'; return; } container.innerHTML = posts.map(postTemplate).join(''); } catch (error) { container.innerHTML = `<p class="empty-state error">${escapeHTML(error.message)}</p>`; }
  container.addEventListener('click', async event => {
    const button = event.target.closest('[data-action]'); if (!button) return;
    const card = button.closest('.post-card'); const postId = card.dataset.postId;
    if (button.dataset.action === 'comments') { const panel = card.querySelector('.comments-panel'); panel.hidden = !panel.hidden; if (!panel.hidden) panel.querySelector('input').focus(); return; }
    if (button.dataset.action === 'share') { const url = `${location.origin}/#${postId}`; try { if (navigator.share) await navigator.share({ title: card.querySelector('h3').textContent, url }); else { await navigator.clipboard.writeText(url); button.querySelector('span').textContent = 'Copied'; setTimeout(() => button.querySelector('span').textContent = 'Share', 1500); } } catch {} return; }
    if (mustSignIn()) return; button.disabled = true;
    try { const response = await fetch(`/api/posts/${postId}/like`, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }); const data = await response.json(); if (!response.ok) throw new Error(data.message); button.classList.toggle('liked', data.liked); button.querySelector('span').textContent = data.likeCount; } catch (error) { alert(error.message || 'Could not update like.'); } finally { button.disabled = false; }
  });
  container.addEventListener('submit', async event => {
    if (!event.target.matches('.comment-form')) return; event.preventDefault(); if (mustSignIn()) return;
    const form = event.target; const card = form.closest('.post-card'); const input = form.elements.text; const submit = form.querySelector('button'); submit.disabled = true;
    try { const response = await fetch(`/api/posts/${card.dataset.postId}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` }, body: JSON.stringify({ text: input.value }) }); const data = await response.json(); if (!response.ok) throw new Error(data.message); const list = card.querySelector('.comment-list'); list.querySelector('.no-comments')?.remove(); list.insertAdjacentHTML('beforeend', `<p><strong>${escapeHTML(data.comment.author)}</strong> ${escapeHTML(data.comment.text)}</p>`); card.querySelector('[data-action="comments"] span').textContent = data.commentCount; input.value = ''; } catch (error) { alert(error.message || 'Could not post comment.'); } finally { submit.disabled = false; }
  });
});
