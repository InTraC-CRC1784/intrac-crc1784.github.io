---
layout: page
title: "Data analysis consulting"
description: "Request consulting, mentoring or analysis support from the InTraC data analysis team."
permalink: /consulting/
nav_order: 7
---

<div class="consulting-intro">
  <p>Use this form to request consulting, mentoring or analysis support. Your request is tracked as a ticket so that we can route it to the right person and keep you informed.</p>
  <ol class="consulting-steps">
    <li>Describe your project and the question you want to discuss.</li>
    <li>We review the request and assign a responsible analyst.</li>
    <li>You receive a reply with a proposed meeting and next steps.</li>
  </ol>
</div>

{% if site.consulting_worker_url == nil or site.consulting_worker_url == '' %}
{% include callout.html type="warning" title="Preview mode" content="The form is not connected to the ticket system yet. Submissions are validated but not sent." %}
{% endif %}

<form id="consulting-form" class="consulting-form" data-endpoint="{{ site.consulting_worker_url | escape }}" novalidate>

  <div class="form-hp" aria-hidden="true">
    <label for="website">Website</label>
    <input type="text" id="website" name="website" tabindex="-1" autocomplete="off" />
  </div>

  <fieldset class="form-section">
    <legend>Contact</legend>
    <div class="form-grid form-grid--two">
      <div class="field">
        <label for="name">Name <span class="req" aria-hidden="true">*</span></label>
        <input type="text" id="name" name="name" required minlength="2" maxlength="120" autocomplete="name" aria-describedby="name-error" />
        <p class="field__error" id="name-error" data-error-for="name" hidden></p>
      </div>
      <div class="field">
        <label for="email">Email <span class="req" aria-hidden="true">*</span></label>
        <input type="email" id="email" name="email" required maxlength="200" autocomplete="email" aria-describedby="email-error" />
        <p class="field__error" id="email-error" data-error-for="email" hidden></p>
      </div>
    </div>
  </fieldset>

  <fieldset class="form-section">
    <legend>Project</legend>
    <div class="form-grid form-grid--two">
      <div class="field field--full">
        <label for="project">InTraC project <span class="req" aria-hidden="true">*</span></label>
        <select id="project" name="project" required aria-describedby="project-error">
          <option value="">Select a project</option>
          {% assign parts = "A,B" | split: "," %}
          {% for part in parts %}
          <optgroup label="Part {{ part }}">
            {% assign part_projects = site.data.projects | where: "part", part %}
            {% for project in part_projects %}
            <option value="{{ project.code }}">{{ project.code }} — {{ project.title | escape }}</option>
            {% endfor %}
          </optgroup>
          {% endfor %}
          <option value="other">Other / not listed</option>
        </select>
        <p class="field__error" id="project-error" data-error-for="project" hidden></p>
      </div>
      <div class="field field--full">
        <label for="pis">Principal investigators involved <span class="optional">(optional)</span></label>
        <input type="text" id="pis" name="pis" maxlength="300" aria-describedby="pis-help pis-error" />
        <p class="field__help" id="pis-help">Names of the PIs who should be involved in the request.</p>
        <p class="field__error" id="pis-error" data-error-for="pis" hidden></p>
      </div>
    </div>
  </fieldset>

  <fieldset class="form-section">
    <legend>Your request</legend>
    <div class="form-grid">
      <div class="field field--full">
        <span class="field__label" id="modalities-label">Data modality <span class="req" aria-hidden="true">*</span></span>
        <div class="checkbox-grid" role="group" aria-labelledby="modalities-label" aria-describedby="modalities-error">
          <label class="checkbox"><input type="checkbox" name="modalities" value="scrna-seq" /> <span>scRNA-seq</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="bulk-rna-seq" /> <span>Bulk RNA-seq</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="spatial" /> <span>Spatial transcriptomics</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="proteomics" /> <span>Proteomics</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="flow-cytometry" /> <span>Flow cytometry</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="imaging" /> <span>Imaging</span></label>
          <label class="checkbox"><input type="checkbox" name="modalities" value="other" /> <span>Other</span></label>
        </div>
        <p class="field__error" id="modalities-error" data-error-for="modalities" hidden></p>
      </div>

      <div class="field field--full">
        <label for="platform">Analysis platform <span class="req" aria-hidden="true">*</span></label>
        <select id="platform" name="platform" required aria-describedby="platform-error">
          <option value="">Select a platform</option>
          <option value="intrac-kb">InTraC Knowledge Base</option>
          <option value="core-hpc">CORE HPC cluster</option>
          <option value="lrz">LRZ infrastructure</option>
          <option value="local">Local or own infrastructure</option>
          <option value="unsure">Not sure yet</option>
        </select>
        <p class="field__error" id="platform-error" data-error-for="platform" hidden></p>
      </div>

      <div class="field field--full">
        <label for="question">Research question or request <span class="req" aria-hidden="true">*</span></label>
        <textarea id="question" name="question" rows="7" required maxlength="2000" aria-describedby="question-help question-error"></textarea>
        <div class="field__meta">
          <p class="field__help" id="question-help">Describe the biological question, the data you have, and what you need. At least 3 words, maximum 150 words. <strong>Do not enter patient or health data.</strong></p>
          <p class="field__counter" id="question-counter" aria-live="polite">0 / 150 words</p>
        </div>
        <p class="field__error" id="question-error" data-error-for="question" hidden></p>
      </div>
    </div>
  </fieldset>

  <fieldset class="form-section">
    <legend>Meeting</legend>
    <div class="form-grid form-grid--two">
      <div class="field">
        <label for="availability">Availability <span class="req" aria-hidden="true">*</span></label>
        <select id="availability" name="availability" required aria-describedby="availability-error">
          <option value="">Select an option</option>
          <option value="asap">As soon as possible</option>
          <option value="1-month">Within one month</option>
          <option value="1-3-months">In one to three months</option>
          <option value="later">Later than three months</option>
        </select>
        <p class="field__error" id="availability-error" data-error-for="availability" hidden></p>
      </div>
      <div class="field">
        <label for="meeting">Preferred meeting location <span class="req" aria-hidden="true">*</span></label>
        <select id="meeting" name="meeting" required aria-describedby="meeting-error">
          <option value="">Select a location</option>
          <option value="online">Online</option>
          <option value="munich">Munich</option>
          <option value="mainz">Mainz</option>
          <option value="wuerzburg">Würzburg</option>
          <option value="berlin">Berlin</option>
        </select>
        <p class="field__error" id="meeting-error" data-error-for="meeting" hidden></p>
      </div>
    </div>
  </fieldset>

  <div class="field field--consent">
    <label class="checkbox">
      <input type="checkbox" id="consent" name="consent" required aria-describedby="consent-error" />
      <span>I agree that my request and contact details are stored in a private ticket so that the InTraC team can process it. See the <a href="{{ '/datenschutz/' | relative_url }}#en-4" target="_blank" rel="noopener">privacy notice</a>. <span class="req" aria-hidden="true">*</span></span>
    </label>
    <p class="field__error" id="consent-error" data-error-for="consent" hidden></p>
  </div>

  {% if site.turnstile_site_key and site.turnstile_site_key != '' %}
  <div class="cf-turnstile" data-sitekey="{{ site.turnstile_site_key | escape }}" data-action="consulting" data-theme="light"></div>
  {% endif %}

  <div class="form-actions">
    <button type="submit" class="btn btn--primary" id="consulting-submit">Send request</button>
    <p class="form-actions__note">We usually reply within five working days.</p>
  </div>

  <div class="form-status" id="form-status" role="status" aria-live="polite"></div>
</form>

<noscript>
  <p>This form requires JavaScript. Please contact the InTraC office if you cannot use it.</p>
</noscript>

{% if site.turnstile_site_key and site.turnstile_site_key != '' %}
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
{% endif %}
<script src="{{ '/assets/js/consulting-form.js' | relative_url }}" defer></script>
