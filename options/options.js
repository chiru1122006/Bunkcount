// options.js — Amrita Attendance Intelligence Settings
(function () {
  'use strict';

  var checkboxes = document.querySelectorAll('input[type=checkbox]');
  var thresholdOptions = document.querySelectorAll('.threshold-option');

  // Load saved thresholds
  chrome.storage.sync.get({ thresholds: [75, 80, 85, 90] }, function (data) {
    checkboxes.forEach(function (cb) {
      var val = parseInt(cb.value);
      cb.checked = data.thresholds.includes(val);
      // Update active state
      var option = cb.closest('.threshold-option');
      if (option) {
        option.classList.toggle('active', cb.checked);
      }
    });
  });

  // Toggle active class on change
  checkboxes.forEach(function (cb) {
    cb.addEventListener('change', function () {
      var option = cb.closest('.threshold-option');
      if (option) {
        option.classList.toggle('active', cb.checked);
      }
    });
  });

  // Save handler
  document.getElementById('save').addEventListener('click', function () {
    var thresholds = Array.from(checkboxes)
      .filter(function (cb) { return cb.checked; })
      .map(function (cb) { return parseInt(cb.value); })
      .sort(function (a, b) { return a - b; });

    if (thresholds.length === 0) {
      showToast('⚠️ Select at least one threshold!', true);
      return;
    }

    chrome.storage.sync.set({ thresholds: thresholds }, function () {
      showToast('✅ Settings saved successfully!', false);
    });
  });

  function showToast(message, isError) {
    var toast = document.getElementById('toast');
    toast.innerHTML = '<span>' + message + '</span>';
    if (isError) {
      toast.style.background = '#dc2626';
    } else {
      toast.style.background = '#111827';
    }
    toast.classList.add('show');
    setTimeout(function () {
      toast.classList.remove('show');
    }, 2500);
  }
})();
