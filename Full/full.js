"use strict"

async function refresh_meters(previous) {
	let memory = chrome.system.memory.getInfo()

	let { utilizations, timings } = await cpu(previous)
	high_usage_meter.value = Math.max(...utilizations)
	average_usage_meter.value = utilizations.reduce((sum, next) => sum + next) / utilizations.length
	for(let index = utilizations.length; index < cores_usage.children.length; index++) {
		cores_usage.children[index].hidden = true
	}
	for(let index in utilizations) {
		cores_usage.children[index].children[0].value = Math.round(utilizations[index])
	}
	memory = await memory
	ram_usage_meter.max = memory.capacity
	ram_usage_meter.low = memory.capacity * 0.8
	ram_usage_meter.high = memory.capacity * 0.9
	ram_usage_meter.value = memory.capacity - memory.availableCapacity

	setTimeout(refresh_meters, Settings.graphical_interval * 1000, timings)
}

async function refresh_text(previous) {
	let memory = chrome.system.memory.getInfo()

	let { temperatures, utilizations, timings } = await cpu(previous)
	if(temperatures.length) {
		temperature.innerHTML = Math.max(...temperatures) + "&deg;C"
	}
	high_usage_text.value = Math.round(Math.max(...utilizations)) + " %"
	average_usage_text.value = Math.round(utilizations.reduce((sum, next) => sum + next) / utilizations.length) + " %"
	for(let index in utilizations) {
		cores_usage.children[index].children[1].value = Math.round(utilizations[index])
	}
	memory = await memory
	ram_capacity.value = (memory.capacity / units[Settings.RAM_measure_unit]).toFixed(3) + " " + Settings.RAM_measure_unit
	ram_available.value = (memory.availableCapacity / units[Settings.RAM_measure_unit]).toFixed(3) + " " + Settings.RAM_measure_unit

	setTimeout(refresh_text, Settings.numeric_interval * 1000, timings)
}

chrome.system.cpu.getInfo().then(function({ modelName, numOfProcessors, temperatures }) {

	core_count.value = numOfProcessors
	cpu_model.value = simplify_model_name(modelName)
	
	if(temperatures.length == 0) {
		temperature.parentElement.hidden = true
	}
	let firstcore = cores_usage.querySelector("meter")
	for(let c = 1; c < numOfProcessors; c++) {
		let group = document.createElement("li")
		group.appendChild(firstcore.cloneNode())
		group.appendChild(document.createElement("output"))
		cores_usage.appendChild(group)
	}
	refresh_meters()
	refresh_text()
})

function format_time(time) {
  if(!Number.isFinite(time) || time < 0) {
    return "Unknown"
  }
  let hours = Math.floor(time / 3600)
  let minutes = Math.round((time % 3600) / 60)
  let seconds = Math.floor(time % 60)

  const parts = []
  if(hours > 0) {
		parts.push(hours + "h")
	}
  if(minutes > 0) {
		parts.push(minutes + "m")
	}
	if(hours == 0 && minutes == 0) {
		parts.push(seconds + "s")
	}
  return parts.join(" ")
}
function refresh_battery(battery) {
	let level = Math.round(battery.level * 100)
	console.log(level)
	battery_available.value = level
	battery_meter.value = level
	let time
	if(battery.charging) {
		battery_mode.textContent = "C"
		time = format_time(battery.chargingTime)
	} else {
		battery_mode.textContent = "Disc"
		time = format_time(battery.dischargingTime)
	}
	charge_time.textContent = time
	charge_time.dateTime = time
}
navigator.getBattery().then(function(battery) {
	refresh_battery(battery)
	battery.addEventListener("levelchange", ({ target }) => refresh_battery(target))
	battery.addEventListener("chargingtimechange", ({ target }) => refresh_battery(target))
	battery.addEventListener("dischargingtimechange", ({ target }) => refresh_battery(target))
})

async function refresh_screens() {
	let screens = await chrome.system.display.getInfo()
	for(let screen of screens) {
		display_names.insertCell().textContent = screen.name
		if(screen.modes) {
			display_widths.insertCell().textContent = screen.modes[0].widthInNativePixels + "px"
			display_heights.insertCell().textContent = screen.modes[0].heightInNativePixels + "px"
			display_rates.insertCell().textContent = Math.round(screen.modes[0].refreshRate) + "hz"

			for(let element of document.querySelectorAll(".display_scaled")) {
				element.hidden = true
			}
		} else {
			display_widths.insertCell().textContent = screen.bounds.width + "px"
			display_heights.insertCell().textContent = screen.bounds.height + "px"

			display_rates.hidden = true
} } }
refresh_screens()
chrome.system.display.onDisplayChanged.addListener(refresh_screens)

chrome.system.network.getNetworkInterfaces().then(function(interfaces) {
	for(let { name, address } of interfaces) {
		network_names.insertCell().textContent = name
		network_addresses.insertCell().textContent = address
} })

function display_error(error) {
	error_message.textContent = error
	error_dialog.showModal()
}
self.addEventListener("error", function({ message }) {
	display_error(message)
})
self.addEventListener("unhandledrejection", function({ reason }) {
	display_error(String(reason))
})