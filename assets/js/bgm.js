(function () {
  var preferenceKey = "site-bgm-enabled";
  var positionKey = "site-bgm-position";
  var enabled = false;
  var position = 0;

  var audio = document.createElement("audio");
  audio.id = "site-bgm";
  audio.src = new URL("../audio/houmi-we-loaded.mp3", document.currentScript.src).href;
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.35;

  var button = document.createElement("button");
  button.type = "button";
  button.className = "bgm-toggle";
  button.setAttribute("aria-label", "Background music: HOUMI — We Loaded");
  button.setAttribute("aria-controls", audio.id);
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M11 5 6 9H3v6h3l5 4V5Z"/>' +
    '<g class="bgm-icon-on"><path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/></g>' +
    '<path class="bgm-icon-off" d="m16 9 6 6m0-6-6 6"/>' +
    '</svg><span class="bgm-label"></span>';
  var label = button.querySelector(".bgm-label");

  function render() {
    var playing = !audio.paused && !audio.error;
    button.setAttribute("aria-pressed", String(playing));
    label.textContent = playing ? "Music on" : "Music off";
    button.title = (playing ? "Pause" : "Play") + " background music: HOUMI — We Loaded";
    if (audio.error) {
      label.textContent = "Music unavailable";
      button.title = "Could not load background music. Click to retry.";
    }
  }

  function savePreference(value) {
    enabled = value;
    try {
      localStorage.setItem(preferenceKey, String(enabled));
    } catch (error) {}
  }

  function savePosition() {
    if (audio.readyState === 0) return;
    position = audio.currentTime;
    try {
      sessionStorage.setItem(positionKey, String(position));
    } catch (error) {}
  }

  function restorePosition() {
    audio.currentTime = position % audio.duration;
  }

  function play() {
    if (audio.error) audio.load();
    audio.play().catch(function () {
      render();
    });
  }

  function restore() {
    try {
      enabled = localStorage.getItem(preferenceKey) === "true";
    } catch (error) {}
    try {
      position = Number(sessionStorage.getItem(positionKey)) || 0;
    } catch (error) {}
    if (audio.readyState >= 1) restorePosition();
    if (enabled) play();
    else audio.pause();
    render();
  }

  button.addEventListener("click", function () {
    if (audio.paused) {
      savePreference(true);
      play();
    } else {
      savePreference(false);
      audio.pause();
      savePosition();
    }
  });
  audio.addEventListener("loadedmetadata", restorePosition);
  audio.addEventListener("play", render);
  audio.addEventListener("pause", render);
  audio.addEventListener("error", render);
  window.addEventListener("pagehide", function () {
    savePosition();
    audio.pause();
  });
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) restore();
  });

  document.body.appendChild(audio);
  document.body.appendChild(button);
  restore();
})();
