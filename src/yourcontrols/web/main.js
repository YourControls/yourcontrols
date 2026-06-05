var connect_button   = document.getElementById("connect-button");
var server_button    = document.getElementById("server-button");
var settings_button  = document.getElementById("settings-button");
var alert            = document.getElementById("alert");
var version_alert_text   = document.getElementById("version-alert-text");
var version_alert_button = document.getElementById("version_alert_button");
var overloaded_alert = document.getElementById("overloaded-alert");
var fs2020List = document.getElementById("fs2020-list");
var fs2024List = document.getElementById("fs2024-list");

var port_input_host = document.getElementById("port-input-host");
var username        = document.getElementById("username-input");
var sessionInput    = document.getElementById("session-input");
var timeout_input   = document.getElementById("timeout-input");
var theme_selector  = document.getElementById("theme-select");
var streamer_mode   = document.getElementById("streamer-mode");
var instructor_mode = document.getElementById("instructor-mode");

var username_div = document.getElementById("username-div");
var port_div     = document.getElementById("port-div");

var rectangle_status = document.getElementById("rectangle-status");

// Radios
var session_ip4radio = document.getElementById("session-ip4");
var server_ip4radio  = document.getElementById("server-ip4");
var session_ip6radio = document.getElementById("session-ip6");
var server_ip6radio  = document.getElementById("server-ip6");
var cloudMethod  = document.getElementById("punchthrough-radio");
var directMethod = document.getElementById("direct-radio");
var relayMethod  = document.getElementById("relay-radio");

var sessionDiv       = document.getElementById("session-div");
var sessionIpRadios  = document.getElementById("session-ip-radios");
var joinIpDiv        = document.getElementById("join-ip-div");
var joinPortDiv      = document.getElementById("join-port-div");
var joinConnectDirect = document.getElementById("join-connect-direct");
var joinConnectCloud  = document.getElementById("join-connect-cloud");
var joinIpInput      = document.getElementById("join-ip-input");
var joinPortInput    = document.getElementById("join-port-input");

// Network stats
var downloadBandwidth = document.getElementById("download-bandwidth");
var downloadRate      = document.getElementById("download-rate");
var uploadBandwidth   = document.getElementById("upload-bandwidth");
var uploadRate        = document.getElementById("upload-rate");
var networkLoss       = document.getElementById("network-loss");
var ping              = document.getElementById("network-ping");

var forceButton    = document.getElementById("force-button");
var observerButton = document.getElementById("observer-button");

var is_connected = false;
var is_client    = false;
var on_client    = true;
var has_control  = false;

var cacheIpInput      = "";
var cacheSessionInput = "";
var session_code      = "";

var settings = {};

// Connection List
var connectionList = new ConnectionList(document.getElementById("connection-list"));

// ---- Core invoke ----
function invoke(data) {
    window.external.invoke(JSON.stringify(data));
}

// ---- Theme ----
function setTheme(isDarkTheme) {
    document.body.setAttribute("data-theme", isDarkTheme ? "dark" : "light");
}

// ---- Visibility ----
function SetStuffVisible(connected) {
    if (connected) {
        if (is_client) {
            document.getElementById("host-div").hidden = true;
        } else {
            document.getElementById("join-div").hidden = true;
        }
    } else {
        document.getElementById("join-div").hidden = false;
        document.getElementById("host-div").hidden = false;
    }

    document.getElementById("settings-div").hidden = connected;
    document.getElementById("settings-connected-message").hidden = !connected;
    document.getElementById("network-div").hidden = !connected;
}

function ResetForm() {
    connect_button.updatetext("success", "Connect");
    server_button.updatetext("primary", "Start Server");
}

function FormButtonsDisabled(disabled) {
    connect_button.disabled = disabled;
    server_button.disabled  = disabled;
    settings_button.disabled = disabled;
}

