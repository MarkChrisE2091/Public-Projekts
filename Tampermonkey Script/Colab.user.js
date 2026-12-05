// ==UserScript==
// @name         Colab
// @namespace    Browser Scripts
// @version      1.6
// @description  Keep Colab Active
// @author       You
// @match        https://*.colab.research.google.com/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';
    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function ConfirmDialogs() {
        document.querySelector("body > mwc-dialog > md-text-button:nth-child(3)")?.shadowRoot.querySelector("#button").click();
        document.querySelector("body > md-dialog > div:nth-child(3) > md-filled-button")?.shadowRoot.querySelector("#button").click();
    }

    // Original: toolbar "Run all" button
    async function RunAllToolbar() {
        document.querySelector("#top-toolbar > colab-notebook-toolbar-run-button").shadowRoot.querySelector("#toolbar-run-button").click();
        await sleep(5000);
        ConfirmDialogs();
    }

    // Click each cell's run button in order (when "Run all" is blocked on shared notebooks)
    async function RunAll() {
        const cells = document.querySelectorAll(".cell.code colab-run-button");
        for (const [i, cell] of cells.entries()) {
            cell.shadowRoot?.querySelector("#run-button")?.click();
            if (i === 0) {
                await sleep(5000);  // wait for the first-run warning dialog
                ConfirmDialogs();
            }
            await sleep(500);
        }
    }

    function ConnectButton() {
        console.log("Connect pushed");
        document.querySelector("#top-toolbar > colab-connectbutton")?.shadowRoot.querySelector("#connect").click();
    }

    setTimeout(RunAll, 100 * 1000)  // comment this out when use Colab seriously
    // setTimeout(RunAllToolbar, 100 * 1000)  // use this instead on notebooks only you can edit
    setInterval(ConnectButton, 60 * 1000);
})();
