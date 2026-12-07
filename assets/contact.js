(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;
  var btn = form.querySelector('button'), status = form.querySelector('.cf-status');
  function say(text, colour) { status.textContent = text; status.style.color = colour; }
  function readFile(file) {
    if (!file) return Promise.resolve(null);
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () { ok({ name: file.name, type: file.type, data: r.result.split(',')[1] }); };
      r.onerror = no;
      r.readAsDataURL(file);
    });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, file = f.file.files[0];
    if (['name', 'phone', 'message'].some(function (k) { return !f[k].value.trim(); })) return say('נא למלא את כל השדות.', '#b3261e');
    if (file && file.size > 5 * 1024 * 1024) return say('הקובץ גדול מדי. אפשר לצרף עד 5MB.', '#b3261e');
    btn.disabled = true;
    say('שולח...', '#1c2430');
    readFile(file).then(function (attachment) {
      return fetch(form.dataset.endpoint, { method: 'POST', body: JSON.stringify({
        name: f.name.value, phone: f.phone.value, email: f.email.value,
        message: f.message.value, website: f.website.value, file: attachment }) });
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.ok) throw new Error();
      form.reset();
      say('תודה! ההודעה נשלחה ואחזור אליכם בהקדם.', '#1b7f3b');
    }).catch(function () {
      say('ההודעה לא נשלחה. נסו שוב, או כתבו לי בוואטסאפ.', '#b3261e');
    }).then(function () { btn.disabled = false; });
  });
})();
