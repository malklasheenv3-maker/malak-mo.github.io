document.addEventListener('DOMContentLoaded', () => {

  // DARK MODE
  if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');

  document.querySelectorAll('.theme').forEach(btn => {
    btn.innerHTML = document.body.classList.contains('dark')
      ? '<i class="fa-solid fa-sun"></i>'
      : '<i class="fa-solid fa-moon"></i>';
    btn.addEventListener('click', () => {
      const isDark = document.body.classList.toggle('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      document.querySelectorAll('.theme').forEach(b => {
        b.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
      });
    });
  });

  // NAVIGATION
  const lay = document.getElementById('lay');
  window.openMenu  = () => lay && lay.classList.add('active');
  window.closeMenu = () => lay && lay.classList.remove('active');

  document.querySelector('.btn1')?.addEventListener('click', window.openMenu);
  document.getElementById('btn2')?.addEventListener('click', window.closeMenu);
  lay?.addEventListener('click', e => { if (e.target === lay) window.closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') window.closeMenu(); });

  // ORDER BUTTONS
  document.querySelectorAll('.core-order').forEach(btn => {
    btn.addEventListener('click', e => { e.preventDefault(); window.location.href = 'delivery.html'; });
  });

  // RESERVATION FORM
  const reservationForm = document.getElementById('reservationForm');
  if (reservationForm) {
    const saved = { name: localStorage.getItem('res_name'), email: localStorage.getItem('res_email'), phone: localStorage.getItem('res_phone') };
    if (saved.name)  reservationForm.querySelector('input[type="text"]').value  = saved.name;
    if (saved.email) reservationForm.querySelector('input[type="email"]').value = saved.email;
    if (saved.phone) reservationForm.querySelector('input[type="tel"]').value   = saved.phone;

    reservationForm.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl  = reservationForm.querySelector('input[type="text"]');
      const dateEl  = reservationForm.querySelector('input[type="date"]');
      const emailEl = reservationForm.querySelector('input[type="email"]');
      const timeEl  = reservationForm.querySelector('input[type="time"]');
      const phoneEl = reservationForm.querySelector('input[type="tel"]');
      clearErrors(reservationForm);
      let valid = true;
      const name = nameEl.value.trim(), date = dateEl.value, email = emailEl.value.trim(), time = timeEl.value, phone = phoneEl.value.trim();

      if (name.length < 3 || /\d/.test(name)) { showError(nameEl, name.length < 3 ? 'Name must be at least 3 characters.' : 'Name must not contain numbers.'); valid = false; }
      if (!date) { showError(dateEl, 'Please select a date.'); valid = false; }
      else { const sel = new Date(date), today = new Date(); today.setHours(0,0,0,0); if (sel < today) { showError(dateEl, 'Date must be today or future.'); valid = false; } }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError(emailEl, 'Please enter a valid email.'); valid = false; }
      if (!time)  { showError(timeEl,  'Please select a time.'); valid = false; }
      if (!/^[0-9+\-\s]{7,15}$/.test(phone)) { showError(phoneEl, 'Phone must be 7-15 digits.'); valid = false; }

      if (!valid) return;
      localStorage.setItem('res_name', name);
      localStorage.setItem('res_email', email);
      localStorage.setItem('res_phone', phone);
      alert('Reservation confirmed! We will contact you soon.');
      reservationForm.reset();
    });
  }

  // CONTACT FORM subject persistence
  const contactForm = document.querySelector('.formm form');
  if (contactForm) {
    const subjectField = contactForm.querySelector('input[placeholder="What\'s this about?"]');
    if (subjectField) {
      const saved = sessionStorage.getItem('contact_subject');
      if (saved) subjectField.value = saved;
      subjectField.addEventListener('input', () => sessionStorage.setItem('contact_subject', subjectField.value));
    }
  }

  // MENU SEARCH
  const searchInput = document.getElementById('menuSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const query = this.value.trim().toLowerCase();
      const allSections  = document.querySelectorAll('.one, .two');
      const tableSection = document.querySelector('.price-table-section');
      const rows         = document.querySelectorAll('.menu-price-table tbody tr');
      const searchTitle  = document.getElementById('searchResultsTitle');

      const resetRows = () => rows.forEach(row => {
        row.style.display = '';
        row.classList.remove('row-highlight');
        row.querySelectorAll('td').forEach(td => {
          td.innerHTML = td.innerHTML.replace(/<mark class="search-mark">([^<]*)<\/mark>/gi, '$1');
        });
      });

      if (!query) {
        allSections.forEach(s => s.style.display = '');
        if (tableSection) tableSection.style.display = '';
        resetRows();
        if (searchTitle) searchTitle.style.display = 'none';
        return;
      }

      allSections.forEach(s => s.style.display = 'none');
      if (tableSection) tableSection.style.display = '';
      resetRows();

      let matchCount = 0;
      rows.forEach(row => {
        const cells    = row.querySelectorAll('td');
        const itemCell = cells.length >= 4 ? cells[1] : cells[0];
        if (!itemCell) { row.style.display = 'none'; return; }
        const itemText = itemCell.textContent.toLowerCase();
        if (itemText.startsWith(query)) {
          row.classList.add('row-highlight');
          matchCount++;
          const original = itemCell.textContent;
          const idx = original.toLowerCase().indexOf(query);
          if (idx !== -1) {
            itemCell.innerHTML = original.slice(0, idx) + '<mark class="search-mark">' + original.slice(idx, idx + query.length) + '</mark>' + original.slice(idx + query.length);
          }
        } else {
          row.style.display = 'none';
        }
      });

      if (searchTitle) {
        searchTitle.style.display = '';
        searchTitle.innerHTML = matchCount > 0
          ? '<i class="fa-solid fa-magnifying-glass"></i> Results for "<strong>' + this.value + '</strong>" — ' + matchCount + ' item' + (matchCount > 1 ? 's' : '') + ' found'
          : '<i class="fa-solid fa-circle-exclamation"></i> No results for "<strong>' + this.value + '</strong>"';
      }
    });
  }

  // LOGIN
  if (!document.getElementById('signupForm')) {
    document.getElementById('togglePass')?.addEventListener('click', function () {
      const input = this.closest('.eye').querySelector('input');
      input.type = input.type === 'password' ? 'text' : 'password';
      this.querySelector('i').classList.toggle('fa-eye');
      this.querySelector('i').classList.toggle('fa-eye-slash');
    });

    const loginForm = document.querySelector('.form');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        document.querySelectorAll('.error').forEach(el => el.textContent = '');
        let valid = true;
        const email = this.querySelector('input[type="email"]').value.trim();
        const pass  = this.querySelector('input[type="password"]').value;
        if (!email || !/\S+@\S+\.\S+/.test(email)) { document.getElementById('err-email').textContent = 'Enter a valid email'; valid = false; }
        if (pass.length < 5) { document.getElementById('err-pass').textContent = 'Password is too short'; valid = false; }
        if (valid) window.location.href = 'index.html';
      });
    }
  }

  // SIGNUP
  const imgInput  = document.getElementById('imgInput');
  const viewEl    = document.getElementById('view');
  if (imgInput && viewEl) {
    imgInput.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => { viewEl.style.cssText = 'background-image:url(' + e.target.result + ');background-size:cover;background-position:center'; viewEl.innerHTML = ''; };
      reader.readAsDataURL(file);
    });
  }

  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    const toggleVis = (btnId, inputId) => {
      document.getElementById(btnId)?.addEventListener('click', function () {
        const input = document.getElementById(inputId);
        input.type = input.type === 'password' ? 'text' : 'password';
        this.querySelector('i').classList.toggle('fa-eye');
        this.querySelector('i').classList.toggle('fa-eye-slash');
      });
    };
    toggleVis('togglePass', 'password');
    toggleVis('toggleConfirm', 'confirmPassword');

    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      document.querySelectorAll('.error').forEach(el => el.textContent = '');
      let valid = true;
      const name    = document.getElementById('fullname').value.trim();
      const email   = document.getElementById('email').value.trim();
      const phone   = document.getElementById('phone').value.trim();
      const pass    = document.getElementById('password').value;
      const confirm = document.getElementById('confirmPassword').value;

      if (!name)  { document.getElementById('err-name').textContent  = 'Name is required'; valid = false; }
      if (!email || !/\S+@\S+\.\S+/.test(email)) { document.getElementById('err-email').textContent = 'Enter a valid email'; valid = false; }
      if (!phone) { document.getElementById('err-phone').textContent = 'Phone is required'; valid = false; }
      if (pass.length < 8) { document.getElementById('err-pass').textContent = 'Min 8 characters'; valid = false; }
      if (pass !== confirm) { document.getElementById('err-confirm').textContent = 'Passwords do not match'; valid = false; }

      if (valid) {
        sessionStorage.setItem('mb_user', JSON.stringify({ name, email, phone, avatar: viewEl ? viewEl.style.backgroundImage : '' }));
        window.location.href = 'profile.html';
      }
    });
  }

  // PROFILE
  const profileAvatar = document.getElementById('profileAvatar');
  const profileName   = document.getElementById('profileName');
  if (profileAvatar && profileName) {
    const stored = sessionStorage.getItem('mb_user');
    const user = stored ? JSON.parse(stored) : { name: 'Guest User', email: '', phone: '', avatar: '' };

    function loadProfile() {
      profileName.textContent = user.name || 'Good morning!';
      const pEmail = document.getElementById('profileEmail');
      const pPhone = document.getElementById('profilePhone');
      if (pEmail) pEmail.innerHTML = '<i class="fa-solid fa-envelope"></i> ' + (user.email || '—');
      if (pPhone) pPhone.innerHTML = '<i class="fa-solid fa-phone"></i> '    + (user.phone || '—');
      if (user.avatar) { profileAvatar.style.cssText = 'background-image:' + user.avatar + ';background-size:cover;background-position:center'; profileAvatar.innerHTML = ''; }
      const editName  = document.getElementById('editName');
      const editEmail = document.getElementById('editEmail');
      const editPhone = document.getElementById('editPhone');
      if (editName)  editName.value  = user.name  || '';
      if (editEmail) editEmail.value = user.email || '';
      if (editPhone) editPhone.value = user.phone || '';
    }
    loadProfile();

    document.getElementById('profileAvatarInput')?.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = e => {
        profileAvatar.style.cssText = 'background-image:url(' + e.target.result + ');background-size:cover;background-position:center';
        profileAvatar.innerHTML = '';
        user.avatar = 'url(' + e.target.result + ')';
        sessionStorage.setItem('mb_user', JSON.stringify(user));
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('toggleEditPass')?.addEventListener('click', function () {
      const input = document.getElementById('editPass');
      input.type = input.type === 'password' ? 'text' : 'password';
      this.querySelector('i').classList.toggle('fa-eye');
      this.querySelector('i').classList.toggle('fa-eye-slash');
    });

    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', function (e) {
        e.preventDefault();
        document.querySelectorAll('.error').forEach(el => el.textContent = '');
        let valid = true;
        const name  = document.getElementById('editName').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const phone = document.getElementById('editPhone').value.trim();
        if (!name)  { document.getElementById('p-err-name').textContent  = 'Name is required'; valid = false; }
        if (!email || !/\S+@\S+\.\S+/.test(email)) { document.getElementById('p-err-email').textContent = 'Valid email required'; valid = false; }
        if (!valid) return;
        user.name = name; user.email = email; user.phone = phone;
        sessionStorage.setItem('mb_user', JSON.stringify(user));
        loadProfile();
        const toast = document.getElementById('toast');
        if (toast) { toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 3000); }
      });
    }

    document.getElementById('logoutBtn')?.addEventListener('click', () => {
      sessionStorage.removeItem('mb_user');
      window.location.href = 'login.html';
    });
  }

});