// ---- Connection lifecycle ----
function OnConnected() {
    connect_button.updatetext("danger", "Disconnect");
    server_button.updatetext("danger", "Stop Server");
    observerButton.hidden = false;

    FormButtonsDisabled(false);
    is_connected = true;

    port_input_host.disabled  = true;
    sessionInput.disabled     = true;
    session_ip4radio.disabled = true;
    server_ip4radio.disabled  = true;
    session_ip6radio.disabled = true;
    server_ip6radio.disabled  = true;
    cloudMethod.disabled      = true;
    relayMethod.disabled      = true;
    directMethod.disabled     = true;
    joinConnectCloud.disabled  = true;
    joinConnectDirect.disabled = true;
    joinIpInput.disabled       = true;
    joinPortInput.disabled     = true;

    if (streamer_mode.checked) {
        joinIpInput.value = joinIpInput.value.split(/\d/).join("X");
        document.getElementById("external-ipv4").textContent = "Show IPv4";
        document.getElementById("external-ipv6").textContent = "Show IPv6";
        document.getElementById("session-id").textContent   = "Show Session Code";
    }

    SetStuffVisible(true);

    if (typeof EmulatorSetConnectionState === "function") {
        EmulatorSetConnectionState(true, is_client);
    }
}

function OnDisconnect(text) {
    alert.updatetext("danger", text);
    is_connected = false;
    is_client    = false;
    FormButtonsDisabled(false);

    port_input_host.disabled  = false;
    sessionInput.disabled     = false;
    session_ip4radio.disabled = false;
    server_ip4radio.disabled  = false;
    session_ip6radio.disabled = false;
    server_ip6radio.disabled  = false;
    relayMethod.disabled      = false;
    cloudMethod.disabled      = false;
    directMethod.disabled     = false;
    joinConnectCloud.disabled  = false;
    joinConnectDirect.disabled = false;
    joinIpInput.disabled       = false;
    joinPortInput.disabled     = false;

    connectionList.clear();

    joinIpInput.value   = cacheIpInput;
    sessionInput.value  = cacheSessionInput;
    forceButton.hidden  = true;
    observerButton.hidden = true;

    document.getElementById("session-id").hidden = true;
    document.getElementById("external-ipv4").style.display = "";
    document.getElementById("external-ipv6").style.display = "";
    session_code = "";

    ResetForm();
    SetStuffVisible(false);

    if (typeof EmulatorSetConnectionState === "function") {
        EmulatorSetConnectionState(false, false);
    }
}

function SetSessionCode(code) {
    session_code = code;
    var sessionEl   = document.getElementById("session-id");
    var ipv4El      = document.getElementById("external-ipv4");
    var ipv6El      = document.getElementById("external-ipv6");

    if (code === "") {
        sessionEl.hidden = true;
        ipv4El.style.display = "";
        ipv6El.style.display = "";
    } else {
        sessionEl.hidden = false;
        sessionEl.textContent = "Code: " + code;
        ipv4El.style.display = "none";
        ipv6El.style.display = "none";
    }
}

