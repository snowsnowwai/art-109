const phrases = [
    "You're not good enough.",
    "You're not an artist.",
    "You have no friends.",
    "You could be doing more.",
    "You should be spending your time better.",
    "You should be getting better grades.",
    "You should be expanding your horizons more.",
    "You should be looking at jobs.",
    "What are you doing after you graduate?",
    "What are your life plans?",
    "You should be spending more time with your family.",
    "Why don't you know what you're doing in your life?",
    "What field do you want to work in?",
    "Your porfolio should be better."
];

function choosePhrase(current) {
    let index = Math.floor(Math.random() * phrases.length);
    if (phrases[index] === current) {
        index = (index + 1) % phrases.length;
    }
    return phrases[index];
}

const main = document.querySelector("main");
let layer = 1;

const lipBounds = { left: 0.08, top: 0.31, right: 0.9, bottom: 0.7 };

function lipBox(left, top, width, height, angle) {
    const x0 = left + width * lipBounds.left;
    const y0 = top + height * lipBounds.top;
    const x1 = left + width * lipBounds.right;
    const y1 = top + height * lipBounds.bottom;
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([x, y]) => {
        const dx = x - centerX;
        const dy = y - centerY;
        const rx = centerX + dx * cos - dy * sin;
        const ry = centerY + dx * sin + dy * cos;
        minX = Math.min(minX, rx);
        maxX = Math.max(maxX, rx);
        minY = Math.min(minY, ry);
        maxY = Math.max(maxY, ry);
    });
    return { left: minX, top: minY, right: maxX, bottom: maxY };
}

function overlaps(a, b) {
    const gap = 6;
    return !(a.right + gap <= b.left || b.right + gap <= a.left || a.bottom + gap <= b.top || b.bottom + gap <= a.top);
}

function onScreen(box) {
    return box.left >= 0 && box.top >= 0 && box.right <= window.innerWidth && box.bottom <= window.innerHeight;
}

function placedLipBox(mouth) {
    return lipBox(
        parseFloat(mouth.style.left),
        parseFloat(mouth.style.top),
        mouth.offsetWidth,
        mouth.offsetHeight,
        parseFloat(mouth.style.rotate) || 0
    );
}

function otherLipBoxes(mouth) {
    return [...document.querySelectorAll(".mouth")]
        .filter((other) => other !== mouth && other.style.left !== "")
        .map(placedLipBox);
}

function canPlace(left, top, width, height, angle, others) {
    const box = lipBox(left, top, width, height, angle);
    return onScreen(box) && !others.some((other) => overlaps(box, other));
}

function applySize(mouth) {
    if (!mouth.dataset.scale) {
        mouth.dataset.scale = Math.random().toFixed(3);
    }
    const scale = Number(mouth.dataset.scale);
    const min = Math.min(170, Math.max(100, window.innerWidth * 0.12));
    const max = Math.min(540, Math.max(min + 70, window.innerWidth * 0.4));
    mouth.style.width = `${Math.round(min + scale * (max - min))}px`;
}

function randomAngle() {
    return Math.random() * 80 - 40;
}

function scatter(mouth) {
    applySize(mouth);
    const width = mouth.offsetWidth;
    const height = mouth.offsetHeight;
    const others = otherLipBoxes(mouth);
    const minLeft = -lipBounds.left * width;
    const maxLeft = window.innerWidth - lipBounds.right * width;
    const minTop = -lipBounds.top * height;
    const maxTop = window.innerHeight - lipBounds.bottom * height;
    const spots = [];
    const step = 24;

    for (let top = minTop; top <= maxTop; top += step) {
        for (let left = minLeft; left <= maxLeft; left += step) {
            spots.push({ left, top });
        }
    }

    for (let i = spots.length - 1; i > 0; i--) {
        const swap = Math.floor(Math.random() * (i + 1));
        const current = spots[i];
        spots[i] = spots[swap];
        spots[swap] = current;
    }

    let placed = null;
    for (let i = 0; i < spots.length && !placed; i++) {
        const spot = spots[i];
        const angles = [randomAngle(), randomAngle(), 0];
        const angle = angles.find((candidate) => canPlace(spot.left, spot.top, width, height, candidate, others));
        if (angle !== undefined) {
            placed = { left: spot.left, top: spot.top, angle };
        }
    }

    if (!placed) {
        const spanX = Math.max(0, maxLeft - minLeft);
        const spanY = Math.max(0, maxTop - minTop);
        placed = {
            left: minLeft + Math.random() * spanX,
            top: minTop + Math.random() * spanY,
            angle: randomAngle()
        };
    }

    mouth.style.left = `${placed.left}px`;
    mouth.style.top = `${placed.top}px`;
    mouth.style.rotate = `${placed.angle.toFixed(1)}deg`;
    mouth.style.zIndex = String(layer++);
}

function keepOnScreen(mouth) {
    const width = mouth.offsetWidth;
    const height = mouth.offsetHeight;
    const angle = parseFloat(mouth.style.rotate) || 0;
    let left = parseFloat(mouth.style.left) || 0;
    let top = parseFloat(mouth.style.top) || 0;
    const box = lipBox(left, top, width, height, angle);
    if (box.left < 0) {
        left -= box.left;
    }
    if (box.top < 0) {
        top -= box.top;
    }
    const moved = lipBox(left, top, width, height, angle);
    if (moved.right > window.innerWidth) {
        left -= moved.right - window.innerWidth;
    }
    if (moved.bottom > window.innerHeight) {
        top -= moved.bottom - window.innerHeight;
    }
    mouth.style.left = `${left}px`;
    mouth.style.top = `${top}px`;
}

function createMouth() {
    const mouth = document.createElement("div");
    mouth.className = "mouth";
    mouth.innerHTML = `
        <img class="closed" src="media/closer-lips.png" alt="Closed lips">
        <img class="open" src="media/open-lips.png" alt="">
        <p class="phrase"></p>
    `;
    prepareMouth(mouth);
    return mouth;
}

function prepareMouth(mouth) {
    const phrase = mouth.querySelector(".phrase");
    phrase.textContent = choosePhrase("");
    let closed = false;

    mouth.addEventListener("mouseenter", () => {
        closed = false;
        mouth.style.zIndex = String(layer++);
        phrase.classList.add("is-visible");
    });

    mouth.addEventListener("mouseleave", () => {
        closed = true;
        phrase.classList.remove("is-visible");
    });

    phrase.addEventListener("transitionend", (event) => {
        if (event.propertyName !== "opacity" || !closed) {
            return;
        }
        closed = false;
        phrase.textContent = choosePhrase(phrase.textContent);
        const added = createMouth();
        main.append(added);
        scatter(added);
    });
}

document.querySelectorAll(".mouth").forEach((mouth) => {
    prepareMouth(mouth);
    scatter(mouth);
});

window.addEventListener("resize", () => {
    document.querySelectorAll(".mouth").forEach((mouth) => {
        applySize(mouth);
        keepOnScreen(mouth);
    });
});
