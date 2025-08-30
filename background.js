// background.js — merges Arun's dynamic rules manager with ReqKill-style static rules toggle


class BackgroundInterceptor {
constructor() {
this.isActive = false;
this.endpoints = [];
this.staticEnabled = true; // controls the packaged rules.json ruleset
this.nextRuleIdBase = 1000; // avoid collisions with any future static ids
this.setupMessageListener();
this.loadState();


chrome.runtime.onStartup.addListener(() => {
console.log("Request Interceptor (combined) started");
});


chrome.runtime.onInstalled.addListener(() => {
console.log("Request Interceptor (combined) installed");
});
}


async loadState() {
try {
const result = await chrome.storage.local.get([
'isActive', 'endpoints', 'staticEnabled'
]);
this.isActive = Boolean(result.isActive);
this.endpoints = Array.isArray(result.endpoints) ? result.endpoints : [];
this.staticEnabled = result.staticEnabled !== false; // default true


// ensure static ruleset reflect saved state
await this.applyStaticRuleset();


if (this.isActive && this.endpoints.length > 0) {
await this.updateDynamicRules();
}
} catch (err) {
console.error('Error loading state:', err);
}
}


setupMessageListener() {
chrome.runtime.onMessage.addListener((message, _sender, _sendResponse) => {
try {
switch (message.type) {
case 'toggleActive':
this.toggleActive(message.isActive);
break;
case 'setStaticEnabled':
this.setStaticEnabled(message.enabled);
break;
case 'setEndpoints':
this.setEndpoints(message.endpoints || []);
break;
case 'addEndpoint':
this.addEndpoint(message.endpoint);
break;
case 'removeEndpoint':
this.removeEndpoint(message.endpoint);
break;
case 'clearEndpoints':
this.clearEndpoints();
break;
}
const bg = new BackgroundInterceptor();
