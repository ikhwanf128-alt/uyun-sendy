document.addEventListener("DOMContentLoaded", () => {
    const urlParams = new URLSearchParams(window.location.search);

    // 1. Ambil Nama Tamu dari URL (?to=Nama+Tamu)
    const guestParam = urlParams.get("to");
    const guestName = guestParam ? guestParam.replace(/\+/g, " ").trim() : "";
    const guestNameEl = document.getElementById("guest-name");
    const senderNameInput = document.getElementById("sender-name");

    if (guestName) {
        if (guestNameEl) guestNameEl.textContent = guestName;
        if (senderNameInput) senderNameInput.value = guestName;
    }

    // 2. Tombol Buka Undangan & Kontrol Musik Latar
    const cover = document.getElementById("cover");
    const mainContent = document.getElementById("main-content");
    const btnOpen = document.getElementById("btn-open");
    const bgMusic = document.getElementById("bg-music");
    const musicToggle = document.getElementById("music-toggle");
    let isPlaying = false;

    function updateMusicButton() {
        if (!musicToggle) return;
        musicToggle.textContent = isPlaying ? "♫ Musik: On" : "♫ Musik: Off";
        musicToggle.classList.toggle("muted", !isPlaying);
    }

    async function playMusic() {
        if (!bgMusic) return;
        try {
            await bgMusic.play();
            isPlaying = true;
        } catch {
            isPlaying = false;
        }
        updateMusicButton();
    }

    if (btnOpen) {
        btnOpen.addEventListener("click", () => {
            if (cover) cover.classList.add("fade-out");
            if (mainContent) mainContent.classList.remove("hidden");
            if (musicToggle) musicToggle.classList.remove("hidden");
            playMusic();

            setTimeout(() => {
                if (cover) cover.style.display = "none";
                revealOnScroll();
            }, 800);
        });
    }

    if (musicToggle && bgMusic) {
        musicToggle.addEventListener("click", async () => {
            if (isPlaying) {
                bgMusic.pause();
                isPlaying = false;
                updateMusicButton();
            } else {
                await playMusic();
            }
        });
    }

    // 3. Countdown Timer menuju 21 Januari 2027 pukul 10:00 WIB
    const targetDate = new Date("2027-01-21T10:00:00+07:00").getTime();
    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    function setCountdownText(d, h, m, s) {
        if (daysEl) daysEl.textContent = d;
        if (hoursEl) hoursEl.textContent = h;
        if (minutesEl) minutesEl.textContent = m;
        if (secondsEl) secondsEl.textContent = s;
    }

    function updateCountdown() {
        const distance = targetDate - Date.now();
        if (distance < 0) {
            setCountdownText("00", "00", "00", "00");
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setCountdownText(
            String(days).padStart(2, "0"),
            String(hours).padStart(2, "0"),
            String(minutes).padStart(2, "0"),
            String(seconds).padStart(2, "0")
        );
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // 4. Animasi Scroll (Reveal)
    const reveals = document.querySelectorAll(".reveal");

    function revealOnScroll() {
        const windowHeight = window.innerHeight;
        reveals.forEach((el) => {
            if (el.getBoundingClientRect().top < windowHeight - 80) {
                el.classList.add("active");
            }
        });
    }

    window.addEventListener("scroll", revealOnScroll, { passive: true });

    // 5. Form Ucapan & RSVP (localStorage + Konfirmasi WhatsApp)
    const rsvpForm = document.getElementById("rsvp-form");
    const wishesList = document.getElementById("wishes-list");

    const waRecipients = {
        uyun: { label: "Uyun", phone: "6288232824489" },
        sendi: { label: "Sendi", phone: "6281803920925" }
    };

    const defaultWishes = [
        {
            name: "Keluarga Besar",
            status: "Hadir",
            message: "Selamat menempuh hidup baru Uyun & Sendi. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah."
        }
    ];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }

    function getWishes() {
        try {
            const stored = localStorage.getItem("uyun_sendi_wishes");
            return stored ? JSON.parse(stored) : defaultWishes;
        } catch {
            return defaultWishes;
        }
    }

    function renderWishes() {
        if (!wishesList) return;
        const wishes = getWishes();
        wishesList.innerHTML = "";

        wishes.forEach((w) => {
            const card = document.createElement("div");
            card.className = "wish-card";
            card.innerHTML = `
                <div class="wish-header">
                    <span class="wish-name">${escapeHtml(w.name)}</span>
                    <span class="wish-status">${escapeHtml(w.status)}</span>
                </div>
                <p class="wish-message">${escapeHtml(w.message)}</p>
            `;
            wishesList.appendChild(card);
        });
    }

    if (rsvpForm) {
        rsvpForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const statusInput = document.getElementById("attendance");
            const wishInput = document.getElementById("wish-text");
            const targetInput = document.getElementById("wa-target");

            const name = senderNameInput ? senderNameInput.value.trim() : "";
            const status = statusInput ? statusInput.value : "Hadir";
            const message = wishInput ? wishInput.value.trim() : "";
            const targetKey = targetInput && waRecipients[targetInput.value] ? targetInput.value : "uyun";
            if (!name || !message) return;

            const wishes = getWishes();
            wishes.unshift({ name, status, message });
            try {
                localStorage.setItem("uyun_sendi_wishes", JSON.stringify(wishes));
            } catch {
                // Abaikan jika penyimpanan browser penuh atau diblokir
            }

            rsvpForm.reset();
            if (senderNameInput && guestName) senderNameInput.value = guestName;
            renderWishes();

            const recipient = waRecipients[targetKey];
            const waText =
                `Assalamu'alaikum ${recipient.label}, saya ${name} konfirmasi ${status.toLowerCase()} ` +
                `pada undangan pernikahan Uyun & Sendi (21 Januari 2027).\n\nUcapan: ${message}`;
            const waUrl = `https://wa.me/${recipient.phone}?text=${encodeURIComponent(waText)}`;
            window.open(waUrl, "_blank", "noopener,noreferrer");
        });
    }

    renderWishes();

    // 6. Salin Nomor Rekening
    const copyButtons = document.querySelectorAll(".btn-copy");

    copyButtons.forEach((btn) => {
        btn.addEventListener("click", async () => {
            const targetId = btn.getAttribute("data-target");
            const accountEl = targetId ? document.getElementById(targetId) : null;
            if (!accountEl) return;

            const accountNumber = accountEl.textContent.trim();

            try {
                await navigator.clipboard.writeText(accountNumber);
            } catch {
                const tempInput = document.createElement("input");
                tempInput.value = accountNumber;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand("copy");
                document.body.removeChild(tempInput);
            }

            const originalText = btn.textContent;
            btn.textContent = "Tersalin ✓";
            btn.classList.add("copied");

            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove("copied");
            }, 2000);
        });
    });
});
