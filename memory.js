
// This code is the intellectual property of Daniel Stephen Herr.

var interval = 1000;

function resize() {
  chrome.app.window.current().innerBounds.width = document.body.offsetWidth;
  chrome.app.window.current().innerBounds.height = document.body.offsetHeight;
}

window.addEventListener("load", resize);
window.addEventListener("resize", resize);

function settings() {
  chrome.storage.sync.get({
    memoryinterval: 1, memorytextcolor: "#000000", memorybackground: "#ffffff", memorysize: 20
  }, function(items) {
    interval = items.memoryinterval * 1000;
    document.body.style.backgroundColor = items.memorybackground;
    document.body.style.color = items.memorytextcolor;
    document.body.style.fontSize = items.memorysize + "px";
    resize();
}) }

chrome.storage.onChanged.addListener(settings);
window.addEventListener("load", settings);

window.addEventListener("load", function memoryinfo() {
  chrome.system.memory.getInfo(function(info) {
    document.querySelector("div").textContent = (Math.round(info.availableCapacity / 1024 / 1024)) / 1000;
    resize()
  });
  setTimeout(memoryinfo, interval);
});