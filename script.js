document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Navigation
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));

    // 2. Live Call Monitor (Start & Stop Buttons + Real-Time AI Speech Alert)
    const startMonitorBtn = document.getElementById("startMonitorBtn");
    const stopMonitorBtn = document.getElementById("stopMonitorBtn");
    const callTimer = document.getElementById("callTimer");
    const callModeSelect = document.getElementById("callModeSelect");
    const liveBadge = document.getElementById("liveBadge");
    const alertStateBadge = document.getElementById("alertStateBadge");
    const waveBars = document.getElementById("waveBars");
    const waveStatusText = document.getElementById("waveStatusText");
    const liveCaptionText = document.getElementById("liveCaptionText");

    const aiScoreText = document.getElementById("aiScoreText");
    const aiScoreBar = document.getElementById("aiScoreBar");
    const tremorText = document.getElementById("tremorText");
    const tremorBar = document.getElementById("tremorBar");
    const coercionText = document.getElementById("coercionText");
    const coercionBar = document.getElementById("coercionBar");
    const engineLog = document.getElementById("engineLog");

    // Alert Toast Elements
    const aiAlertToast = document.getElementById("aiAlertToast");
    const aiAlertDetail = document.getElementById("aiAlertDetail");
    const dismissAlertBtn = document.getElementById("dismissAlertBtn");
    const emergencyFreezeBtn = document.getElementById("emergencyFreezeBtn");

    let monitorInterval = null;
    let timerInterval = null;
    let secondsElapsed = 0;

    const scenarios = {
        ai_clone: {
            captions: [
                "\"Dad, I'm at the city hospital... my phone battery is dying...\"",
                "\"Please transfer ₹45,000 urgently to this UPI ID right now, don't call back!\""
            ],
            aiScore: 96.8,
            tremor: "12% (Synthetic Flatness)",
            tremorPct: 12,
            coercion: 94.0,
            isAI: true,
            alertMsg: "96.8% AI Voice Clone match detected! Vocal breath pauses are missing.",
            log: {
                status: "CRITICAL_AI_VOICE_DETECTED",
                model_signature: "Neural Vocoder Artifacts Found",
                ai_probability: "96.8%",
                recommended_action: "Hang up immediately & call relative directly."
            }
        },
        bank_scam: {
            captions: [
                "\"Good afternoon, calling from your bank's KYC compliance desk...\"",
                "\"Share the 6-digit OTP sent to your mobile or your account will be blocked in 10 minutes.\""
            ],
            aiScore: 78.4,
            tremor: "34% (Scripted Cadence)",
            tremorPct: 34,
            coercion: 97.5,
            isAI: true,
            alertMsg: "78.4% AI / Scripted Vishing Voice detected requesting sensitive OTP!",
            log: {
                status: "HIGH_RISK_BANK_IMPERSONATION",
                triggers: ["otp_harvesting", "account_freeze_threat"],
                ai_probability: "78.4%",
                recommended_action: "Blocked OTP overlay & notified user."
            }
        },
        human_safe: {
            captions: [
                "\"Hey Aditya, just checking what time you're coming home for dinner tonight.\"",
                "\"Call me once you finish your classes.\""
            ],
            aiScore: 2.4,
            tremor: "98% (Natural Human Tremor)",
            tremorPct: 98,
            coercion: 6.0,
            isAI: false,
            alertMsg: "",
            log: {
                status: "VERIFIED_HUMAN_CALLER",
                voiceprint_match: "Trusted Family Profile #01",
                ai_probability: "2.4%",
                recommended_action: "Safe to continue conversation."
            }
        }
    };

    function formatTime(sec) {
        const m = String(Math.floor(sec / 60)).padStart(2, "0");
        const s = String(sec % 60).padStart(2, "0");
        return `${m}:${s}`;
    }

    startMonitorBtn.addEventListener("click", () => {
        const mode = callModeSelect.value;
        const data = scenarios[mode];

        startMonitorBtn.disabled = true;
        stopMonitorBtn.disabled = false;
        secondsElapsed = 0;
        callTimer.textContent = "00:00";

        liveBadge.textContent = "● Monitoring Live";
        liveBadge.className = "status-pill live";
        waveBars.classList.add("active");
        waveStatusText.textContent = "Capturing 16kHz live voice frames...";
        liveCaptionText.textContent = data.captions[0];
        engineLog.textContent = "// Stream started...\n// Analyzing pitch harmonics & breathing intervals...";

        timerInterval = setInterval(() => {
            secondsElapsed++;
            callTimer.textContent = formatTime(secondsElapsed);
            if (secondsElapsed === 2) {
                liveCaptionText.textContent = data.captions[1];
            }
        }, 1000);

        monitorInterval = setTimeout(() => {
            // Update Telemetry Meters
            aiScoreText.textContent = `${data.aiScore}%`;
            aiScoreBar.style.width = `${data.aiScore}%`;
            aiScoreBar.style.backgroundColor = data.isAI ? "#d92d20" : "#0d8a64";

            tremorText.textContent = data.tremor;
            tremorBar.style.width = `${data.tremorPct}%`;
            tremorBar.style.backgroundColor = data.tremorPct < 50 ? "#d92d20" : "#0d8a64";

            coercionText.textContent = `${data.coercion}%`;
            coercionBar.style.width = `${data.coercion}%`;
            coercionBar.style.backgroundColor = data.coercion > 60 ? "#d92d20" : "#0d8a64";

            engineLog.textContent = JSON.stringify(data.log, null, 2);

            if (data.isAI) {
                alertStateBadge.textContent = "🚨 AI VOICE DETECTED";
                alertStateBadge.className = "status-pill danger";
                aiAlertDetail.textContent = data.alertMsg;
                aiAlertToast.classList.remove("hidden");
            } else {
                alertStateBadge.textContent = "✔ Verified Human";
                alertStateBadge.className = "status-pill live";
                aiAlertToast.classList.add("hidden");
            }
        }, 1800);
    });

    stopMonitorBtn.addEventListener("click", () => {
        clearInterval(timerInterval);
        clearTimeout(monitorInterval);

        startMonitorBtn.disabled = false;
        stopMonitorBtn.disabled = true;
        waveBars.classList.remove("active");
        liveBadge.textContent = "● Stopped";
        liveBadge.className = "status-pill idle";
        waveStatusText.textContent = `Monitor stopped at ${callTimer.textContent}. Ready for next call.`;
        engineLog.textContent += "\n// Session closed cleanly.";
    });

    dismissAlertBtn.addEventListener("click", () => aiAlertToast.classList.add("hidden"));

    // Custom Audio File Scan
    document.getElementById("scanFileBtn").addEventListener("click", () => {
        const fileInput = document.getElementById("audioUpload");
        if (!fileInput.files.length) {
            engineLog.textContent = "⚠️ Please select an audio file (.mp3 or .wav) first.";
            return;
        }
        const fileName = fileInput.files[0].name;
        aiScoreText.textContent = "89.2%";
        aiScoreBar.style.width = "89.2%";
        aiScoreBar.style.backgroundColor = "#d92d20";
        alertStateBadge.textContent = "🚨 AI Artifacts Found";
        alertStateBadge.className = "status-pill danger";
        aiAlertDetail.textContent = `Uploaded file "${fileName}" shows 89.2% synthetic vocoder artifacts.`;
        aiAlertToast.classList.remove("hidden");
        engineLog.textContent = JSON.stringify({
            scanned_file: fileName,
            verdict: "SYNTHETIC_AUDIO_DETECTED",
            confidence: "89.2%"
        }, null, 2);
    });

    // 3. Defense Suite Widgets (Duress Vault, UPI Freeze, Caller Lookup)
    document.getElementById("armDuressBtn").addEventListener("click", () => {
        const val = document.getElementById("duressPhraseInput").value.trim();
        const feedback = document.getElementById("duressFeedback");
        if (val) {
            feedback.textContent = `✔ Armed with phrase: "${val}"`;
            feedback.style.color = "#0d8a64";
        }
    });

    let upiLocked = false;
    const upiLockStatus = document.getElementById("upiLockStatus");
    const toggleUpiLockBtn = document.getElementById("toggleUpiLockBtn");

    function setUpiLock(lock) {
        upiLocked = lock;
        if (upiLocked) {
            upiLockStatus.textContent = "🔒 UPI Frozen (30m Safe Mode)";
            upiLockStatus.className = "lock-state locked";
            toggleUpiLockBtn.textContent = "Unlock UPI";
        } else {
            upiLockStatus.textContent = "🔓 UPI Active";
            upiLockStatus.className = "lock-state unlocked";
            toggleUpiLockBtn.textContent = "Activate Freeze";
        }
    }

    toggleUpiLockBtn.addEventListener("click", () => setUpiLock(!upiLocked));
    emergencyFreezeBtn.addEventListener("click", () => {
        setUpiLock(true);
        aiAlertToast.classList.add("hidden");
        alert("🔒 Emergency UPI & Bank Outgoing Freeze Activated for 30 Minutes!");
    });

    document.getElementById("lookupPhoneBtn").addEventListener("click", () => {
        const num = document.getElementById("lookupPhoneInput").value.trim();
        const res = document.getElementById("lookupResult");
        if (!num) {
            res.textContent = "⚠️ Enter a phone number first.";
            return;
        }
        if (num.includes("98210") || num.startsWith("+140")) {
            res.textContent = "🚨 Flagged: 42 reports of AI Bank Impersonation!";
            res.style.color = "#d92d20";
        } else {
            res.textContent = "✅ No AI scam reports found for this number.";
            res.style.color = "#0d8a64";
        }
    });

    // 4. Personal Savings Calculator
    const membersRange = document.getElementById("membersRange");
    const savingsRange = document.getElementById("savingsRange");
    const callsRange = document.getElementById("callsRange");

    function recalcSavings() {
        const m = parseInt(membersRange.value, 10);
        const s = parseInt(savingsRange.value, 10);
        const c = parseInt(callsRange.value, 10);

        document.getElementById("membersBadge").textContent = `${m} ${m === 1 ? "Member" : "Members"}`;
        document.getElementById("savingsBadge").textContent = `₹${s.toLocaleString("en-IN")}`;
        document.getElementById("callsBadge").textContent = `${c} Calls/mo`;

        const exposure = Math.round(s * Math.min(0.55, (c / 150) * 0.35 + m * 0.02));
        const annualPlanCost = m === 1 ? 99 * 12 : 199 * 12;
        const netSaved = Math.max(0, Math.round(exposure * 0.993 - annualPlanCost));
        const roi = Math.max(1, Math.round(netSaved / annualPlanCost));

        document.getElementById("unprotectedLossVal").textContent = `₹${exposure.toLocaleString("en-IN")}`;
        document.getElementById("netSavedVal").textContent = `₹${netSaved.toLocaleString("en-IN")} / yr`;
        document.getElementById("roiSubtext").textContent = `After deducting ₹${annualPlanCost.toLocaleString("en-IN")} annual plan cost (${roi}x ROI)`;
    }

    [membersRange, savingsRange, callsRange].forEach(el => el.addEventListener("input", recalcSavings));
    recalcSavings();

    // 5. Important Notes (Saved in localStorage)
    const noteForm = document.getElementById("noteForm");
    const notesList = document.getElementById("notesList");

    const defaultNotes = [
        { title: "Never Share OTP or UPI PIN", tag: "Critical Rule", body: "Banks and police never ask for OTPs or screen-sharing apps (AnyDesk/TeamViewer) over a phone call." },
        { title: "Verify Family Emergencies", tag: "Critical Rule", body: "If a relative calls crying for urgent money, hang up and dial their saved number directly." }
    ];

    let savedNotes = JSON.parse(localStorage.getItem("voxshield_notes")) || defaultNotes;

    function renderNotes() {
        notesList.innerHTML = "";
        savedNotes.forEach((n, idx) => {
            const card = document.createElement("div");
            card.className = "note-card";
            card.innerHTML = `
                <div>
                    <div class="note-header">
                        <span class="note-tag">${n.tag}</span>
                        <button class="delete-note-btn" data-idx="${idx}" title="Delete Note">×</button>
                    </div>
                    <h4>${n.title}</h4>
                    <p>${n.body}</p>
                </div>
            `;
            notesList.appendChild(card);
        });

        document.querySelectorAll(".delete-note-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                savedNotes.splice(parseInt(btn.dataset.idx, 10), 1);
                localStorage.setItem("voxshield_notes", JSON.stringify(savedNotes));
                renderNotes();
            });
        });
    }

    noteForm.addEventListener("submit", (e) => {
        e.preventDefault();
        savedNotes.unshift({
            title: document.getElementById("noteTitle").value.trim(),
            tag: document.getElementById("noteTag").value,
            body: document.getElementById("noteBody").value.trim()
        });
        localStorage.setItem("voxshield_notes", JSON.stringify(savedNotes));
        noteForm.reset();
        renderNotes();
    });
    renderNotes();

    // 6. Meeting Scheduler
    const meetingForm = document.getElementById("meetingForm");
    const meetingConfirmation = document.getElementById("meetingConfirmation");

    meetingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("meetName").value.trim();
        const topic = document.getElementById("meetTopic").value;
        const date = document.getElementById("meetDate").value;
        const slot = document.getElementById("meetSlot").value;

        document.getElementById("confirmMeetTitle").textContent = topic;
        document.getElementById("confirmMeetDetails").textContent = `Booked for ${name} on ${date} at ${slot}`;
        meetingForm.classList.add("hidden");
        meetingConfirmation.classList.remove("hidden");
    });

    document.getElementById("bookAnotherBtn").addEventListener("click", () => {
        meetingConfirmation.classList.add("hidden");
        meetingForm.classList.remove("hidden");
    });

    // 7. Login System
    const loginModal = document.getElementById("loginModal");
    const openLoginBtn = document.getElementById("openLoginBtn");
    const userProfileChip = document.getElementById("userProfileChip");
    const userDisplayName = document.getElementById("userDisplayName");

    openLoginBtn.addEventListener("click", () => loginModal.classList.remove("hidden"));

    document.getElementById("loginForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("loginName").value.trim();
        userDisplayName.textContent = `👤 ${name}`;
        openLoginBtn.classList.add("hidden");
        userProfileChip.classList.remove("hidden");
        loginModal.classList.add("hidden");
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
        userProfileChip.classList.add("hidden");
        openLoginBtn.classList.remove("hidden");
    });

    // 8. 14-Day Free Trial & Billing Toggle
    const planBillingToggle = document.getElementById("planBillingToggle");
    planBillingToggle.addEventListener("change", () => {
        const yearly = planBillingToggle.checked;
        document.getElementById("monthlyLbl").classList.toggle("active", !yearly);
        document.getElementById("yearlyLbl").classList.toggle("active", yearly);
        document.querySelectorAll(".price-tag .amt").forEach(el => {
            el.textContent = yearly ? el.dataset.y : el.dataset.m;
        });
    });

    const trialModal = document.getElementById("trialModal");
    document.querySelectorAll(".open-trial-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById("trialPlanLabel").textContent = btn.dataset.plan || "Family Shield";
            document.getElementById("trialForm").classList.remove("hidden");
            document.getElementById("trialDoneBox").classList.add("hidden");
            trialModal.classList.remove("hidden");
        });
    });

    document.getElementById("trialForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const key = `VX-TRIAL-${Math.floor(1000 + Math.random() * 9000)}`;
        document.getElementById("trialKeyDisplay").textContent = key;
        document.getElementById("activeLicenseKey").textContent = key;
        document.getElementById("trialForm").classList.add("hidden");
        document.getElementById("trialDoneBox").classList.remove("hidden");
        document.getElementById("trialBanner").classList.remove("hidden");
    });

    document.getElementById("closeBannerBtn").addEventListener("click", () => {
        document.getElementById("trialBanner").classList.add("hidden");
    });

    document.querySelectorAll(".close-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.getElementById(btn.dataset.close).classList.add("hidden");
        });
    });

    // 9. Floating Built-in AI Security Assistant
    const aiChatWindow = document.getElementById("aiChatWindow");
    const toggleChatBtn = document.getElementById("toggleChatBtn");
    const closeChatBtn = document.getElementById("closeChatBtn");
    const chatMessages = document.getElementById("chatMessages");
    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");

    toggleChatBtn.addEventListener("click", () => aiChatWindow.classList.toggle("hidden"));
    closeChatBtn.addEventListener("click", () => aiChatWindow.classList.add("hidden"));

    function replyToUser(text) {
        const userMsg = document.createElement("div");
        userMsg.className = "msg user";
        userMsg.textContent = text;
        chatMessages.appendChild(userMsg);

        const lower = text.toLowerCase();
        let answer = "I can help you check call safety, explain AI voice detection, or help you start a 14-day free trial.";

        if (lower.includes("detect") || lower.includes("work")) {
            answer = "VoxShield scans 16kHz voice frames every 160ms for synthetic vocoder phase artifacts and missing human breath micro-tremors—triggering an instant banner alert if an AI is talking.";
        } else if (lower.includes("otp") || lower.includes("bank")) {
            answer = "⚠️ Hang up immediately! Legitimate banks never ask for an OTP or UPI PIN over a call. You can also click 'Activate Freeze' in the Defense Suite to lock outgoing UPI transfers.";
        } else if (lower.includes("duress") || lower.includes("codeword")) {
            answer = "Your Silent Duress Codeword (default: 'Blue Orchid') lets you trigger a silent emergency SOS with GPS location to family members if you are pressured on a call.";
        } else if (lower.includes("price") || lower.includes("trial") || lower.includes("save")) {
            answer = "You can try any plan free for 14 days! Our Family Shield plan (₹199/mo) protects up to 5 family numbers and typically saves ₹1.2L+ per year in prevented fraud.";
        }

        setTimeout(() => {
            const botMsg = document.createElement("div");
            botMsg.className = "msg bot";
            botMsg.textContent = answer;
            chatMessages.appendChild(botMsg);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 350);
    }

    chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = chatInput.value.trim();
        if (!val) return;
        chatInput.value = "";
        replyToUser(val);
    });

    document.querySelectorAll(".qp-btn").forEach(btn => {
        btn.addEventListener("click", () => replyToUser(btn.dataset.q));
    });
});
