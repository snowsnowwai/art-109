const likeButtons = document.querySelectorAll(".like-action");

likeButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const post = button.closest(".post");
        const count = post.querySelector(".like-count");
        const wasLiked = button.getAttribute("aria-pressed") === "true";
        const isLiked = !wasLiked;

        button.setAttribute("aria-pressed", String(isLiked));
        button.setAttribute("aria-label", isLiked ? "Hiss" : "Mrrp");
        button.classList.toggle("liked", isLiked);
        button.querySelector(".like-label").textContent = isLiked ? "Prrrr" : "Mrrp";
        count.textContent = String(Number(count.textContent) + (isLiked ? 1 : -1));

        if (isLiked && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            burstCats(button);
        }
    });
});

function burstCats(button) {
    const cats = ["🐱", "🐈", "😺", "😸", "🐈‍⬛", "😽", "😻", "🐱"];
    const burst = document.createElement("span");
    burst.className = "cat-burst";
    burst.setAttribute("aria-hidden", "true");

    cats.forEach((cat, index) => {
        const angle = (Math.PI * 2 * index) / cats.length;
        const distance = index % 2 === 0 ? 34 : 25;
        const particle = document.createElement("span");

        particle.className = "cat-particle";
        particle.textContent = cat;
        particle.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
        particle.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
        particle.style.setProperty("--rotation", `${index * 45 - 90}deg`);
        burst.append(particle);
    });

    burst.addEventListener("animationend", (event) => {
        event.target.remove();

        if (burst.childElementCount === 0) {
            burst.remove();
        }
    });

    button.append(burst);
}
