
// This code is the intellectual property of Daniel Stephen Herr.

chrome.app.runtime.onLaunched.addListener(function() {
  chrome.app.window.create("memory.html", { id: "mmp", alwaysOnTop: true, frame: "none", resizable: false });
  chrome.app.window.create("processor.html", { id: "pmp", alwaysOnTop: true, frame: "none", resizable: false });
  //chrome.app.window.create("battery.html", { id: "bmp", alwaysOnTop: true, frame: "none", resizable: false });
});

chrome.runtime.onMessageExternal.addListener(function(message, sender, sendResponse) {
  if (message.installed) { sendResponse({ installed: true })}
  if (message.launch && sender.id == "gaodmenekccdomeicdoldgdpcemlgiag") {
    chrome.app.window.create("memory.html", { id: "mmp", alwaysOnTop: true, frame: "none", resizable: false });
  }
  else if (message.launch && sender.id == "ihfhbddglfpbodgoalhmljdneofejjnd") {
    chrome.app.window.create("processor.html", { id: "pmp", alwaysOnTop: true, frame: "none", resizable: false });
  }
  else if (message.launch && sender.id == "njhkhobggojihfgbkglokakkknahblmm") {
    chrome.app.window.create("battery.html", { id: "bmp", alwaysOnTop: true, frame: "none", resizable: false })
  }
  if (message.options && sender.id == "gaodmenekccdomeicdoldgdpcemlgiag") {
    chrome.storage.sync.set({
      memorytextcolor: message.textcolor,
      memorybackground: message.background,
      memoryinterval: message.interval,
      memorysize: message.size
  }) }
  else if (message.options && sender.id == "ihfhbddglfpbodgoalhmljdneofejjnd") {
    chrome.storage.sync.set({
      processortextcolor: message.textcolor,
      processorbackground: message.background,
      processorinterval: message.interval,
      processorsize: message.size
  }) }
  else if (message.options && sender.id == "njhkhobggojihfgbkglokakkknahblmm") {
    chrome.storage.sync.set({
      batterytextcolor: message.textcolor,
      batterybackground: message.background,
      batteryinterval: message.interval,
      batterysize: message.size
}) } });

chrome.runtime.onInstalled.addListener(function() {
  chrome.contextMenus.create({ id: "memory", title: "Memory Options", contexts: ["launcher"]});
  chrome.contextMenus.create({ id: "processor", title: "Processor Options", contexts: ["launcher"]});
  //chrome.contextMenus.create({ id: "battery", title: "Battery Options", contexts: ["launcher"]});
});

chrome.contextMenus.onClicked.addListener(function(info) {
  if (info.menuItemId == "memory") {
    chrome.runtime.sendMessage("gaodmenekccdomeicdoldgdpcemlgiag", { options: true }, function(response) {
      if (response) {} else {
        window.open("https://chrome.google.com/webstore/detail/memory-monitor/gaodmenekccdomeicdoldgdpcemlgiag")
  } }) }
  else if (info.menuItemId == "battery") {
    chrome.runtime.sendMessage("njhkhobggojihfgbkglokakkknahblmm", { options: true }, function(response) {
      if (response) {} else {
        window.open("https://chrome.google.com/webstore/detail/battery-monitor/njhkhobggojihfgbkglokakkknahblmm")
  } }) }
  else if (info.menuItemId == "processor") {
    chrome.runtime.sendMessage("ihfhbddglfpbodgoalhmljdneofejjnd", { options: true }, function(response) {
      if (response) {} else {
        window.open("https://chrome.google.com/webstore/detail/processor-monitor/ihfhbddglfpbodgoalhmljdneofejjnd")
} }) } });