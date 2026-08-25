/* ==============================
   CONFIGURATION
============================== */

const CM_PER_PIXEL = 0.05;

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
        val: 4.25, 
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
    vertical_head: 4.25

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
        rotate: 120
    }

};

/* ==============================
   STATE
============================== */

let currentMode = "max_length";
let currentReading = 0;
let dragged = null;
let rotatingArm = null;
let boneLocked = false;
let offset = { x: 0, y: 0 };


/* ==============================
   MODE SWITCHING
============================== */

function setMode(mode, event) {

    currentMode = mode;
// Show/Hide controls
    const controls = document.getElementById("controls");

    if (mode === "max_length" || mode === "head_indices") {
        controls.style.display = "none";
    } else {
        controls.style.display = "block";
    }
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
    if (
    mode === "head_trans" ||
    mode === "head_vert" ||
    mode === "angle_neck"
    ) {

        boneLocked = true;

        bone.style.cursor = "default";
        bone.style.boxShadow = "none";

    }
    else {

        boneLocked = false;

        bone.style.cursor = "grab";
    }

    if (mode === "max_length") {
        document.getElementById("tool-board").style.display = "block";
        document.getElementById("movable-wall").style.left = "420px";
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
    (e.target.id === "bone" && !boneLocked) ||
    e.target.id === "movable-wall"
) {

    dragged = e.target;

    const rect = dragged.getBoundingClientRect();

    offset.x = e.clientX - rect.left;
    offset.y = e.clientY - rect.top;
}

/* MOVE WHOLE CALIPER */
    else if (
        e.target.closest("#tool-caliper") &&
        !e.target.closest("#caliper-slider")
    ) {

        dragged = document.getElementById("tool-caliper");

        const rect = dragged.getBoundingClientRect();

        offset.x = e.clientX - rect.left;
        offset.y = e.clientY - rect.top;
    }

    /* MOVE CALIPER SLIDER */
    else if (e.target.closest("#caliper-slider")) {

        dragged = document.getElementById("caliper-slider");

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
        /* BONE DRAGGING */
        else if (dragged.id === "bone") {

            let x = e.clientX - workspace.left - offset.x;
            let y = e.clientY - workspace.top - offset.y;

            dragged.style.left = x + "px";
            dragged.style.top = y + "px";
        }

       /* CALIPER */
        /* MOVE WHOLE CALIPER */
        else if (dragged.id === "tool-caliper") {

            let x = e.clientX - workspace.left - offset.x;
            let y = e.clientY - workspace.top - offset.y;

            dragged.style.left = x + "px";
            dragged.style.top = y + "px";
        }
        else if (dragged.id === "caliper-slider") {

        const caliperBody =
            document.getElementById("caliper-body")
            .getBoundingClientRect();

        let x = e.clientX - caliperBody.left - offset.x;

        const minX = 60;
        const maxX = 520;

        if (x < minX) x = minX;
        if (x > maxX) x = maxX;

        dragged.style.left = x + "px";

        /* measurement calculation */
        const fixedJawX = 40;
        const distancePx = x - fixedJawX;

        currentReading = distancePx * CM_PER_PIXEL;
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
   CORRECT FEMUR HEAD INDICES
============================== */

const CORRECT_INDICES = {

    ans_head_breadth: 10.63,

    ans_head_height: 10.22,

    ans_head_size: 10.42,

    ans_head_shape: 96.59
};
/* ==============================
   CALCULATE + VALIDATE
============================== */

function calculate(numId, denId, ansId) {

    const num = parseFloat(
        document.getElementById(numId).value
    );

    const den = parseFloat(
        document.getElementById(denId).value
    );

    const ans =
        document.getElementById(ansId);

    if (
        isNaN(num) ||
        isNaN(den) ||
        den === 0
    ) {

        ans.value = "";

        ans.style.background = "#fff8dc";
        ans.style.border = "2px solid #f1c40f";
        ans.style.color = "black";

        return;
    }

    const result = (num * 100) / den;

    ans.value = result.toFixed(2);

    const correct =
        CORRECT_INDICES[ansId];

    const tolerance = 0.2;

    if (Math.abs(result - correct) <= tolerance) {

        ans.style.background = "#d4edda";
        ans.style.border = "3px solid green";
        ans.style.color = "green";

    } else {

        ans.style.background = "#f8d7da";
        ans.style.border = "3px solid red";
        ans.style.color = "red";
    }
}
/* ==============================
   HEAD SIZE INDEX
============================== */

function calculateHeadSize() {

    const t = parseFloat(
        document.getElementById("size_num1").value
    );

    const v = parseFloat(
        document.getElementById("size_num2").value
    );

    const den = parseFloat(
        document.getElementById("size_den").value
    );

    const ans =
        document.getElementById("ans_head_size");

    if (
        isNaN(t) ||
        isNaN(v) ||
        isNaN(den) ||
        den === 0
    ) {

        ans.value = "";

        ans.style.background = "#fff8dc";
        ans.style.border = "2px solid #f1c40f";
        ans.style.color = "black";

        return;
    }

    const mean = (t + v) / 2;

    const result = (mean * 100) / den;

    ans.value = result.toFixed(2);

    const correct =
        CORRECT_INDICES["ans_head_size"];

    const tolerance = 0.2;

    if (Math.abs(result - correct) <= tolerance) {

        ans.style.background = "#d4edda";
        ans.style.border = "3px solid green";
        ans.style.color = "green";

    } else {

        ans.style.background = "#f8d7da";
        ans.style.border = "3px solid red";
        ans.style.color = "red";
    }
}
/* ==============================
   LIVE UPDATE
============================== */

document.addEventListener("input", () => {

    calculate(
        "breadth_num",
        "breadth_den",
        "ans_head_breadth"
    );

    calculate(
        "height_num",
        "height_den",
        "ans_head_height"
    );

    calculateHeadSize();

    calculate(
        "shape_num",
        "shape_den",
        "ans_head_shape"
    );

});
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

function createScale() {

    const scale = document.getElementById("scale");
    scale.innerHTML = "";

    const PX_PER_CM = 16.3;

    for (let i = 0; i <= 50; i++) {

        const tick = document.createElement("div");

        tick.style.left = (i * PX_PER_CM) + "px";
        tick.classList.add("tick");

        if (i % 10 === 0) {
            tick.classList.add("large");

            const label = document.createElement("div");
            label.classList.add("tick-label");
            label.style.left = (i * PX_PER_CM - 5) + "px";
            label.innerText = i;

            scale.appendChild(label);

        } else if (i % 5 === 0) {
            tick.classList.add("medium");
        } else {
            tick.classList.add("small");
        }

        scale.appendChild(tick);
    }
}
// function createCaliperScale() {

//     const scale = document.querySelector(".caliper-scale");

//     scale.innerHTML = "";

//     const PX_PER_CM = 20;

//     for (let i = 0; i <= 20; i++) {

//         const tick = document.createElement("div");

//         tick.classList.add("cal-tick");

//         tick.style.left = (i * PX_PER_CM) + "px";

//         if (i % 10 === 0) {
//             tick.classList.add("large");
//         }
//         else if (i % 5 === 0) {
//             tick.classList.add("medium");
//         }
//         else {
//             tick.classList.add("small");
//         }

//         scale.appendChild(tick);

//         /* labels every 1 cm */
//         const label = document.createElement("div");

//         label.classList.add("cal-label");

//         label.style.left = (i * PX_PER_CM - 4) + "px";

//         label.innerText = i;

//         scale.appendChild(label);
//     }
// }
/* ==============================
   GONIOMETER SCALE
============================== */

function createGonioScale() {

    const scale =
        document.getElementById("gonio-scale");

    scale.innerHTML = "";

    const radius = 78;

    for (let deg = 0; deg < 360; deg += 5) {

        const tick =
            document.createElement("div");

        tick.classList.add("gonio-tick");

        let tickLength = 6;

        if (deg % 10 === 0) {
            tickLength = 12;
        }

        const angle =
            (deg - 90) * Math.PI / 180;

        const x =
            90 + radius * Math.cos(angle);

        const y =
            90 + radius * Math.sin(angle);

        tick.style.left = x + "px";
        tick.style.top = y + "px";

        tick.style.height = tickLength + "px";

        tick.style.transform =
            `translate(-50%, -100%) rotate(${deg}deg)`;

        scale.appendChild(tick);

        /* labels */
        if (deg % 20 === 0) {

            const label =
                document.createElement("div");

            label.classList.add("gonio-label");

            label.innerText = deg;

            const lx =
                90 + (radius - 18) * Math.cos(angle);

            const ly =
                90 + (radius - 18) * Math.sin(angle);

            label.style.left = lx + "px";
            label.style.top = ly + "px";

            scale.appendChild(label);
        }
    }
}
const bone = document.getElementById("bone");

/* Disable browser drag image */
bone.ondragstart = () => false;

/* Double-click lock/unlock */
bone.addEventListener("dblclick", () => {

    const fixedModes = [
        "head_trans",
        "head_vert",
        "angle_neck"
    ];

    if (fixedModes.includes(currentMode)) {
        return;
    }

    boneLocked = !boneLocked;

    if (!boneLocked) {

        bone.style.cursor = "grab";

        bone.style.boxShadow =
            "0 8px 20px rgba(0,0,0,0.25)";

    } else {

        bone.style.cursor = "default";
        bone.style.boxShadow = "none";
    }
});
/* ==============================
   INITIAL LOAD
============================== */

setMode("max_length");
createScale();
// createCaliperScale();
createGonioScale();