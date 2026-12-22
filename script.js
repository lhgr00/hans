
/* =========================================
   CONFIGURATION
========================================= */

const EMAIL_TO = "1bb495ea5312c2d3d19c081db97d4149";

const FORMSUBMIT_URL =
    `https://formsubmit.co/ajax/${EMAIL_TO}`;


/* =========================================
   INITIALIZATION
========================================= */

const scenes = [...document.querySelectorAll(".scene")];

const progressFill = document.getElementById("progressFill");
const progressLabel = document.getElementById("progressLabel");
const emailStatus = document.getElementById("emailStatus");
const testNext = document.getElementById("testNext");

const choiceButtons = document.querySelectorAll(".choice-card");

let currentScene = 0;
let isTransitioning = false;

let pointerStartX = 0;
let pointerStartY = 0;
let pointerActive = false;

let selectionSent = false;

const totalScenes = scenes.length;


/* =========================================
   SCENE NAVIGATION
========================================= */

function updateScene() {

    if (isTransitioning) return;

    isTransitioning = true;

    scenes.forEach((scene, index) => {
        scene.classList.toggle("active", index === currentScene);
    });

    progressFill.style.width =
        `${((currentScene + 1) / totalScenes) * 100}%`;

    progressLabel.textContent =
        `${String(currentScene + 1).padStart(2, "0")} / ${String(totalScenes).padStart(2, "0")}`;

    testNext.style.display =
        currentScene === totalScenes - 1 ? "none" : "block";

    setTimeout(() => {
        isTransitioning = false;
    }, 650);
}


function nextScene() {

    if (currentScene >= totalScenes - 1) return;
    if (isTransitioning) return;

    currentScene++;
    updateScene();
}


/* =========================================
   SWIPE DETECTION
========================================= */

const experience = document.querySelector(".experience");

experience.addEventListener("pointerdown", (event) => {

    if (event.target.closest(".choice-card")) return;

    pointerStartX = event.clientX;
    pointerStartY = event.clientY;

    pointerActive = true;
});


experience.addEventListener("pointerup", (event) => {

    if (!pointerActive) return;

    pointerActive = false;

    const deltaX = event.clientX - pointerStartX;
    const deltaY = event.clientY - pointerStartY;

    if (Math.abs(deltaY) > Math.abs(deltaX)) return;

    if (deltaX > 85) {
        nextScene();
    }
});


experience.addEventListener("pointercancel", () => {
    pointerActive = false;
});


/* =========================================
   TEMPORARY TEST BUTTON
========================================= */

testNext.addEventListener("click", () => {
    nextScene();
});


/* =========================================
   FORMSUBMIT EMAIL FUNCTION
========================================= */

async function sendSelection(choice) {

    emailStatus.textContent =
        "Deine Entscheidung wird übermittelt...";

    try {

        const response = await fetch(FORMSUBMIT_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },

            body: JSON.stringify({

                name: "Sauerland Gift Website",

                email: EMAIL_TO,

                selected_option: choice,

                message:
                    `Die Entscheidung für unser Wellness-Wochenende im Sauerland lautet: ${choice}!`,

                date: new Date().toLocaleString("de-DE"),

                _subject:
                    `🌲 Wellness-Wochenende: ${choice}`,

                _template: "table"

            })

        });

        const data = await response.json();

        if (!response.ok || data.success !== "true") {
            throw new Error(
                data.message || "FormSubmit konnte die Nachricht nicht senden."
            );
        }

        selectionSent = true;

        emailStatus.textContent =
            `✓ ${choice} ausgewählt! Deine Entscheidung wurde übermittelt.`;

        return true;

    } catch (error) {

        console.error("FormSubmit error:", error);

        emailStatus.textContent =
            "Der Versand hat leider nicht funktioniert. Bitte versuche es erneut.";

        return false;
    }
}


/* =========================================
   HOTEL / AIRBNB SELECTION
========================================= */

choiceButtons.forEach(button => {

    button.addEventListener("click", async () => {

        if (selectionSent || button.disabled) return;

        const choice = button.dataset.choice;

        choiceButtons.forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = "0.5";
        });

        button.style.opacity = "1";
        button.style.borderColor = "#d7bc83";

        const success = await sendSelection(choice);

        if (!success) {

            choiceButtons.forEach(btn => {
                btn.disabled = false;
                btn.style.opacity = "1";
            });

        }

    });

});


/* =========================================
   FLOATING FOREST PARTICLES
========================================= */

const particleContainer =
    document.getElementById("particles");

function createParticles() {

    const particleCount = 35;

    for (let i = 0; i < particleCount; i++) {

        const particle = document.createElement("div");

        particle.classList.add("particle");

        particle.style.left =
            `${Math.random() * 100}%`;

        particle.style.animationDuration =
            `${12 + Math.random() * 20}s`;

        particle.style.animationDelay =
            `${Math.random() * -25}s`;

        const size = 2 + Math.random() * 3;

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;

        particleContainer.appendChild(particle);
    }

}


/* =========================================
   START
========================================= */

createParticles();
updateScene();
