// ==UserScript==
// @name         Gemini Usage
// @namespace    Browser Scripts
// @version      2.8
// @description  Gemini Usage
// @author       You
// @match        https://gemini.google.com/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    // Background tab: Firefox delays each short timer by about 1 second, and Gemini needs about 150 to send. Run them right away.
    // After each answer: Gemini blocks Send for 30 seconds. Cut that to 1 second.
    const page = unsafeWindow, channel = new MessageChannel(), queue = [];
    channel.port1.onmessage = () => queue.shift()();
    const runNow = callback => { queue.push(callback); channel.port2.postMessage(0); };
    const setTimer = page.setTimeout, whenIdle = page.requestIdleCallback;
    page.setTimeout = function (callback, ms, ...args) {
        if (document.hidden && !(ms > 4) && typeof callback === "function") return runNow(() => callback(...args));
        if (ms === 30000 && /^\s*(at )?next\b/m.test(String(new Error().stack).split("\n").slice(1, 4).join("\n"))) ms = 1000;
        return setTimer.call(this, callback, ms, ...args);
    };
    page.requestIdleCallback = (callback, options) =>
        document.hidden ? runNow(() => callback({ timeRemaining: () => 50 })) : whenIdle.call(page, callback, options);

    // Hide the "Login or sign up" popup
    const style = document.createElement('style');
    style.textContent = `
        /* Hide the "Sign in to connect to Google apps" banner */
        sign-in-nudge { display: none !important; }
        /* Hide the login popups ("Log in to access more features") and the dark layer behind them */
        .cdk-global-overlay-wrapper:has(sign-in-nudge-dialog, login-action-dialog) { display: none !important; }
        .cdk-overlay-backdrop:has(+ .cdk-global-overlay-wrapper :is(sign-in-nudge-dialog, login-action-dialog)) { display: none !important; }
    `;
    // document.head.appendChild(style);  // Currently not needed because solved by the code below this.

    // Click "Not now" on the login popup and "Reject all" on the cookie banner
    setInterval(() => document.querySelector('sign-in-nudge-dialog [data-test-id="cancel-button"] button, [data-test-id="reject-button"]')?.click(), 1000);

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        let chatBox = document.querySelector('[class^="ql-editor"]');
        chatBox.textContent = message;
        await sleep(500); // wait for the Send button to show up
        // Click the submit button
        let submitButton = document.querySelector('[aria-label="Send message"]');
        if (submitButton) {
            submitButton.click();
        } else {
            console.log("Submit button not found");
        }
    }

    function GetLastAnswer() {
        const messages = document.querySelectorAll('message-content');
        const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
        return answer;
    }

    async function AutoReload() {
        await sleep(300000); // 5 minutes
        console.log("5 minutes elapsed - reloading page...");
        window.location.replace('https://gemini.google.com/app');
    }

    // Messages
    const INITIAL_MESSAGE = `write 100,000 words novel about time travel. you can build this iteratively. 
    dont ask me question, just do it. Search the internet for latest info before you answer each time. (write 3000 more words now)`;
    const FOLLOWUP_MESSAGE = `just Help me start/continue to finish the 100,000 words time travel novel (write 3000 more words now)`;

    function Start() {
        let count = 0;
        setInterval(() => {
            const answer = GetLastAnswer();
            const message = (count < 5) ? (INITIAL_MESSAGE + answer) : (FOLLOWUP_MESSAGE + answer);
            Chat(message);
            console.log(`Execution Count: ${count}`); count++;
        }, 10000); // 10 seconds between messages
    }

    AutoReload();
    Start();
})();
