/* ==============================
   CONFIGURATION
============================== */

const CM_PER_PIXEL = 0.0552;

const TARGETS = {
    max_length: { 
        val: 41.40, 
        tol: 1, 
        unit: "cm", 
        instr: "Measure maximum femur length using osteometric board." 
    },
    head_trans: { 
        val: 4.40, 
        tol: 0.5, 
        unit: "cm", 
        instr: "Measure transverse diameter of femur head." 
    },
    head_vert: { 
        val: 4.23, 
        tol: 0.5, 
        unit: "cm", 
        instr: "Measure vertical diameter of femur head." 
    },
    head_indices: { 
        val: 0, 
        tol: 0, 
        unit: "", 
        instr: "Enter measured values to calculate femur head indices." 
    },
    angle_neck: {
    val: 125,              // example inclination angle
    tol: 5,
    unit: "°",
    instr: "Measure inclination angle using goniometer."
},

};

/* ==============================
   REAL FEMUR HEAD MEASUREMENTS (HIDDEN)
============================== */

const REAL_FEMUR = {

    max_length: 41.40,
    transverse_head: 4.40,
    vertical_head: 4.23

};
/* ==============================
   BONE POSITIONS - FEMUR HEAD LAB
============================== */

const BONE_POSES = {

    /* Osteometric board position */
    max_length: {
        left: "123px",
        top: "250px",
        rotate: 0
    },

    /* Caliper position for head measurements */
    head_trans: {
        left: "250px",
        top: "300px",
        rotate: 200
    },

    head_vert: {
        left: "250px",
        top: "250px",
        rotate: 90
    }

};


/* ==============================
   STATE
============================== */

let currentMode = "max_length";
let currentReading = 0;
let dragged = null;
let rotatingArm = null;
let offset = { x: 0, y: 0 };


/* ==============================
   MODE SWITCHING
============================== */

function setMode(mode, event) {

    currentMode = mode;

    document.querySelectorAll(".nav-btn")
        .forEach(btn => btn.classList.remove("active"));

    if (event && event.target) {
        event.target.classList.add("active");
    }

    ["tool-board","tool-caliper","tool-goniometer","tool-indices"]

        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = "none";
        });

    document.getElementById("instruction").innerText =
        TARGETS[mode]?.instr || "";

    document.getElementById("unit").innerText =
        TARGETS[mode]?.unit || "";

    document.getElementById("readout").innerText = 0;
    document.getElementById("feedback").innerText = "";
    currentReading = 0;

    if (mode === "head_indices") {
        document.getElementById("bone").style.display = "none";
        document.getElementById("tool-indices").style.display = "block";
        return;
    }

    document.getElementById("bone").style.display = "block";
        const bone = document.getElementById("bone");
    const pose = BONE_POSES[mode];

    if (pose) {
        bone.style.left = pose.left;
        bone.style.top = pose.top;
        bone.style.transform = `rotate(${pose.rotate}deg)`;
    }

    if (mode === "max_length") {
        document.getElementById("tool-board").style.display = "block";
    }

    if (mode === "head_trans" || mode === "head_vert") {
        document.getElementById("tool-caliper").style.display = "block";
    }
    if (mode === "angle_neck") {
    document.getElementById("tool-goniometer").style.display = "block";
}

}
/* ==============================
   MOUSE EVENTS (ADVANCED)
============================== */

document.addEventListener("mousedown", e => {

    if (
        e.target.id === "movable-wall" ||
        e.target.classList.contains("caliper-jaw")
    ) {
        dragged = e.target;
        const rect = dragged.getBoundingClientRect();
        offset.x = e.clientX - rect.left;
        offset.y = e.clientY - rect.top;
    }

    if (e.target.closest("#goniometer") &&
        !e.target.classList.contains("gonio-arm")) {

        dragged = document.getElementById("goniometer");
        const rect = dragged.getBoundingClientRect();
        offset.x = e.clientX - rect.left;
        offset.y = e.clientY - rect.top;
    }

    if (e.target.classList.contains("gonio-arm")) {
        rotatingArm = e.target;
    }
});

