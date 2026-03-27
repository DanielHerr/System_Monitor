
// This code is the intellectual property of Daniel Stephen Herr.

var interval = 1000;
var oldInfo = false;

function resize() {
  chrome.app.window.current().innerBounds.width = document.body.offsetWidth;
  chrome.app.window.current().innerBounds.height = document.body.offsetHeight;
}

window.addEventListener("load", resize);
window.addEventListener("resize", resize);

function settings() {
  chrome.storage.sync.get({
    processorinterval: 1, processortextcolor: "#000000", processorbackground: "#ffffff", processorsize: 20
  }, function(items) {
    interval = items.processorinterval * 1000;
    document.body.style.backgroundColor = items.processorbackground;
    document.body.style.color = items.processortextcolor;
    document.body.style.fontSize = items.processorsize + "px";
    resize();
}) }

chrome.storage.onChanged.addListener(settings);
window.addEventListener("load", settings);

window.addEventListener("load", function processorinfo() {
  chrome.system.cpu.getInfo(function(info) {
    var totalusage = 0;
    for (var number = 0; number < info.numOfProcessors; number++) {
      var usage = info.processors[number].usage;
      if (oldInfo != false) {
        var oldUsage = oldInfo.processors[number].usage;
        var user = (oldUsage.user - usage.user) / (oldUsage.total - usage.total) * 100;
        var kernel = (oldUsage.kernel - usage.kernel) / (oldUsage.total - usage.total) * 100;
        totalusage = totalusage + user + kernel;
      } else {
        var user = usage.user / usage.total * 100;
        var kernel = usage.kernel / usage.total * 100;
        totalusage = totalusage + user + kernel;
      }
    }
    oldInfo = info;
    document.querySelector("div").textContent = Math.round(totalusage / info.numOfProcessors);
    resize()
  });
  setTimeout(processorinfo, interval);
});