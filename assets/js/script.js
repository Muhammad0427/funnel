(function () {
  'use strict';

  document.getElementById('year').textContent = new Date().getFullYear();

  var form = document.getElementById('quiz-form');
  var steps = Array.prototype.slice.call(form.querySelectorAll('.quiz-step'));
  var progressFill = document.getElementById('quiz-progress-fill');
  var progressBar = document.getElementById('quiz-progress');
  var backBtn = document.getElementById('quiz-back');
  var nextBtn = document.getElementById('quiz-next');
  var submitBtn = document.getElementById('quiz-submit');
  var errorEl = document.getElementById('form-error');
  var quizCard = document.getElementById('quiz-card');
  var successPanel = document.getElementById('quiz-success');
  var successName = document.getElementById('success-name');

  var current = 0;
  var lastStep = steps.length - 1;

  function stepIsValid(index) {
    var step = steps[index];
    var required = Array.prototype.slice.call(step.querySelectorAll('[required]'));
    return required.every(function (field) {
      if (field.type === 'radio') {
        return step.querySelector('input[name="' + field.name + '"]:checked');
      }
      return field.checkValidity();
    });
  }

  function updateProgress() {
    var pct = Math.round(((current + 1) / steps.length) * 100);
    progressFill.style.width = pct + '%';
    progressBar.setAttribute('aria-valuenow', String(pct));
  }

  function updateNavButtons() {
    backBtn.hidden = current === 0;
    var onLastStep = current === lastStep;
    nextBtn.hidden = onLastStep;
    submitBtn.hidden = !onLastStep;
    nextBtn.disabled = !stepIsValid(current);
  }

  function goToStep(index) {
    steps[current].classList.remove('is-active');
    current = index;
    steps[current].classList.add('is-active');
    errorEl.hidden = true;
    updateProgress();
    updateNavButtons();
    var firstField = steps[current].querySelector('input');
    if (firstField) firstField.focus({ preventScroll: true });
    quizCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function tryAdvance() {
    if (!stepIsValid(current)) return;
    if (current < lastStep) {
      goToStep(current + 1);
    }
  }

  form.addEventListener('change', function (e) {
    updateNavButtons();
    if (e.target.type === 'radio' && current < lastStep) {
      window.setTimeout(tryAdvance, 250);
    }
  });

  form.addEventListener('input', updateNavButtons);

  nextBtn.addEventListener('click', tryAdvance);

  backBtn.addEventListener('click', function () {
    if (current > 0) goToStep(current - 1);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!stepIsValid(current)) {
      errorEl.textContent = 'Please complete the required fields before submitting.';
      errorEl.hidden = false;
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());

    // No backend is wired up yet: swap this block for a fetch() to your
    // CRM/webhook endpoint (e.g. HubSpot, Salesforce, Zapier) when ready.
    console.log('MedReview24 lead captured:', data);

    successName.textContent = data.full_name ? data.full_name.split(' ')[0] : 'there';
    form.hidden = true;
    successPanel.hidden = false;
  });

  updateProgress();
  updateNavButtons();

  var startLink = document.querySelector('[data-start-quiz]');
  if (startLink) {
    startLink.addEventListener('click', function () {
      window.setTimeout(function () {
        var firstInput = steps[0].querySelector('input');
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 400);
    });
  }
})();
