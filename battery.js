
// This code is the intellectual property of Daniel Stephen Herr.

var interval = 10000;

function resize() {
  chrome.app.window.current().innerBounds.width = document.body.offsetWidth;
  chrome.app.window.current().innerBounds.height = document.body.offsetHeight;
}

window.addEventListener("load", resize);
window.addEventListener("resize", resize);

function settings() {
  chrome.storage.sync.get({
    batteryinterval: 10, batterytextcolor: "#000000", batterybackground: "#ffffff", batterysize: 20
  }, function(items) {
    interval = items.batteryinterval * 1000;
    document.body.style.backgroundColor = items.batterybackground;
    document.body.style.color = items.batterytextcolor;
    document.body.style.fontSize = items.batterysize + "px";
    resize();
}) }

chrome.storage.onChanged.addListener(settings);
window.addEventListener("load", settings);

window.addEventListener("load", function battery() {
  navigator.getBattery().then(function(info) {
    document.querySelector("div").textContent = Math.round(info.level * 100);
  });
  setTimeout(battery, interval);
});