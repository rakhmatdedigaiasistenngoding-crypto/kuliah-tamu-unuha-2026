(function (global) {
  'use strict';

  /**
   * Komponen tampilan 5 Polling Pra-Acara + input kondisional "Lainnya" + grafik peringkat.
   */
  function renderPolls({ container, topics, pollData, core, onVote, onNotify }) {
    if (!container) return;
    const esc = core.escapeHtml;

    container.innerHTML = topics.map((topic) => {
      const state = pollData[topic.id] || { respondents: 0, counts: {}, other_texts: {} };
      const ranked = core.rankPollOptions(topic.options, state.counts, state.respondents);
      const otherRanked = core.rankOtherTexts(state.other_texts, 5);
      const inputType = topic.type === 'multi' ? 'checkbox' : 'radio';

      const inputsHtml = topic.options.map((opt) => `
        <label class="poll-choice">
          <input type="${inputType}" name="poll_${esc(topic.id)}" value="${esc(opt)}" data-poll-opt="${esc(topic.id)}">
          <span>${esc(opt)}</span>
        </label>
      `).join('');

      const otherWrapHtml = topic.allowOther
        ? `<div class="poll-other-wrap" data-other-wrap="${esc(topic.id)}" hidden>
             <label for="other_${esc(topic.id)}">Tuliskan pilihan "Lainnya":</label>
             <input id="other_${esc(topic.id)}" type="text" class="input" maxlength="${core.MAX_OTHER_TEXT_LENGTH}" placeholder="${esc(topic.otherPlaceholder || 'Tuliskan lainnya...')}">
           </div>`
        : '';

      const barsHtml = ranked.map((row) => `
        <div class="rank-row">
          <div class="rank-head">
            <span class="rank-pos">#${row.rank}</span>
            <span class="rank-label">${esc(row.label)}</span>
            <span class="rank-val">${row.count} suara • ${row.percent}%</span>
          </div>
          <div class="rank-track"><div class="rank-fill ${row.rank === 1 ? 'is-top' : ''}" style="width:${row.percent}%"></div></div>
        </div>
      `).join('');

      const otherChipsHtml = otherRanked.length
        ? `<div class="other-chips-row"><strong class="muted">Disebutkan:</strong> ${otherRanked.map((item) => `<span class="pill pill-amber">${esc(item.label)} (${item.count})</span>`).join('')}</div>`
        : '';

      return `
        <article class="card poll-card" data-poll-card="${esc(topic.id)}">
          <div class="poll-card-head">
            <div>
              <span class="pill pill-crimson">Poll ${topic.number} • ${topic.type === 'multi' ? 'Bisa Pilih > 1' : 'Pilih 1'}</span>
              <h3>${esc(topic.title)}</h3>
              <p class="muted">${esc(topic.prompt)}</p>
            </div>
            <div class="poll-meta">
              <span class="pill pill-muted">${esc(topic.linkedSlide)}</span>
              <small>${Number(state.respondents || 0)} responden</small>
            </div>
          </div>
          <div class="poll-split">
            <form class="poll-form" data-poll-form="${esc(topic.id)}">
              <div class="poll-choices">${inputsHtml}</div>
              ${otherWrapHtml}
              <button type="submit" class="btn btn-primary btn-sm">Kirim Pilihan Poll ${topic.number}</button>
            </form>
            <div class="poll-results">
              <div class="poll-results-title">Peringkat Langsung</div>
              ${barsHtml}
              ${otherChipsHtml}
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('[data-poll-form]').forEach((form) => {
      const pollId = form.getAttribute('data-poll-form');
      const otherWrap = form.querySelector(`[data-other-wrap="${pollId}"]`);
      const otherInput = otherWrap ? otherWrap.querySelector('input[type="text"]') : null;

      if (otherWrap) {
        const syncOther = () => {
          const otherChk = Array.from(form.querySelectorAll('input[type="checkbox"], input[type="radio"]'))
            .find((el) => el.value === 'Lainnya');
          const show = Boolean(otherChk && otherChk.checked);
          otherWrap.hidden = !show;
          if (!show && otherInput) otherInput.value = '';
        };
        form.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach((el) => el.addEventListener('change', syncOther));
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const checked = Array.from(form.querySelectorAll('input[type="checkbox"]:checked, input[type="radio"]:checked')).map((el) => el.value);
        if (checked.length === 0) { onNotify('Pilih minimal 1 opsi sebelum mengirim.', 'error'); return; }
        const otherText = otherInput ? core.sanitizeOtherText(otherInput.value) : '';
        if (checked.includes('Lainnya') && !otherText) {
          onNotify('Mohon tuliskan isi pilihan "Lainnya" terlebih dahulu.', 'error');
          if (otherInput) otherInput.focus();
          return;
        }
        const btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        try {
          await onVote({ pollId, choices: checked, otherText });
        } finally {
          btn.disabled = false;
        }
      });
    });
  }

  const PollView = Object.freeze({ renderPolls });

  if (typeof module !== 'undefined' && module.exports) module.exports = PollView;
  if (global) {
    global.LecturePortal = global.LecturePortal || {};
    global.LecturePortal.PollView = PollView;
    global.UNUHA = global.UNUHA || {};
    global.UNUHA.PollView = PollView;
  }
})(typeof window !== 'undefined' ? window : null);