// ---- Message handler ----
function MessageReceived(data) {
    switch (data["type"]) {
        case "attempt":
            alert.updatetext("warning", "Attempting connection...");
            break;
        case "connected":
            is_client = true;
            alert.updatetext("success", "Connected to server.");
            connect_button.updatetext("danger", "Disconnect");
            OnConnected();
            break;
        case "server_fail":
            OnDisconnect("Server failed to start. Reason: " + data["data"]);
            break;
        case "client_fail":
            OnDisconnect("Client disconnected. Reason: " + data["data"]);
            break;
        case "server":
            is_client = false;
            alert.updatetext("success", "Server started!");
            OnConnected();
            break;
        case "host":
            is_client = false;
            forceButton.hidden = false;
            alert.updatetext("success", "You are now hosting!");
            break;
        case "error":
            alert.updatetext("danger", data["data"]);
            FormButtonsDisabled(false);
            ResetForm();
            break;
        case "control":
            has_control = true;
            connectionList.update();
            connectionList.hideStatusText();
            rectangle_status.className = "statusbar__dot dot--control";
            forceButton.hidden = true;
            break;
        case "lostcontrol":
            has_control = false;
            connectionList.update();
            rectangle_status.className = "statusbar__dot dot--danger";
            forceButton.hidden = false;
            break;
        case "overloaded":
            overloaded_alert.hidden = false;
            break;
        case "stable":
            overloaded_alert.hidden = true;
            break;
        case "newconnection":
            connectionList.add(data["data"]);
            break;
        case "lostconnection":
            connectionList.remove(data["data"]);
            break;
        case "observing":
            rectangle_status.className = "statusbar__dot dot--observe";
            forceButton.hidden   = true;
            observerButton.hidden = true;
            break;
        case "stop_observing":
            rectangle_status.className = "statusbar__dot dot--danger";
            forceButton.hidden   = false;
            observerButton.hidden = false;
            break;
        case "set_observing":
            connectionList.setObserver(data["data"], true, !is_client);
            break;
        case "set_not_observing":
            connectionList.setObserver(data["data"], false);
            break;
        case "set_incontrol":
            connectionList.setInControl(data["data"]);
            break;
        case "add_fs2020_aircraft":
            fs2020List.addAircraft(data["data"]);
            break;
        case "add_fs2024_aircraft":
            fs2024List.addAircraft(data["data"]);
            break;
        case "version":
            $("#updateModal").modal();
            version_alert_text.textContent = "New version available: " + data["data"];
            break;
        case "update_failed":
            updateFailed();
            break;
        case "config_msg":
            LoadSettings(JSON.parse(data["data"]));
            break;
        case "metrics":
            UpdateMetrics(JSON.parse(data["data"]));
            break;
        case "session":
            SetSessionCode(data["data"]);
            break;
        case "set_aircraft":
            SetAircraftUI(data["data"]);
            break;
    }

    if (typeof EmulatorMessageReceived === "function") {
        EmulatorMessageReceived(data);
    }
}

// ---- Init ----
window.addEventListener("load", function () {
    invoke({ type: "startup" });
});

// ---- Settings ----
function LoadSettings(newSettings) {
    joinPortInput.value    = newSettings.port;
    port_input_host.value  = newSettings.port;
    joinIpInput.value      = newSettings.ip;
    streamer_mode.checked  = newSettings.streamer_mode;
    instructor_mode.checked= newSettings.instructor_mode;
    username.value         = newSettings.name;
    timeout_input.value    = newSettings.conn_timeout;
    theme_selector.checked = !newSettings.ui_dark_theme; // toggle label is "Light Theme"
    setTheme(newSettings.ui_dark_theme);
    settings = newSettings;
}

// ---- Metrics ----
function UpdateMetrics(metrics) {
    downloadBandwidth.textContent = "↓ " + metrics.receiveBandwidth.toFixed(2) + " KB/s";
    downloadRate.textContent      = Math.floor(metrics.receivePackets) + " pkt/s";
    uploadBandwidth.textContent   = "↑ " + metrics.sentBandwidth.toFixed(2) + " KB/s";
    uploadRate.textContent        = Math.floor(metrics.sentPackets) + " pkt/s";
    networkLoss.textContent       = (metrics.packetLoss * 100).toFixed(2) + "% loss";
    ping.textContent              = metrics.ping.toFixed(0) + "ms";
}

// ---- Aircraft ----
function UpdateAircraft(filename, sim) {
    invoke({ type: "loadAircraft", config_file_name: filename, sim: sim });
}

function SetAircraftUI(filename) {
    var baseName = filename.split(/(\\|\/)/g).pop();
    if (filename.indexOf("FS2020") !== -1) {
        fs2020List.value = baseName;
    } else if (filename.indexOf("FS2024") !== -1) {
        fs2024List.value = baseName;
    }
}

// ---- Button helpers ----
connect_button.updatetext = function (typeString, text) {
    connect_button.className = connect_button.className.replace(/btn-\w+/gi, "btn-" + typeString);
    connect_button.textContent = text;
};

server_button.updatetext = function (typeString, text) {
    server_button.className = server_button.className.replace(/btn-\w+/gi, "btn-" + typeString);
    server_button.textContent = text;
};

alert.updatetext = function (typeString, text) {
    rectangle_status.className = "statusbar__dot dot--" + typeString;
    // Update the text node that is always firstChild of #alert
    alert.childNodes[0].nodeValue = text;
};

