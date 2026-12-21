(function () {
  'use strict';

  /* ---------- CONFIGURATION ---------- */
  var CONFIG = {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: '5dff8773-6e79-42d6-9022-b74bad214728', // paste your Web3Forms access key here (keep the quotes)
    blockFreeEmail: true,                   // false = accept gmail.com etc.
    color: '#0982c5',                       // NetCon brand blue
    colorDark: '#0670a8',                   // hover / pressed shade
    colorTint: '#eaf5fc',                   // light background tint
    storageKey: 'netcon_chat_v1'
  };

  var FREE_EMAIL_DOMAINS = [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com',
    'aol.com', 'icloud.com', 'protonmail.com', 'proton.me', 'gmx.com',
    'yandex.com', 'rediffmail.com'
  ];

  var SERVICES = [
    'Network Consultancy', 'Network Design & Deployment', 'Network Installations',
    'Network Support', 'Managed Network Support', 'Managed Wireless LAN',
    'Firewall & Network Security', 'Remote Access & VPN', 'Business Continuity'
  ];
  var TEAM_SIZES = ['1–10', '11–50', '51–200', '200+'];
  var TIMELINES = ['Immediately', '1–3 months', '3–6 months', 'Just researching/planning ahead'];
  var THANKS = 'Thank you for sharing your requirements. Our team has received your enquiry and will be in touch with you shortly.';

  /* ---------- VALIDATORS ---------- */
  function minLen(n, msg) {
    return function (v) { return v.length >= n || msg; };
  }
  function validateEmail(v) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      return "That doesn't look like a valid email address. Please try again.";
    }
    var domain = v.split('@')[1].toLowerCase();
    if (CONFIG.blockFreeEmail && FREE_EMAIL_DOMAINS.indexOf(domain) !== -1) {
      return 'Please use your business email address so we can verify your company.';
    }
    return true;
  }
  function validatePhone(v) {
    var digits = v.replace(/[\s\-().]/g, '');
    return /^\+?\d{7,15}$/.test(digits) || 'Please enter a valid phone number (7 to 15 digits).';
  }

  /* ---------- CONVERSATION STEPS (one question at a time) ---------- */
  var STEPS = [
    { key: 'full_name', type: 'text',
      prompt: "Hi, I'm the NetCon assistant. I'll ask a few quick questions so our team can follow up. What's your full name?",
      validate: minLen(2, 'Please enter your full name.') },
    { key: 'company', type: 'text',
      prompt: 'Thanks. What is your company name?',
      validate: minLen(2, 'Please enter your company name.') },
    { key: 'email', type: 'text', inputType: 'email',
      prompt: "What's your business email address?",
      validate: validateEmail },
    { key: 'phone', type: 'text', inputType: 'tel',
      prompt: 'What phone number can our team reach you on?',
      validate: validatePhone,
      onAnswered: function () { sendSafe('contact_only'); } },
    { key: 'service', type: 'choice',
      prompt: 'Which service are you interested in?',
      options: SERVICES },
    { key: 'help_with', type: 'text',
      prompt: 'What are you looking for help with?',
      validate: minLen(3, 'Could you tell us a little more?') },
    { key: 'challenges', type: 'text',
      prompt: 'What challenges or issues are you currently facing?',
      validate: minLen(3, 'Could you tell us a little more?') },
    { key: 'team_size', type: 'choice',
      prompt: 'How many users or employees does your organisation have?',
      options: TEAM_SIZES },
    { key: 'timeline', type: 'choice',
      prompt: 'When are you looking to implement a solution?',
      options: TIMELINES },
    { key: 'notes', type: 'text', optional: true,
      prompt: 'Is there anything else you would like to share about your requirements? (Optional)' }
  ];

  /* ---------- STATE (persisted so retries don't duplicate) ---------- */
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function freshState() {
    return { session_id: uid(), step: 0, answers: {}, contactSent: false, completed: false, ended: false };
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(CONFIG.storageKey)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(state)); } catch (e) { /* storage blocked: continue */ }
  }

  var state = load() || freshState();
  var sending = false;
  var pending = null;

  /* ---------- SENDING (Web3Forms) ---------- */
  function send(stage) {
    if (stage === 'contact_only' && state.contactSent) return Promise.resolve(true);
    if (stage === 'complete' && state.completed) return Promise.resolve(true);

    var a = state.answers;
    var payload = {
      access_key: CONFIG.accessKey,
      subject: (stage === 'complete' ? 'New NetCon enquiry: ' : 'Partial NetCon enquiry: ') + (a.company || 'Unknown'),
      stage: stage,
      session_id: state.session_id,
      submitted_at: new Date().toISOString(),
      page_url: location.href
    };
    Object.keys(a).forEach(function (k) { payload[k] = a[k]; });

    return fetch(CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || data.success === false) throw new Error(data.message || ('Server responded with status ' + res.status));
        if (stage === 'contact_only') state.contactSent = true;
        else state.completed = true;
        save();
        return true;
      });
    });
  }

  // Contact-stage send must never break the conversation; the details are included in the final submission.
  function sendSafe(stage) {
    return send(stage).catch(function () { /* retried as part of the complete submission */ });
  }

  /* ---------- UI ---------- */
  var css = [
    /* launcher button */
    '#nc-btn{position:fixed;right:33px;bottom:20px;width:50px;height:50px;border-radius:50%;border:0;background:' + CONFIG.color + ';color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(9,130,197,.4);z-index:99999;display:flex;align-items:center;justify-content:center;transition:transform .2s ease,background .2s ease}',
    '#nc-btn:hover{transform:scale(1.06);background:' + CONFIG.colorDark + '}',
    '#nc-btn:focus-visible{outline:3px solid ' + CONFIG.colorTint + ';outline-offset:2px}',
    '#nc-btn svg{width:28px;height:28px;fill:#fff}',

    /* panel */
    '#nc-panel{position:fixed;right:20px;bottom:92px;width:380px;max-width:calc(100vw - 40px);height:560px;max-height:calc(100vh - 120px);background:#fff;border-radius:18px;box-shadow:0 12px 40px rgba(15,35,60,.22);border:1px solid #e3ebf2;display:none;flex-direction:column;overflow:hidden;z-index:99999;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.45;color:#1c2b39}',
    '#nc-panel.open{display:flex;animation:nc-rise .25s ease}',
    '@keyframes nc-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',

    /* header */
    '#nc-head{background:' + CONFIG.color + ';color:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px;flex-shrink:0}',
    '#nc-avatar{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:17px;flex-shrink:0}',
    '#nc-title{flex:1;min-width:0}',
    '#nc-title strong{display:block;font-size:16px;font-weight:600}',
    '#nc-title span{display:block;font-size:12.5px;opacity:.9}',
    '#nc-head-actions{display:flex;align-items:center;gap:4px}',
    '#nc-end{background:rgba(255,255,255,.18);color:#fff;border:0;border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;font-weight:500;cursor:pointer}',
    '#nc-end:hover{background:rgba(255,255,255,.28)}',
    '#nc-close{background:none;border:0;color:#fff;width:32px;height:32px;border-radius:50%;font-size:22px;cursor:pointer;line-height:1;display:flex;align-items:center;justify-content:center}',
    '#nc-close:hover{background:rgba(255,255,255,.18)}',

    /* message area */
    '#nc-body{flex:1;min-height:0;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;background:#f4f8fb;scroll-behavior:smooth}',
    '.nc-msg{max-width:82%;padding:10px 14px;border-radius:16px;word-wrap:break-word;white-space:pre-line;animation:nc-fade .2s ease}',
    '@keyframes nc-fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
    '.nc-bot{background:#fff;color:#1c2b39;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 1px 3px rgba(15,35,60,.08)}',
    '.nc-user{background:' + CONFIG.color + ';color:#fff;align-self:flex-end;border-bottom-right-radius:4px}',
    '.nc-typing{align-self:flex-start;background:#fff;border-radius:16px;border-bottom-left-radius:4px;padding:12px 14px;display:flex;gap:4px;box-shadow:0 1px 3px rgba(15,35,60,.08)}',
    '.nc-typing i{width:7px;height:7px;border-radius:50%;background:#9bb3c6;display:block;animation:nc-bounce 1.2s infinite ease-in-out}',
    '.nc-typing i:nth-child(2){animation-delay:.15s}',
    '.nc-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes nc-bounce{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-4px);opacity:1}}',
    '.nc-err{align-self:flex-start;background:#fdecec;color:#a4261d;border-radius:10px;padding:8px 12px;font-size:13.5px;max-width:90%}',

    /* controls */
    '#nc-controls{flex-shrink:0;max-height:48%;overflow-y:auto;padding:12px;border-top:1px solid #e3ebf2;background:#fff;display:flex;flex-direction:column;gap:8px}',
    '.nc-opt{text-align:left;padding:10px 14px;border:1.5px solid #d6e4ee;border-radius:12px;background:#fff;cursor:pointer;font:inherit;color:#1c2b39;transition:all .15s ease}',
    '.nc-opt:hover,.nc-opt:focus-visible{border-color:' + CONFIG.color + ';background:' + CONFIG.colorTint + ';color:' + CONFIG.colorDark + ';outline:none}',
    '.nc-row{display:flex;gap:8px;align-items:center}',
    '.nc-input{flex:1;padding:11px 16px;border:1.5px solid #d6e4ee;border-radius:999px;font:inherit;min-width:0;background:#fff;color:#1c2b39}',
    '.nc-input::placeholder{color:#8aa0b2}',
    '.nc-input:focus{outline:none;border-color:' + CONFIG.color + ';box-shadow:0 0 0 3px ' + CONFIG.colorTint + '}',
    '.nc-send{background:' + CONFIG.color + ';color:#fff;border:0;border-radius:999px;padding:11px 20px;font:inherit;font-weight:600;cursor:pointer;flex-shrink:0;transition:background .15s ease}',
    '.nc-send:hover{background:' + CONFIG.colorDark + '}',
    '.nc-send:focus-visible{outline:3px solid ' + CONFIG.colorTint + ';outline-offset:2px}',
    '.nc-skip{align-self:center;background:none;border:0;color:' + CONFIG.color + ';font:inherit;font-size:14px;font-weight:500;cursor:pointer;padding:4px 8px}',
    '.nc-skip:hover{text-decoration:underline}',

    /* small screens */
    '@media (max-width:480px){#nc-panel{right:10px;left:10px;width:auto;max-width:none;bottom:86px;height:calc(100vh - 110px)}#nc-btn{right:14px;bottom:14px}}'
  ].join('');

  var btn, panel, body, controls, started = false;

  function build() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    btn = document.createElement('button');
    btn.id = 'nc-btn';
    btn.setAttribute('aria-label', 'Open live chat');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 4V5a1 1 0 0 1 1-1z"/></svg>';

    panel = document.createElement('div');
    panel.id = 'nc-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'NetCon live chat');
    panel.innerHTML =
      '<div id="nc-head">' +
        '<div id="nc-avatar" aria-hidden="true">N</div>' +
        '<div id="nc-title"><strong>NetCon Assistant</strong><span>Network solutions for your business</span></div>' +
        '<div id="nc-head-actions">' +
          '<button id="nc-end" type="button" aria-label="End chat">End chat</button>' +
          '<button id="nc-close" type="button" aria-label="Close chat">&times;</button>' +
        '</div>' +
      '</div>';

    body = document.createElement('div');
    body.id = 'nc-body';
    controls = document.createElement('div');
    controls.id = 'nc-controls';
    panel.appendChild(body);
    panel.appendChild(controls);

    document.body.appendChild(btn);
    document.body.appendChild(panel);

    btn.addEventListener('click', toggle);
    panel.querySelector('#nc-close').addEventListener('click', toggle);
    panel.querySelector('#nc-end').addEventListener('click', endChat);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) toggle();
    });
  }

  function toggle() {
    var open = panel.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    if (open && !started) {
      started = true;
      start();
    }
    if (open) setTimeout(function () { var i = panel.querySelector('.nc-input'); if (i) i.focus(); }, 50);
  }

  function scrollDown() {
    body.scrollTop = body.scrollHeight;
  }

  function addMsg(who, text) {
    var div = document.createElement('div');
    div.className = 'nc-msg ' + (who === 'user' ? 'nc-user' : 'nc-bot');
    div.textContent = text;
    body.appendChild(div);
    scrollDown();
  }

  function addError(text) {
    var div = document.createElement('div');
    div.className = 'nc-err';
    div.textContent = text;
    body.appendChild(div);
    scrollDown();
  }

  function showTyping() {
    var t = document.createElement('div');
    t.className = 'nc-typing';
    t.id = 'nc-typing';
    t.setAttribute('aria-label', 'NetCon is typing');
    t.innerHTML = '<i></i><i></i><i></i>';
    body.appendChild(t);
    scrollDown();
  }

  function hideTyping() {
    var t = document.getElementById('nc-typing');
    if (t) t.parentNode.removeChild(t);
  }

  function start() {
    if (state.ended) { showEnded(); return; }
    if (state.completed) {
      addMsg('bot', THANKS);
      return;
    }
    if (state.step > 0) addMsg('bot', "Welcome back! Let's pick up where we left off.");
    ask();
  }

  function ask() {
    controls.innerHTML = '';
    if (state.step >= STEPS.length) { finish(); return; }
    var s = STEPS[state.step];
    showTyping();
    pending = setTimeout(function () {
      hideTyping();
      addMsg('bot', s.prompt);
      renderControls(s);
    }, 600);
  }

  function renderControls(s) {
    controls.innerHTML = '';
    if (s.type === 'choice') {
      s.options.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'nc-opt';
        b.textContent = opt;
        b.addEventListener('click', function () { answer(s, opt); });
        controls.appendChild(b);
      });
      return;
    }

    var row = document.createElement('div');
    row.className = 'nc-row';
    var input = document.createElement('input');
    input.className = 'nc-input';
    input.type = s.inputType || 'text';
    input.placeholder = s.optional ? 'Type here (optional)' : 'Type your answer…';
    input.autocomplete = s.inputType === 'email' ? 'email' : (s.inputType === 'tel' ? 'tel' : 'off');
    input.setAttribute('aria-label', s.prompt);

    var sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'nc-send';
    sendBtn.textContent = 'Send';

    function submit() {
      var v = input.value.trim();
      if (!v && !s.optional) { addError('Please type an answer to continue.'); return; }
      if (v && s.validate) {
        var r = s.validate(v);
        if (r !== true) { addError(r); return; }
      }
      answer(s, v);
    }

    sendBtn.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    row.appendChild(input);
    row.appendChild(sendBtn);
    controls.appendChild(row);

    if (s.optional) {
      var skip = document.createElement('button');
      skip.type = 'button';
      skip.className = 'nc-skip';
      skip.textContent = 'Skip this question';
      skip.addEventListener('click', function () { answer(s, ''); });
      controls.appendChild(skip);
    }
    input.focus();
  }

  function answer(s, value) {
    state.answers[s.key] = value;
    addMsg('user', value || 'Skipped');
    state.step += 1;
    save();
    controls.innerHTML = '';
    if (s.onAnswered) s.onAnswered();
    ask();
  }

  function finish() {
    if (state.completed || sending) return;
    sending = true;
    controls.innerHTML = '';
    showTyping();
    send('complete').then(function () {
      sending = false;
      hideTyping();
      addMsg('bot', THANKS);
    }).catch(function (err) {
      sending = false;
      hideTyping();
      console.error('NetCon chat: submission failed.', err);
      addError("Sorry, we couldn't send your enquiry: " + err.message);
      var retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'nc-send';
      retry.textContent = 'Try again';
      retry.addEventListener('click', function () { controls.innerHTML = ''; finish(); });
      controls.appendChild(retry);
    });
  }

  /* ---------- END CHAT ---------- */
  function endChat() {
    if (!window.confirm('End this chat? Any details you have already shared have been saved.')) return;
    clearTimeout(pending);
    sending = false;
    state.ended = true;
    save();
    showEnded();
  }

  function showEnded() {
    body.innerHTML = '';
    controls.innerHTML = '';
    addMsg('bot', 'This chat has ended. Thank you for contacting NetCon.');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'nc-send';
    b.textContent = 'Start a new chat';
    b.addEventListener('click', restartChat);
    controls.appendChild(b);
  }

  function restartChat() {
    clearTimeout(pending);
    state = freshState();
    save();
    body.innerHTML = '';
    controls.innerHTML = '';
    ask();
  }

  /* ---------- INIT (after page is ready, so it never blocks rendering) ---------- */
  function init() { build(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
