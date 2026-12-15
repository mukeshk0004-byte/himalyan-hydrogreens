window.login = function() {
  try {
    var rEl = document.getElementById('loginRole');
    var pEl = document.getElementById('loginPin');
    var r = rEl ? rEl.value : 'supervisor';
    var pin = pEl ? pEl.value.trim() : '';
    var savedPin = (typeof db !== 'undefined' && db && db.ownerPin) ? String(db.ownerPin) : '2580';

    if (r === 'owner' && pin !== savedPin) {
      alert('Wrong Owner PIN! Default PIN: 2580');
      return;
    }

    window.role = r;
    try {
      localStorage.setItem('HHG_V19_ROLE', r);
      sessionStorage.setItem('HHG_V19_ROLE', r);
    } catch (e) {}

    var rb = document.getElementById('roleBadge');
    if (rb) rb.textContent = 'Role: ' + r;

    document.querySelectorAll('.panel').forEach(function(p) {
      p.classList.remove('active');
    });

    var dash = document.getElementById('dashboard');
    if (dash) dash.classList.add('active');

    var bNav = document.getElementById('bottom');
    if (bNav) bNav.classList.remove('hidden');

    if (typeof render === 'function') render();
  } catch (err) {
    alert('Error: ' + err.message);
  }
};

document.addEventListener('DOMContentLoaded', function() {
  var btn = document.querySelector('#login button.primary');
  if (btn) {
    btn.onclick = window.login;
  }
});