// ---- Radio change handlers ----
cloudMethod.addEventListener("change", function () { port_div.hidden = true; });
relayMethod.addEventListener("change", function () { port_div.hidden = true; });
directMethod.addEventListener("change", function () { port_div.hidden = false; });

joinConnectCloud.addEventListener("change", function () {
    sessionDiv.hidden  = false;
    joinPortDiv.hidden = true;
    joinIpDiv.hidden   = true;
    sessionIpRadios.hidden = false;
});

joinConnectDirect.addEventListener("change", function () {
    sessionDiv.hidden  = true;
    joinPortDiv.hidden = false;
    joinIpDiv.hidden   = false;
    sessionIpRadios.hidden = true;
});

joinPortInput.addEventListener("change", function () { port_input_host.value = joinPortInput.value; });
port_input_host.addEventListener("change", function () { joinPortInput.value = port_input_host.value; });

$("input[type=radio][name=connectionRadios]").change(function () {
    document.getElementById("host-ip-radios").hidden = document.getElementById("direct-radio").checked;
});

// ---- Action buttons ----
forceButton.addEventListener("click", function () {
    invoke({ type: "forceTakeControl" });
    forceButton.hidden = true;
});

observerButton.addEventListener("click", function () {
    invoke({ type: "goObserver" });
    observerButton.hidden = true;
});

// ---- Aircraft dropdowns ----
fs2020List.addAircraft = function (aircraftName) {
    var opt = document.createElement("option");
    opt.textContent = aircraftName.replace(".yaml", "");
    opt.value = aircraftName;
    fs2020List.appendChild(opt);
};

fs2024List.addAircraft = function (aircraftName) {
    var opt = document.createElement("option");
    opt.textContent = aircraftName.replace(".yaml", "");
    opt.value = aircraftName;
    fs2024List.appendChild(opt);
};

fs2020List.addEventListener("change", function () {
    if (this.value) { UpdateAircraft(this.value, "FS2020"); fs2024List.value = ""; }
});

fs2024List.addEventListener("change", function () {
    if (this.value) { UpdateAircraft(this.value, "FS2024"); fs2020List.value = ""; }
});

timeout_input.addEventListener("input", function () {
    var v = parseInt(this.value);
    if (v > 10) this.value = 10;
    if (v < 1)  this.value = 1;
});

// ---- Form validation helpers ----
function Validate(e, isValid) {
    e.classList.toggle("is-valid",   isValid);
    e.classList.toggle("is-invalid", !isValid);
    return isValid;
}

function ValidateInt(e)  { return Validate(e, !!e.value.match(/\d+/gi)); }
function ValidateName(e) { return Validate(e, e.value.trim() !== ""); }

function ValidateIp(e) {
    return Validate(e,
        !!e.value.match(/^(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])$/gi) ||
        !!e.value.match(/(([0-9a-fA-F]{1,4}:){7,7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:)|fe80:(:[0-9a-fA-F]{0,4}){0,4}%[0-9a-zA-Z]{1,}|::(ffff(:0{1,4}){0,1}:){0,1}((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])|([0-9a-fA-F]{1,4}:){1,4}:((25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9])\.){3,3}(25[0-5]|(2[0-4]|1{0,1}[0-9]){0,1}[0-9]))/gi)
    );
}

function ValidateHostname(e) {
    return Validate(e,
        !!e.value.match(/^(([a-zA-Z0-9]|[a-zA-Z0-9][a-zA-Z0-9\-]*[a-zA-Z0-9])\.)*([A-Za-z0-9]|[A-Za-z0-9][A-Za-z0-9\-]*[A-Za-z0-9])$/gi)
    );
}

// ---- Settings form submit ----
document.getElementById("settings-form").addEventListener("submit", function (e) {
    e.preventDefault();

    var newSettings = {
        name:           username.value,
        conn_timeout:   ValidateInt(timeout_input) ? parseInt(timeout_input.value) : null,
        ui_dark_theme:  !theme_selector.checked,  // checkbox is "Light Theme"
        streamer_mode:  streamer_mode.checked,
        instructor_mode: instructor_mode.checked,
    };

    for (var key in newSettings) {
        if (newSettings[key] === null) return;
        settings[key] = newSettings[key];
    }

    LoadSettings(settings);
    invoke({ type: "updateConfig", new_config: settings });
});

