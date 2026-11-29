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

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function Chat(message) {
        let chatBox = document.querySelector('TODO_CHAT_BOX'); // TODO: Grok's chat box
        if (!chatBox) return console.log("Chat box not found");
        chatBox.value = message; // TODO: check how Grok's chat box takes text
        await sleep(500); // wait for the Send button to show up
        // Click the submit button
        let submitButton = document.querySelector('TODO_SEND_BUTTON'); // TODO: Grok's Send button
        if (submitButton) {
            submitButton.click();
        } else {
            console.log("Submit button not found");
        }
    }

    function GetLastAnswer() {
        const messages = document.querySelectorAll('TODO_ANSWER'); // TODO: Grok's answers
        const answer = messages.length ? messages[messages.length - 1].innerText.trim() : '';
        return answer;
    }

    async function AutoReload() {
        await sleep(300000); // 5 minutes
        console.log("5 minutes elapsed - reloading page...");
        window.location.replace('https://grok.com/');
    }

    // Messages
    const INITIAL_MESSAGE = "write 100,000 words novel about time travel. you can build this iteratively. dont ask me question, just do it. (write 3000 more words now)";
    const FOLLOWUP_MESSAGE = "just Help me start/continue to finish the 100,000 words time travel novel (write 3000 more words now)";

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
