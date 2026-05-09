"use strict"

async function refresh_meters(previous) {
	let memory = chrome.system.memory.getInfo()

	let { utilizations, timings } = await cpu(previous)
	if(Settings.CPU_primary_measure == "highest") {
		cpu_meter.value = Math.max(...utilizations)
	} else {
		cpu_meter.value = utilizations.reduce((sum, next) => sum + next) / utilizations.length
	}
	memory = await memory
	ram_meter.max = memory.capacity
	ram_meter.low = memory.capacity * 0.8
	ram_meter.high = memory.capacity * 0.9
	ram_meter.value = memory.capacity - memory.availableCapacity

	setTimeout(refresh_meters, Settings.graphical_interval * 1000, timings)
}

async function refresh_text(previous) {
	let memory = chrome.system.memory.getInfo()

	let { utilizations, timings } = await cpu(previous)
	if(Settings.CPU_primary_measure == "highest") {
		cpu_text.value = Math.round(Math.max(...utilizations))
	} else {
		cpu_text.value = Math.round(utilizations.reduce((sum, next) => sum + next) / utilizations.length)
	}
	memory = await memory
	ram_text.value = (memory.availableCapacity / units[Settings.RAM_measure_unit]).toFixed(1) + " " + Settings.RAM_measure_unit

	setTimeout(refresh_text, Settings.numeric_interval * 1000, timings)
}

refresh_meters()
refresh_text()

function refresh_battery(battery) {
	let level = Math.round(battery.level * 100)
	battery_text.value = level
	battery_meter.value = level
}
navigator.getBattery().then(function(battery) {
	refresh_battery(battery)
	battery.addEventListener("levelchange", ({ target }) => refresh_battery(target))
})

let styles = [
	"medium_light_panel_text_color",
	"medium_light_panel_background",
	"medium_dark_panel_text_color",
	"medium_dark_panel_background",
]
Settings.assigned.add(function(assigned) {
	for(let style of styles) {
		if(style in assigned) {
			document.body.style.setProperty("--" + style, assigned[style])
	} }
	if("graphical_interval" in assigned) {
		document.body.style.setProperty("--interval", assigned.graphical_interval + "s")
} })


let bounds = chrome.app.window.current().outerBounds

window.addEventListener("keydown", function(e) {
	const maxW = screen.availWidth
	const maxH = screen.availHeight

	const orig = {
		left: bounds.left,
		top: bounds.top,
		width: bounds.width,
		height: bounds.height
	}

	const anchoredRight = (orig.left + orig.width) >= maxW
	const anchoredBottom = (orig.top + orig.height) >= maxH


	let left = orig.left
	let top = orig.top
	let width = orig.width
	let height = orig.height

	switch(e.key) {

		case "ArrowUp":
			if(e.ctrlKey) {

				top = Math.max(0, top - 1)
			} else {


				if(anchoredBottom) {

					if(top > 0) {
						const newHeight = height + 1
						top = Math.max(0, maxH - newHeight)
						height = newHeight
					}
				} else {

					if(height > 1) height -= 1
				}
			}
			break

		case "ArrowDown":
			if(e.ctrlKey) {

				if(top + height < maxH) top += 1
			} else {


				if(anchoredBottom) {
					if(height > 1) {
						const newHeight = height - 1
						height = newHeight
						top = Math.max(0, maxH - newHeight)
					}
				} else {

					if(top + height < maxH) {
						height += 1
					} else if(top > 0) {

						const newHeight = height + 1
						top = Math.max(0, maxH - newHeight)
						height = newHeight
					}
				}
			}
			break


		case "ArrowLeft":
			if(e.ctrlKey) {

				left = Math.max(0, left - 1)
			} else {


				if(anchoredRight) {

					if(left > 0) {
						const newWidth = width + 1
						left = Math.max(0, maxW - newWidth)
						width = newWidth
					}
				} else {

					if(width > 1) width -= 1
				}
			}
			break

		case "ArrowRight":
			if(e.ctrlKey) {

				if(left + width < maxW) left += 1
			} else {


				if(anchoredRight) {
					if(width > 1) {
						const newWidth = width - 1
						width = newWidth
						left = Math.max(0, maxW - newWidth)
					}
				} else {

					if(left + width < maxW) {
						width += 1
					} else if(left > 0) {

						const newWidth = width + 1
						left = Math.max(0, maxW - newWidth)
						width = newWidth
					}
				}
			}
			break

		default:
			return
	}


	left = Math.max(0, Math.min(left, maxW - width))
	top = Math.max(0, Math.min(top, maxH - height))


	bounds.left = left
	bounds.top = top
	bounds.width = width
	bounds.height = height
})