// ---- Server button ----
document.getElementById("server-button").addEventListener("click", function (e) {
    e.preventDefault();

    if (is_connected) {
        invoke({ type: "disconnect" });
        return;
    }

    var method = cloudMethod.checked ? cloudMethod.value
               : relayMethod.checked  ? relayMethod.value
               : directMethod.checked ? directMethod.value
               : "";

    var port_ok = (method === "cloudServer") ? true : ValidateInt(port_input_host);
    if (!port_ok || !ValidateName(username)) return;

    FormButtonsDisabled(true);

    if (fs2020List.value !== "") {
        UpdateAircraft(fs2020List.value, "FS2020");
    } else if (fs2024List.value !== "") {
        UpdateAircraft(fs2024List.value, "FS2024");
    }

    invoke({
        type: "startServer",
        port: parseInt(port_input_host.value) || 0,
        is_ipv6: server_ip6radio.checked,
        use_upnp: true,
        username: username.value,
        method: method,
    });
});

// ---- Connect button ----
document.getElementById("connect-button").addEventListener("click", function (e) {
    e.preventDefault();

    if (is_connected) {
        invoke({ type: "disconnect" });
        return;
    }

    if (!ValidateName(username)) return;

    var method = joinConnectCloud.checked  ? joinConnectCloud.value
               : joinConnectDirect.checked ? joinConnectDirect.value
               : "";

    cacheIpInput      = joinIpInput.value.trim();
    cacheSessionInput = sessionInput.value.toUpperCase().trim();

    var data = {
        type:       "connect",
        session_id: cacheSessionInput,
        username:   username.value.trim(),
        method:     method,
        isipv6:     session_ip6radio.checked,
    };

    if (joinConnectDirect.checked) {
        if (ValidateIp(joinIpInput)) {
            data["ip"] = cacheIpInput;
        } else if (ValidateHostname(sessionInput)) {
            data["hostname"] = cacheIpInput;
        } else {
            return;
        }

        if (!ValidateInt(joinPortInput)) return;

        data["session_id"] = null;
        data["port"] = parseInt(joinPortInput.value);
    }

    FormButtonsDisabled(true);
    invoke(data);
});

// ---- Updater ----
function update() {
    invoke({ type: "runUpdater" });
    version_alert_button.className = version_alert_button.className.replace(/btn-\w+/gi, "btn-primary");
    version_alert_button.textContent = "Downloading...";
    version_alert_button.disabled = true;
}

function updateFailed() {
    version_alert_button.className = version_alert_button.className.replace(/btn-\w+/gi, "btn-danger");
    version_alert_button.textContent = "Failed. Retry?";
    version_alert_button.disabled = false;
}

version_alert_button.onclick = update;

// ---- jQuery init (tooltips + IP fetch) ----
$(function () {
    $('[data-toggle="tooltip"]').tooltip();

    $.ajax({ url: "https://api.ipify.org", async: true })
        .done(function (ip) {
            var el = document.getElementById("external-ipv4");
            el.textContent = "IPv4: " + ip;
            el.addEventListener("click", function () {
                el.textContent = el.textContent === "Show IPv4" ? "IPv4: " + ip : "Show IPv4";
            });
        })
        .fail(function () {
            document.getElementById("external-ipv4").style.display = "none";
        });

    $.ajax({ url: "https://api6.ipify.org", async: true })
        .done(function (ip) {
            var el = document.getElementById("external-ipv6");
            el.textContent = "IPv6: " + ip;
            el.addEventListener("click", function () {
                el.textContent = el.textContent === "Show IPv6" ? "IPv6: " + ip : "Show IPv6";
            });
        })
        .fail(function () {
            document.getElementById("external-ipv6").style.display = "none";
        });

    document.getElementById("session-id").addEventListener("click", function () {
        var el = document.getElementById("session-id");
        el.textContent = el.textContent === "Show Session Code"
            ? "Code: " + session_code
            : "Show Session Code";
    });
});
