(function (global) {
  'use strict';

  /**
   * Komponen tampilan Papan Q&A Publik & Antrean Moderasi Operator (order_no + Balas Email).
   */
  function renderPublicQuestions({ container, questions, filter, core }) {
    if (!container) return;
    const esc = core.escapeHtml;
    const filtered = core.filterPublicQuestions(questions, filter);
    if (!filtered.length) {
      container.innerHTML = '<div class="empty-state">Belum ada pertanyaan pada filter ini.</div>';
      return;
    }
    container.innerHTML = filtered.map((q) => `
      <article class="card qa-card ${q.status === 'ANSWERED' ? 'is-answered' : ''}">
        <div class="qa-card-top">
          ${q.order_no > 0 ? `<span class="order-badge ${q.status === 'ANSWERED' ? 'is-done' : ''}">No. ${q.order_no}</span>` : ''}
          <span class="pill ${q.status === 'ANSWERED' ? 'pill-emerald' : 'pill-crimson'}">${q.status === 'ANSWERED' ? 'Sudah Terjawab' : 'Siap Dibahas'}</span>
          <span class="pill pill-muted">${esc(q.topik)}</span>
          <small class="muted">${esc(core.formatRelativeOrWib(q.timestamp))}</small>
        </div>
        <p class="qa-body">${esc(q.pertanyaan)}</p>
        <div class="qa-author"><strong>${esc(q.nama)}</strong>${q.prodi ? ` • <span class="muted">${esc(q.prodi)}</span>` : ''}</div>
        ${q.jawaban ? `<div class="qa-answer-box"><strong>Jawaban Narasumber:</strong><p>${esc(q.jawaban)}</p></div>` : ''}
      </article>
    `).join('');
  }

  function renderModeratorQueue({ listEl, questions, activeReplyId, core, onToggleReply, onAction, onSubmitReply }) {
    if (!listEl) return;
    const esc = core.escapeHtml;
    if (!questions.length) {
      listEl.innerHTML = '<div class="empty-state">Belum ada pertanyaan masuk.</div>';
      return;
    }
    const nextSuggestedNo = core.getNextOrderNo(questions);

    listEl.innerHTML = questions.map((q) => {
      const badgeClass =
        q.status === 'ANSWERED' ? 'pill-emerald' :
        q.status === 'APPROVED' ? 'pill-crimson' :
        q.status === 'HIDDEN' ? 'pill-rose' : 'pill-amber';
      const isReplying = activeReplyId === q.id;
      const isApproved = q.status === 'APPROVED';
      const isAnswered = q.status === 'ANSWERED';
      const orderVal = q.order_no > 0 ? q.order_no : nextSuggestedNo;
      return `
        <div class="mod-item" data-mod-item="${esc(q.id)}">
          <div class="mod-item-head">
            ${q.order_no > 0 ? `<span class="order-badge ${q.status === 'ANSWERED' ? 'is-done' : ''}">No. ${q.order_no}</span>` : ''}
            <span class="pill ${badgeClass}">${esc(q.status)}</span>
            <strong>${esc(q.nama)}</strong>
            ${q.prodi ? `<small class="muted">(${esc(q.prodi)})</small>` : ''}
            ${q.has_email ? `<span class="pill pill-muted">Email privat: ${esc(q.email_masked || 'tersedia')}</span>` : ''}
            ${q.email_sent_at ? '<span class="pill pill-emerald">Email terkirim</span>' : ''}
          </div>
          <p class="mod-question">${esc(q.pertanyaan)}</p>
          ${q.jawaban ? `<div class="mod-saved-answer"><strong>Jawaban tersimpan:</strong> ${esc(q.jawaban)}</div>` : ''}
          <div class="mod-controls-row">
            <label class="mod-order-group">
              <span>No. Urut:</span>
              <input type="number" min="1" max="999" class="input mod-order-input" data-order-input="${esc(q.id)}" value="${orderVal}">
            </label>
            <div class="mod-actions">
              <button type="button" class="btn btn-sm btn-primary" data-mod-op="APPROVE" data-mod-id="${esc(q.id)}" data-saved-order="${orderVal}" data-is-approved="${isApproved ? '1' : '0'}"${isApproved ? ' disabled' : ''}>${isApproved ? 'Sudah Disetujui' : 'Setujui / Simpan No.'}</button>
              <button type="button" class="btn btn-sm btn-emerald" data-mod-op="MARK_ANSWERED" data-mod-id="${esc(q.id)}"${isAnswered ? ' disabled' : ''}>${isAnswered ? 'Sudah Dijawab' : 'Tandai Dijawab'}</button>
              <button type="button" class="btn btn-sm btn-sky" data-mod-op="TOGGLE_REPLY" data-mod-id="${esc(q.id)}">Balas</button>
              <button type="button" class="btn btn-sm btn-ghost-danger" data-mod-op="HIDE" data-mod-id="${esc(q.id)}">Sembunyikan</button>
            </div>
          </div>
          ${isReplying ? `
            <form class="mod-reply-form" data-reply-form="${esc(q.id)}">
              <textarea class="input" rows="3" placeholder="Tulis jawaban yang akan tampil di website..." required>${esc(q.jawaban || '')}</textarea>
              ${q.has_email
                ? `<label class="checkbox-inline"><input type="checkbox" name="sendEmail" ${q.email_sent_at ? '' : 'checked'}><span>Kirim juga salinan jawaban ke email penanya (${esc(q.email_masked)})</span></label>`
                : '<small class="muted">Penanya tidak mencantumkan email — jawaban tampil di papan Q&amp;A web.</small>'}
              <div class="mod-reply-btns">
                <button type="submit" class="btn btn-primary btn-sm">Simpan &amp; Kirim Balasan</button>
                <button type="button" class="btn btn-ghost btn-sm" data-mod-op="CANCEL_REPLY">Batal</button>
              </div>
            </form>
          ` : ''}
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-order-input]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const id = inp.getAttribute('data-order-input');
        const approveBtn = listEl.querySelector(`[data-mod-op="APPROVE"][data-mod-id="${id}"]`);
        if (!approveBtn || approveBtn.getAttribute('data-is-approved') !== '1') return;
        const saved = core.normalizeOrderNo(approveBtn.getAttribute('data-saved-order'));
        const cur = core.normalizeOrderNo(inp.value);
        if (cur > 0 && cur !== saved) {
          approveBtn.disabled = false;
          approveBtn.textContent = 'Simpan No. Urut';
        } else {
          approveBtn.disabled = true;
          approveBtn.textContent = 'Sudah Disetujui';
        }
      });
    });

    listEl.querySelectorAll('[data-mod-op]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const op = btn.getAttribute('data-mod-op');
        const id = btn.getAttribute('data-mod-id');
        if (op === 'TOGGLE_REPLY') { onToggleReply(id); return; }
        if (op === 'CANCEL_REPLY') { onToggleReply(''); return; }
        const orderInput = listEl.querySelector(`[data-order-input="${id}"]`);
        const orderNo = orderInput ? core.normalizeOrderNo(orderInput.value) : 0;
        const wasDisabled = btn.disabled;
        btn.disabled = true;
        try {
          await onAction(op === 'APPROVE' ? { id, op, order_no: orderNo } : { id, op });
        } finally {
          if (btn.isConnected && !wasDisabled) btn.disabled = false;
        }
      });
    });

    listEl.querySelectorAll('[data-reply-form]').forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = form.getAttribute('data-reply-form');
        const jawaban = form.querySelector('textarea').value.trim();
        const emailChk = form.querySelector('input[name="sendEmail"]');
        const sendEmail = emailChk ? emailChk.checked : false;
        const orderInput = listEl.querySelector(`[data-order-input="${id}"]`);
        const orderNo = orderInput ? core.normalizeOrderNo(orderInput.value) : 0;
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          await onSubmitReply({ id, op: 'ANSWER', jawaban, order_no: orderNo, send_email: sendEmail });
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  const QaView = Object.freeze({ renderPublicQuestions, renderModeratorQueue });

  if (typeof module !== 'undefined' && module.exports) module.exports = QaView;
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.QaView = QaView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.QaView = QaView;
  }
})(typeof window !== 'undefined' ? window : null);
