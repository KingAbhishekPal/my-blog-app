const form = document.getElementById('auth-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button'); const message = document.getElementById('form-message');
  button.disabled = true; button.textContent = 'Please wait…'; message.textContent = '';
  const mode = form.dataset.mode; const body = Object.fromEntries(new FormData(form));
  try {
    const response = await fetch(`/api/auth/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong.');
    localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user));
    window.location.href = 'create.html';
  } catch (error) { message.textContent = error.message; button.disabled = false; button.innerHTML = mode === 'login' ? 'Sign in <span>→</span>' : 'Create account <span>→</span>'; }
});