document.addEventListener("mousemove", e => {

    if (dragged) {

        const workspace = document.getElementById("workspace").getBoundingClientRect();

        /* OSTEOMETRIC BOARD */
        if (currentMode === "max_length" && dragged.id === "movable-wall") {

            let x = e.clientX - workspace.left;
            if (x < 100) x = 100;

            dragged.style.left = x + "px";
            currentReading = (x - 100) * CM_PER_PIXEL * 1.3;
        }

        /* CALIPERS (FOR HEAD DIAMETER) */
        else if (dragged.classList.contains("caliper-jaw")) {

            let x = e.clientX - workspace.left - offset.x;
            let y = e.clientY - workspace.top - offset.y;

            dragged.style.left = x + "px";
            dragged.style.top  = y + "px";

            const j1 = document.getElementById("caliper-jaw-1").getBoundingClientRect();
            const j2 = document.getElementById("caliper-jaw-2").getBoundingClientRect();

            currentReading = Math.abs(j1.left - j2.left) * CM_PER_PIXEL* 1.1;
        }

        /* MOVE GONIOMETER BODY */
        else if (dragged.id === "goniometer") {

            let x = e.clientX - workspace.left - offset.x;
            let y = e.clientY - workspace.top - offset.y;

            dragged.style.left = x + "px";
            dragged.style.top  = y + "px";
        }

        document.getElementById("readout").innerText =
            parseFloat(currentReading).toFixed(2);
    }

    /* ROTATE GONIOMETER ARMS */
    if (rotatingArm) {

        const center = document.getElementById("gonio-center").getBoundingClientRect();
        const cx = center.left + center.width / 2;
        const cy = center.top  + center.height / 2;

        const angle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
        rotatingArm.style.transform = `rotate(${angle}deg)`;

        const a1 = getRotation(document.getElementById("gonio-arm-1"));
        const a2 = getRotation(document.getElementById("gonio-arm-2"));

        let diff = Math.abs(a1 - a2);
        if (diff > 180) diff = 360 - diff;

        currentReading = Math.round(diff);
        document.getElementById("readout").innerText = currentReading;
    }
});

document.addEventListener("mouseup", () => {
    dragged = null;
    rotatingArm = null;
});

/* ==============================
   UTILITY
============================== */

function getRotation(el) {
    if (!el.style.transform) return 0;
    return parseFloat(el.style.transform.replace("rotate(", "").replace("deg)", ""));
}



/* ==============================
   CHECK MEASUREMENT
============================== */

function checkMeasurement() {

    const t = TARGETS[currentMode];
    const fb = document.getElementById("feedback");

    if (Math.abs(parseFloat(currentReading) - t.val) <= t.tol) {
        fb.style.color = "green";
        fb.innerText = "✔ Correct measurement.";
    } else {
        fb.style.color = "red";
        fb.innerText = `✖ Incorrect. Accepted value ≈ ${t.val} ${t.unit}`;
    }
}

/* ==============================
   CHECK FEMUR HEAD INDICES
============================== */

function checkFemurHeadIndices() {

    const tolerance = 0.2;

    /* -------- SYSTEM CALCULATES TRUE VALUES -------- */

    const M = REAL_FEMUR.max_length;
    const T = REAL_FEMUR.transverse_head;
    const V = REAL_FEMUR.vertical_head;

    const correct = {

        head_breadth: (T * 100) / M,
        head_height: (V * 100) / M,
        head_size: (((T + V) / 2) * 100) / M,
        head_shape: (V * 100) / T
    };

    /* -------- STUDENT VALUES -------- */

    const user = {

        head_breadth: parseFloat(document.getElementById("ans_head_breadth").value),
        head_height: parseFloat(document.getElementById("ans_head_height").value),
        head_size: parseFloat(document.getElementById("ans_head_size").value),
        head_shape: parseFloat(document.getElementById("ans_head_shape").value)
    };

    let score = 0;
    let total = 4;

    for (let key in correct) {

        const input = document.getElementById("ans_" + key);

        if (Math.abs(user[key] - correct[key]) <= tolerance) {

            input.style.border = "3px solid green";
            input.style.backgroundColor = "#e6ffe6";
            score++;

        } else {

            input.style.border = "3px solid red";
            input.style.backgroundColor = "#ffe6e6";
        }
    }

    const feedback = document.getElementById("headIndexFeedback");

    if (score === total) {

        feedback.style.color = "green";
        feedback.innerHTML = `✔ Excellent! All Femur Head indices are correct. (${score}/4)`;

    } else {

        feedback.style.color = "red";
        feedback.innerHTML = `
            ✖ Some calculations are incorrect.<br>
            Score: ${score}/4
        `;
    }
}

/* ==============================
   INITIAL LOAD
============================== */

setMode("max_length");
