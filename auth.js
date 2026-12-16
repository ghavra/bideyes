// auth.js — BidEyes Workspace Session & Navigation Controller
const SESSION_KEY = 'bideyes_workspace_session';

function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({
    email: session.email || 'estimator@bideyes.tech',
    company: session.company || 'Commercial Electrical Workspace',
    mode: session.mode || 'workspace',
    signedInAt: new Date().toISOString()
  }));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function initAuthUI() {
  const session = getSession();
  const authActions = document.getElementById('auth-actions');
  const userButtonMount = document.getElementById('user-button-mount');
  const path = window.location.pathname;
  const isDashboard = path.includes('dashboard.html');
  const isAuthPage = path.includes('sign-in.html') || path.includes('sign-up.html');

  if (session) {
    if (authActions) authActions.style.display = 'none';

    if (userButtonMount && !userButtonMount.hasChildNodes()) {
      const container = document.createElement('div');
      container.style.display = 'flex';
      container.style.alignItems = 'center';
      container.style.gap = '10px';

      if (!isDashboard) {
        const dashLink = document.createElement('a');
        dashLink.href = 'dashboard.html';
        dashLink.className = 'btn btn--primary btn--sm';
        dashLink.textContent = 'Workspace';
        container.appendChild(dashLink);
      } else {
        const userChip = document.createElement('span');
        userChip.className = 'mono';
        userChip.style.fontSize = '0.75rem';
        userChip.style.color = 'var(--ink-muted)';
        userChip.style.padding = '5px 10px';
        userChip.style.border = '1px solid var(--border)';
        userChip.style.borderRadius = '2px';
        userChip.style.background = 'var(--surface-2)';
        userChip.textContent = session.email;
        container.appendChild(userChip);
      }

      const signOutBtn = document.createElement('button');
      signOutBtn.type = 'button';
      signOutBtn.className = 'btn btn--ghost btn--sm';
      signOutBtn.textContent = 'Sign out';
      signOutBtn.addEventListener('click', () => {
        clearSession();
        window.location.href = isDashboard ? 'sign-in.html' : window.location.pathname;
      });
      container.appendChild(signOutBtn);

      userButtonMount.appendChild(container);
    }

    if (isAuthPage) {
      window.location.href = 'dashboard.html';
    }
  } else {
    if (isDashboard) {
      window.location.href = 'sign-in.html';
      return;
    }
    if (authActions) authActions.style.display = 'flex';
  }
}

// Expose helpers for inline handlers if needed
window.BidEyesAuth = { getSession, setSession, clearSession };
initAuthUI();
