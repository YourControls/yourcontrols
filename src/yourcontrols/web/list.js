function ConnectionList(container) {
    this.container = container;
    this.list = {};
    this.lastInControl = null;
}

ConnectionList.prototype.update = function () {
    for (var key in this.list) {
        this.list[key].setButtonsVisibility(has_control);
    }
};

ConnectionList.prototype.clear = function () {
    this.lastInControl = null;
    for (var key in this.list) {
        this.remove(key);
    }
};

ConnectionList.prototype.hideStatusText = function () {
    for (var key in this.list) {
        this.list[key].hideBadge();
    }
};

ConnectionList.prototype.add = function (name) {
    var item = document.createElement("div");
    item.className = "client-item";

    // Avatar with up-to-2-char initials
    var avatar = document.createElement("div");
    avatar.className = "client-avatar";
    avatar.textContent = name.trim().slice(0, 2).toUpperCase();

    var nameEl = document.createElement("span");
    nameEl.className = "client-name";
    nameEl.textContent = name;

    var actions = document.createElement("div");
    actions.className = "client-actions";

    var controlBtn = document.createElement("button");
    controlBtn.className = "btn btn-sm btn-outline-primary entry-button";
    controlBtn.type = "button";
    controlBtn.textContent = "Give Control";

    var observeBtn = document.createElement("button");
    observeBtn.className = "btn btn-sm btn-outline-secondary entry-button";
    observeBtn.type = "button";
    observeBtn.textContent = "Observer";

    var badge = document.createElement("span");
    badge.className = "client-badge entry-button";
    badge.textContent = "In Control";
    badge.hidden = true;

    actions.appendChild(controlBtn);
    actions.appendChild(observeBtn);
    actions.appendChild(badge);

    item.appendChild(avatar);
    item.appendChild(nameEl);
    item.appendChild(actions);

    this.container.appendChild(item);

    var entry = new ConnectionListItem(item, name, controlBtn, observeBtn, badge);
    this.list[name] = entry;
    entry.setButtonsVisibility(has_control);
};

ConnectionList.prototype.setInControl = function (name) {
    if (this.lastInControl) {
        this.list[this.lastInControl].setInControl(false);
    }
    this.list[name].setInControl(true);
    this.lastInControl = name;
};

ConnectionList.prototype.setObserver = function (name, observing, forceClick) {
    if (forceClick) {
        this.list[name].observeButtonClicked();
    } else {
        this.list[name].setObserver(observing);
    }
};

ConnectionList.prototype.remove = function (name) {
    if (!this.list[name]) { return; }
    if (this.lastInControl === name) {
        this.lastInControl = null;
    }
    this.container.removeChild(this.list[name].object);
    delete this.list[name];
};

ConnectionList.prototype.hide = function () { this.container.hidden = true; };
ConnectionList.prototype.show = function () { this.container.hidden = false; };


function ConnectionListItem(htmlObject, name, controlButton, observeButton, badge) {
    this.object        = htmlObject;
    this.controlButton = controlButton;
    this.observeButton = observeButton;
    this.badge         = badge;
    this.name          = name;
    this.is_observer   = false;

    this.controlButton.onclick = this.controlButtonClicked.bind(this);
    this.observeButton.onclick = this.observeButtonClicked.bind(this);
}

ConnectionListItem.prototype.observeButtonClicked = function () {
    var removing = this.observeButton.classList.contains("btn-outline-secondary");
    this.observeButton.classList.toggle("btn-outline-secondary");
    this.observeButton.classList.toggle("btn-secondary");

    this.is_observer = !this.is_observer;
    this.controlButton.hidden = this.is_observer;

    invoke({
        type: "setObserver",
        is_observer: removing,
        target: this.name,
    });
};

ConnectionListItem.prototype.controlButtonClicked = function () {
    this.controlButton.hidden = true;
    this.observeButton.hidden = true;
    invoke({ type: "transferControl", target: this.name });
};

ConnectionListItem.prototype.setInControl = function (inControl) {
    this.badge.textContent = "In Control";
    this.badge.className = "client-badge entry-button" +
        (inControl ? " client-badge--control" : " client-badge--observe");
    this.badge.hidden = !inControl;
};

ConnectionListItem.prototype.setObserver = function (observing) {
    this.is_observer = observing;
    this.badge.textContent = "Observing";
    this.badge.className = "client-badge entry-button" +
        (observing ? " client-badge--observe" : " client-badge--control");
    this.badge.hidden = !observing || !is_client;
};

ConnectionListItem.prototype.setButtonsVisibility = function (hasControl) {
    this.controlButton.hidden = this.is_observer || (!hasControl && !this.is_observer);
    this.observeButton.hidden = is_client || this.controlButton.hidden;
};

ConnectionListItem.prototype.hideBadge = function () {
    this.badge.hidden = true;
};
