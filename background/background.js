"use strict"

function notify_error(error) {
	chrome.notifications.create("error", {
		type: "basic",
		iconUrl: "/icon.png",
		title: "System Monitor Error",
		message: error,
		buttons: [{ title: "Get Support" }]
}) }
self.addEventListener("error", function({ message }) {
	notify_error(message)
})
self.addEventListener("unhandledrejection", function({ reason }) {
	notify_error(String(reason))
})

function launch(url) {
	if(url.startsWith("http")) {
		open(url)
	} else {
		let options = window_styles[url] || window_styles.default
		chrome.app.window.create("/" + url + "/" + url + ".html", Object.assign(options, { id: url }))
} }

chrome.app.runtime.onLaunched.addListener(function() {
	launch(Settings.default_view)
})

var pages = [ "Full", "Panel", "Settings", "Changelog" ]
chrome.runtime.onMessageExternal.addListener(function(message, sender, respond) {
  if(message == "launch") {
		launch(Settings.default_view)
		respond(true)
	} else if(pages.includes(message)) {
		launch(message)
		respond(true)
	} else {
		respond(false)
} })

chrome.runtime.onInstalled.addListener(async function(details) {
	if(details.reason == "update") {
		let version = chrome.runtime.getManifest().version.split(".").slice(0, 2).join(".")
		if(changelog[version]) {
			chrome.notifications.create("update", {
				type: "list",
				title: "System Monitor " + version + " Update",
				iconUrl: "/icon.png",
				message: "",
				buttons: [ { title: "Settings" }, { title: "Changelog" } ],
				items: changelog[version],
			})
		}
	}
	chrome.runtime.setUninstallURL("https://forms.DanielHerr.software/Uninstalled/System_Monitor")
	let contexts = [ "launcher" ]
	chrome.contextMenus.create({ id: "Full", title: "Full View", contexts })
	chrome.contextMenus.create({ id: "Panel", title: "Panel View", contexts })
	chrome.contextMenus.create({ id: "Settings", title: "Settings", contexts })
	if(! Theme.system) {
		chrome.contextMenus.create({ id: "theme", title: "Theme", contexts }, function() {
			chrome.contextMenus.create({ id: "light", title: "Light", parentId: "theme", type: "radio", contexts })
			chrome.contextMenus.create({ id: "dark", title: "Dark", parentId: "theme", type: "radio", contexts })
		})
	}
})

Settings.assigned.add(function(assigned) {
	if(Theme.system == false && assigned.theme) {
	  setTimeout(function() {
	    chrome.contextMenus.update(assigned.theme, { checked: true })
	  }, 1000)
} })

chrome.contextMenus.onClicked.addListener(function(info) {
	if(info.parentMenuItemId && info.checked != info.wasChecked) {
		chrome.storage.local.set({ theme: info.menuItemId })
	} else if(! info.parentMenuItemId) {
		launch(info.menuItemId)
	}
})

chrome.notifications.onClicked.addListener(function(notification) {
	var urls = {
		"update": "Changelog",
		"error": "https://danielherr.software/Support"
	}
	launch(urls[notification])
	chrome.notifications.clear(notification)
})
chrome.notifications.onButtonClicked.addListener(function(notification, button) {
	var urls = {
		"update": [ "Settings", "Changelog" ],
		"error": [ "https://danielherr.software/Support" ]
	}
	launch(urls[notification][button])
	chrome.notifications.clear(notification)
})