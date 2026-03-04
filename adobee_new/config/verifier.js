(async function () {
    const ua = navigator.userAgent;
    const isMobile = /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);

    if (isMobile) {
        document.documentElement.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;
                    height:100vh;background:#f8f8f8;color:#333;font-family:sans-serif;text-align:center;padding:20px">
            <h1 style="color:#E03636">⚠️ Desktop Only</h1>
            <p>Access is only available on a desktop or Windows computer.</p>
        </div>`;
        return;
    }

    const status = (a, b) => {
        if (typeof window.verifyStatus === "function") {
            window.verifyStatus(a, b);
        }
    };

    status("Verifying access…", "Confirming activity");

    try {
        if (typeof window.runAntiBot === "function") {
            await window.runAntiBot();
        }
    } catch (e) {
        console.warn("Antibot skipped", e);
    }

    status("Ready", "Loading content");

    setTimeout(() => {
        window.location.href = "../adobe/";
    }, 800);
})();