// CONTACT FORM TOAST
function showToast(event) {
  event.preventDefault();
  const form = event.target;
  const nameInput    = form.querySelector('input[type="text"]');
  const emailInput   = form.querySelector('input[type="email"]');
  const subjectInput = form.querySelector('input[placeholder="What\'s this about?"]');
  const msgInput     = form.querySelector('textarea');
  clearErrors(form);
  let valid = true;
  if (nameInput.value.trim().length < 2)    { showError(nameInput,    'Name must be at least 2 characters.'); valid = false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) { showError(emailInput, 'Please enter a valid email.'); valid = false; }
  if (subjectInput.value.trim().length < 3) { showError(subjectInput, 'Subject must be at least 3 characters.'); valid = false; }
  if (msgInput.value.trim().length < 10)    { showError(msgInput,     'Message must be at least 10 characters.'); valid = false; }
  if (!valid) return;
  sessionStorage.removeItem('contact_subject');
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
  form.reset();
}

function showError(input, message) {
  input.style.borderColor = '#e03e3e';
  const err = document.createElement('span');
  err.className = 'error';
  err.textContent = message;
  input.parentNode.appendChild(err);
}

function clearErrors(form) {
  form.querySelectorAll('.error').forEach(el => el.remove());
  form.querySelectorAll('input, textarea, select').forEach(el => el.style.borderColor = '');
}