
async function launch(url) {
	let id = url.split("/")[0]
	let options = window_styles[id] || window_styles.default
	return chrome.app.window.create("/" + url + ".html", Object.assign(options, { id }))
}

document.addEventListener("click", function({ target }) {
	if(target.nodeName == "A" && target.target == "") {
		launch(target.getAttribute("href"))
} })