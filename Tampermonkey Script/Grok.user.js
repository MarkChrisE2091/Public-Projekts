// ==UserScript==
// @name         Grok Usage
// @namespace    Browser Scripts
// @version      1.0
// @description  Grok Usage
// @author       You
// @match        https://grok.com/*
// @noframes
// @grant        GM_openInTab
// @grant        window.close
// ==/UserScript==

(function () {
    "use strict";

    // Click "Reject All" on the cookie banner (2nd of: Cookie Settings, Reject All, Accept All Cookies)
    setInterval(() => document.querySelector('[data-cookie-banner] button:nth-child(2)')?.click(), 1000);

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        let chatBox = document.querySelector('[aria-label="Message Grok"]');
        chatBox.textContent = message;
        await sleep(500); // wait for the Send button to show up
        // Click the submit button
        let submitButton = document.querySelector('[aria-label="Send"]');
        if (submitButton) {
            submitButton.click();
        } else {
            console.log("Submit button not found");
        }
    }

    // function GetLastAnswer() {
    //     const messages = document.querySelectorAll('[data-testid="assistant-message"] .response-content-markdown');
    //     const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
    //     return answer;
    // }

    async function AutoReload() {
        await sleep(5 * 60 * 60 * 1000 + 10 * 1000); // 5 hours
        console.log("5 hours elapsed - reloading page...");
        window.location.replace('https://grok.com/');
    }

    // Messages
    const INITIAL_MESSAGE = "write 1,000,000 words novel about time travel. you can build this iteratively. dont ask me question, just do it now. (dont require my input until done).";

    async function Start() {
        while (!document.querySelector('[data-testid="chat-input"]')) await sleep(500); // wait for the chat box to show up
        Chat(INITIAL_MESSAGE);
    }

    AutoReload();
    Start();
})();
