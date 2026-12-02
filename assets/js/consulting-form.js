(function () {
  'use strict';

  var form = document.getElementById('consulting-form');
  if (!form) return;

  var endpoint = (form.getAttribute('data-endpoint') || '').trim();
  var submitButton = document.getElementById('consulting-submit');
  var statusBox = document.getElementById('form-status');
  var question = document.getElementById('question');
  var counter = document.getElementById('question-counter');
  var maxWords = 150;
  var submitting = false;

  var modalityInputs = form.querySelectorAll('input[name="modalities"]');

  function wordCount(text) {
    var trimmed = (text || '').trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function updateCounter() {
    if (!question || !counter) return;
    var count = wordCount(question.value);
    counter.textContent = count + ' / ' + maxWords + ' words';
    var over = count > maxWords;
    counter.classList.toggle('is-over', over);
    question.classList.toggle('is-invalid', over);
  }

  function clearErrors() {
    form.querySelectorAll('[data-error-for]').forEach(function (node) {
      node.hidden = true;
      node.textContent = '';
    });
    form.querySelectorAll('.is-invalid').forEach(function (node) {
      node.classList.remove('is-invalid');
    });
  }

  function showError(field, message) {
    var errorNode = form.querySelector('[data-error-for="' + field + '"]');
    if (errorNode) {
      errorNode.textContent = message;
      errorNode.hidden = false;
    }
    if (field === 'modalities') {
      modalityInputs.forEach(function (input) { input.classList.add('is-invalid'); });
      return;
    }
    var input = form.elements[field];
    if (input && input.classList) input.classList.add('is-invalid');
  }

  function getModalities() {
    var values = [];
    modalityInputs.forEach(function (input) {
      if (input.checked) values.push(input.value);
    });
    return values;
  }

  function validate() {
    clearErrors();
    var errors = {};
    var values = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      project: form.elements.project.value,
      pis: form.elements.pis.value.trim(),
      modalities: getModalities(),
      platform: form.elements.platform.value,
      question: question.value.trim(),
      availability: form.elements.availability.value,
      meeting: form.elements.meeting.value,
      consent: form.elements.consent.checked,
      website: form.elements.website.value
    };

    if (values.name.length < 2) errors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Please enter a valid email address.';
    if (!values.project) errors.project = 'Please select a project.';
    if (values.modalities.length === 0) errors.modalities = 'Please select at least one data modality.';
    if (!values.platform) errors.platform = 'Please select an analysis platform.';
    if (wordCount(values.question) < 3) {
      errors.question = 'Please describe your request in at least three words.';
    } else if (wordCount(values.question) > maxWords) {
      errors.question = 'Please keep the request to ' + maxWords + ' words or fewer.';
    }
    if (!values.availability) errors.availability = 'Please select your availability.';
    if (!values.meeting) errors.meeting = 'Please select a meeting location.';
    if (!values.consent) errors.consent = 'Please agree to the storage of your request.';

    return { errors: errors, values: values };
  }

  function applyErrors(errors) {
    var fields = Object.keys(errors);
    fields.forEach(function (field) { showError(field, errors[field]); });
    if (fields.length > 0) {
      var first = form.querySelector('[data-error-for="' + fields[0] + '"]');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (form.elements[fields[0]] && form.elements[fields[0]].focus) {
        form.elements[fields[0]].focus({ preventScroll: true });
      }
    }
  }

  function setStatus(type, message) {
    if (!statusBox) return;
    statusBox.className = 'form-status' + (type ? ' form-status--' + type : '');
    statusBox.textContent = message || '';
  }

  function setBusy(busy) {
    submitting = busy;
    if (submitButton) {
      submitButton.disabled = busy;
      submitButton.textContent = busy ? 'Sending…' : 'Send request';
      submitButton.setAttribute('aria-busy', busy ? 'true' : 'false');
    }
  }

  function resetTurnstile() {
    if (window.turnstile && typeof window.turnstile.reset === 'function') {
      try { window.turnstile.reset(); } catch (error) { /* widget not rendered */ }
    }
  }

  function getTurnstileToken() {
    var input = form.querySelector('input[name="cf-turnstile-response"]');
    return input ? input.value : '';
  }

  var formBlocks = 'fieldset, .field, .form-actions, .cf-turnstile';

  // Replace the form with a confirmation box so the request cannot be sent twice.
  function showDone(type, title, message) {
    form.querySelectorAll(formBlocks).forEach(function (node) {
      node.hidden = true;
    });
    statusBox.className = 'form-status form-status--' + type + ' form-status--done';
    statusBox.textContent = '';

    var heading = document.createElement('p');
    heading.className = 'form-status__title';
    heading.textContent = title;
    statusBox.appendChild(heading);

    var text = document.createElement('p');
    text.textContent = message;
    statusBox.appendChild(text);

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'btn btn--secondary form-status__again';
    again.textContent = 'Submit another request';
    again.addEventListener('click', resetForm);
    statusBox.appendChild(again);

    statusBox.setAttribute('tabindex', '-1');
    statusBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    statusBox.focus({ preventScroll: true });
  }

  function resetForm() {
    form.reset();
    clearErrors();
    updateCounter();
    resetTurnstile();
    setStatus('', '');
    form.querySelectorAll(formBlocks).forEach(function (node) {
      node.hidden = false;
    });
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showSuccess(result) {
    showDone('success', 'Your request has been sent.', result.issue_number
      ? 'Your reference number is #' + result.issue_number + '. We will get back to you by email.'
      : 'We have received your request and will get back to you by email.');
  }

  question.addEventListener('input', updateCounter);
  updateCounter();

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (submitting) return;

    var result = validate();
    applyErrors(result.errors);
    if (Object.keys(result.errors).length > 0) {
      setStatus('error', 'Please check the highlighted fields.');
      return;
    }

    if (!endpoint) {
      showDone('info', 'Preview mode: request not sent',
        'Your entries are valid, but the form is not connected to the ticket system yet, so nothing was sent.');
      return;
    }

    var payload = {
      name: result.values.name,
      email: result.values.email,
      project: result.values.project,
      pis: result.values.pis,
      modalities: result.values.modalities,
      platform: result.values.platform,
      question: result.values.question,
      availability: result.values.availability,
      meeting: result.values.meeting,
      consent: result.values.consent,
      website: result.values.website,
      turnstile_token: getTurnstileToken()
    };

    setBusy(true);
    setStatus('info', 'Sending your request…');

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          return { status: response.status, body: body || {} };
        });
      })
      .then(function (response) {
        if (response.status === 201 || response.status === 200) {
          if (response.body.ok === false) throw new Error('Request was not accepted.');
          showSuccess(response.body);
          return;
        }
        if (response.body.fields) {
          applyErrors(response.body.fields);
          setStatus('error', 'Please check the highlighted fields.');
          return;
        }
        if (response.status === 429) {
          setStatus('error', 'Too many requests. Please wait a few minutes and try again.');
          return;
        }
        setStatus('error', response.body.error || 'Your request could not be sent. Please try again later.');
        resetTurnstile();
      })
      .catch(function () {
        setStatus('error', 'Your request could not be sent. Please check your connection and try again.');
        resetTurnstile();
      })
      .then(function () {
        setBusy(false);
      });
  });
})();
