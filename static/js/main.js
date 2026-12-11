'use strict';

/* ------------------------------------------------------------------ */
/* JSON syntax highlighting                                             */
/* ------------------------------------------------------------------ */
function highlight(json) {
  const escaped = json
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return escaped.replace(
    /("(\\u[\da-fA-F]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+\.?\d*(?:[eE][+-]?\d+)?)/g,
    (match) => {
      if (/^"/.test(match)) {
        return /:$/.test(match)
          ? `<span class="j-key">${match}</span>`
          : `<span class="j-str">${match}</span>`;
      }
      if (/true|false/.test(match)) return `<span class="j-bool">${match}</span>`;
      if (/null/.test(match))       return `<span class="j-null">${match}</span>`;
      return `<span class="j-num">${match}</span>`;
    }
  );
}

/* ------------------------------------------------------------------ */
/* Try-it panel                                                         */
/* ------------------------------------------------------------------ */
const sendBtn      = document.getElementById('send-btn');
const requestBody  = document.getElementById('request-body');
const responseOut  = document.getElementById('response-output');
const statusCode   = document.getElementById('status-code');
const statusTime   = document.getElementById('status-time');
const dot          = document.getElementById('status-dot');

sendBtn.addEventListener('click', async () => {
  let payload;
  try {
    payload = JSON.parse(requestBody.value);
  } catch {
    responseOut.innerHTML = '<span style="color:var(--red)">Invalid JSON in request body.</span>';
    statusCode.textContent = '';
    statusTime.textContent = '';
    return;
  }

  sendBtn.disabled = true;
  responseOut.innerHTML = '<span style="color:var(--muted)">Sending…</span>';
  statusCode.textContent = '';
  statusTime.textContent = '';
  dot.classList.remove('active');

  const t0 = performance.now();

  try {
    const res = await fetch('/api/view/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const ms   = Math.round(performance.now() - t0);
    const text = await res.text();

    let pretty;
    try {
      pretty = highlight(JSON.stringify(JSON.parse(text), null, 2));
    } catch {
      pretty = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    responseOut.innerHTML = pretty;
    statusCode.textContent = res.status;
    statusCode.className   = 'status-code ' + (res.ok ? 'ok' : 'err');
    statusTime.textContent = `${ms} ms`;
    dot.classList.add('active');
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    responseOut.innerHTML  = `<span style="color:var(--red)">${err.message}</span>`;
    statusCode.textContent = 'error';
    statusCode.className   = 'status-code err';
    statusTime.textContent = `${ms} ms`;
  } finally {
    sendBtn.disabled = false;
  }
});

/* ------------------------------------------------------------------ */
/* Keyboard shortcut: Ctrl/Cmd + Enter to send                         */
/* ------------------------------------------------------------------ */
requestBody.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    sendBtn.click();
  }
});
