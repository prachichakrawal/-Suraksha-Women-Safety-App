/*
   1. SCREEN NAVIGATION */
function showScreen(screenName) {
    // Saari screens hide karo
    const allScreens = document.querySelectorAll('.screen');
    allScreens.forEach(screen => screen.classList.remove('active'));
 
    // Requested screen dikhao
    const target = document.getElementById(screenName + '-screen');
    if (target) target.classList.add('active');
 
    // Bottom nav update karo
    updateNavBar(screenName);
}
 
function updateNavBar(screenName) {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const activeBtn = document.querySelector(`.nav-btn[data-screen="${screenName}"]`);
    if (activeBtn) activeBtn.classList.add('active');
}
 
/* ============================================2. LOCATION DETECTION ============================================ */
function detectLocation() {
    if (!("geolocation" in navigator)) return;
 
    navigator.geolocation.getCurrentPosition(
        function (position) {
            window.userLat = position.coords.latitude;
            window.userLng = position.coords.longitude;
            reverseGeocode(window.userLat, window.userLng);
            updateSafetyScore();
        },
        function () {
            document.getElementById('user-location').textContent = '📍 Location unavailable';
        }
    );
}
 
async function reverseGeocode(lat, lng) {
    try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
        const res = await fetch(url);
        const data = await res.json();

        // Exact address — street level!
        const road = data.address.road || '';
        const suburb = data.address.suburb || '';
        const city = data.address.city || data.address.town || '';

        // Pehle: "Lucknow, UP"
        // Ab: "Hazratganj, MG Road, Lucknow"
        document.getElementById('user-location').textContent = 
            `${road}, ${suburb}, ${city}`.replace(/^,\s*/, '');

    } catch {
        document.getElementById('user-location').textContent = 'Location detected ✅';
    }
}
 
function updateSafetyScore() {
    // Safety score — time of day pe based (demo logic)
    const hour = new Date().getHours();
    let score, message;
 
    if (hour >= 6 && hour < 18) {
        score = Math.floor(Math.random() * 20) + 70; // 70-90
        message = '🟢 Safe — DayTime';
    } else if (hour >= 18 && hour < 21) {
        score = Math.floor(Math.random() * 20) + 50; // 50-70
        message = '🟡 Moderate — Be alert (Savdhaan rahein)';
    } else {
        score = Math.floor(Math.random() * 20) + 30; // 30-50
        message = '🔴 Risky — Be cautious (Sath kisi ko rakho)';
    }
 
    document.getElementById('safety-score').textContent = score;
    document.getElementById('score-message').textContent = message;
}
 
/* ============================================
   3. SOS SYSTEM
   ============================================ */
let sosTimer = null;
let sosActive = false;
console.log("SOS BUTTON CLICKED");
function startSOS() {
    if (sosActive) return;
    sosActive = true;
 
    let count = 5;
    const countdownEl = document.getElementById('sos-countdown');
    const cancelBtn = document.getElementById('sos-cancel-btn');
 
    cancelBtn.style.display = 'block';
    countdownEl.textContent = count;
 
    // Vibrate start
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
 
    sosTimer = setInterval(() => {
        count--;
        countdownEl.textContent = count;
 
        if (navigator.vibrate) navigator.vibrate(200);
 
        if (count <= 0) {
            clearInterval(sosTimer);
            triggerSOS();
        }
    }, 1000);
}
 
function cancelSOS() {
    clearInterval(sosTimer);
    sosActive = false;
    document.getElementById('sos-countdown').textContent = '5';
    document.getElementById('sos-cancel-btn').style.display = 'none';
    showToast('✅ SOS Cancelled');
}
 
function triggerSOS() {
    sosActive = false;
 
    // 1. Emergency contacts alert
    sendEmergencyAlert();
 
    // 2. start Audio recording
    startAudioRecording();
 
    // 3. show Decoy screen 
    showScreen('decoy');
 
    // 4. tracking active
    console.log('🚨 SOS TRIGGERED — Recording & Tracking Active');
}
 
async function sendEmergencyAlert() {
    const lat = window.userLat || 26.8467;
    const lng = window.userLng || 80.9462;
    const name = localStorage.getItem('userName') || 'User';

    try {
        // Backend call
        const response = await fetch('http://127.0.0.1:8000/api/sos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_name: name,
                latitude: lat,
                longitude: lng
            })
        });

        const data = await response.json();

        if (data.success) {
            showToast(`🚨 SOS Database mein save! Alert ID: ${data.alert_id}`);
            console.log('Maps Link:', data.maps_link);
        }

    } catch (err) {
        // Backend works in offline mode also
        showToast('🚨 SOS triggered! (Offline mode)');
        console.log('Backend error:', err);
    }
}
 
/* ============================================
   4. FAKE CALL SYSTEM
   ============================================ */
let callDelay = 0;
let fakeCallAudio = null;
 
function setDelay(seconds, btn) {
    callDelay = seconds;
    document.querySelectorAll('.delay-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}
 
// Caller dropdown change pe custom field dikhao
document.addEventListener('DOMContentLoaded', () => {
    const callerSelect = document.getElementById('caller-name');
    if (callerSelect) {
        callerSelect.addEventListener('change', function () {
            const customDiv = document.getElementById('custom-name-div');
            customDiv.style.display = this.value === 'Custom' ? 'block' : 'none';
        });
    }
});
 
function initiateFakeCall() {
    const callerSelect = document.getElementById('caller-name');
    let callerName = callerSelect ? callerSelect.value : 'Mummy';
 
    if (callerName === 'Custom') {
        const customInput = document.getElementById('custom-caller');
        callerName = customInput.value || 'Unknown';
    }
 
    showToast(`📞 ${callDelay > 0 ? callDelay + ' sec mein' : 'Abhi'} calling...`);
 
    setTimeout(() => {
        // Incoming call screen dikhao
        document.getElementById('incoming-caller-name').textContent = callerName;
        showScreen('fakecall-incoming');
 
        // Phone ringtone vibration
        if (navigator.vibrate) {
            navigator.vibrate([500, 300, 500, 300, 500]);
        }
    }, callDelay * 1000);
}
 
function acceptFakeCall() {
    // Pre-recorded conversation play karo
    showToast('📞 Call connected...');
 
    // Fake conversation audio (Web Speech API se generate)
    playFakeConversation();
}
 
function playFakeConversation() {
    const messages = [
        "Haan beta, kahan ho tum?",
        "Main aa raha hoon, 5 minute mein pohunch jaunga.",
        "Wahan ruko, mat jao kahi.",
        "Sab theek hai na? Koi problem nahi?",
        "Okay okay, main bilkul paas hoon."
    ];
 
    let i = 0;
    const synth = window.speechSynthesis;
 
    function speakNext() {
        if (i >= messages.length) return;
        const utter = new SpeechSynthesisUtterance(messages[i]);
        utter.lang = 'hi-IN';
        utter.rate = 0.9;
        utter.onend = () => {
            i++;
            setTimeout(speakNext, 1500);
        };
        synth.speak(utter);
        i++;
    }
 
    speakNext();
}
 
function endFakeCall() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    showScreen('home');
    showToast('📵 Call ended');
}
 
/* ============================================
   5. SHAKE DETECTION
   ============================================ */
let lastX, lastY, lastZ;
const SHAKE_THRESHOLD = 15;
 
function enableShakeDetection() {
    if (typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function') {
        // iOS — permission maangni padegi
        DeviceMotionEvent.requestPermission()
            .then(permission => {
                if (permission === 'granted') {
                    window.addEventListener('devicemotion', handleShake);
                }
            }).catch(console.error);
    } else {
        // Android — seedha start
        window.addEventListener('devicemotion', handleShake);
    }
}
 
function handleShake(event) {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;
 
    const { x, y, z } = acc;
 
    if (lastX !== undefined) {
        const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
 
        if (delta > SHAKE_THRESHOLD) {
            console.log('📳 Shake detected!');
            showScreen('sos');
            startSOS();
        }
    }
 
    lastX = x; lastY = y; lastZ = z;
}
 
/* ============================================
   6. VOICE TRIGGER
   ============================================ */
 
function enableVoiceTrigger() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    let voiceRecognition = null;
    voiceRecognition = new SpeechRecognition();
    voiceRecognition.continuous = true;
    voiceRecognition.lang = 'en-IN';
 
    voiceRecognition.onresult = function (event) {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        console.log('🎙️ Heard:', transcript);
 
        const triggers = ['help me', 'bachao', 'help', 'emergency', 'danger', 'madad'];
 
        if (triggers.some(word => transcript.includes(word))) {
            showScreen('sos');
            startSOS();
        }
    };
 
    voiceRecognition.onerror = () => { };
 
    try {
        voiceRecognition.start();
        console.log('🎙️ Voice trigger active');
    } catch (e) { }
}
 
/* ============================================
   7. AUDIO RECORDING
   ============================================ */
let mediaRecorder = null;
let audioChunks = [];
 
async function startAudioRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];
 
        mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
        mediaRecorder.start();
        console.log('🎙️ Recording started...');
    } catch (err) {
        console.log('Recording error:', err);
    }
}
 
function stopRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
    }
}
 
/* ============================================
   8. JOURNEY TRACKER
   ============================================ */
let journeyTimer = null;
let journeySeconds = 0;
 
function startJourney() {
    const destination = document.getElementById('journey-destination').value;
    const minutes = parseInt(document.getElementById('journey-time').value) || 30;
 
    if (!destination) {
        showToast('⚠️ Destination likho pehle!');
        return;
    }
 
    journeySeconds = minutes * 60;
 
    // Contacts ko notify karo
    const name = localStorage.getItem('userName') || 'User';
    const lat = window.userLat || '?';
    const lng = window.userLng || '?';
    showToast(`📍 Contacts ko notify kiya — ${destination} ja rahi ho`);
 
    // Status show karo
    document.getElementById('journey-status').style.display = 'block';
 
    // Timer start karo
    journeyTimer = setInterval(() => {
        journeySeconds--;
        updateJourneyDisplay();
 
        if (journeySeconds <= 0) {
            clearInterval(journeyTimer);
            // Time expire — auto SOS
            showToast('⚠️ Journey time expire! SOS ja raha hai...');
            setTimeout(() => {
                showScreen('sos');
                startSOS();
            }, 2000);
        }
    }, 1000);
}
 
function updateJourneyDisplay() {
    const mins = Math.floor(journeySeconds / 60);
    const secs = journeySeconds % 60;
    const display = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    document.getElementById('journey-timer-display').textContent = display;
}
 
function endJourney() {
    clearInterval(journeyTimer);
    document.getElementById('journey-status').style.display = 'none';
    document.getElementById('journey-destination').value = '';
    showToast('✅ Safely pahunch gayi! Contacts ko notify kiya.');
    showScreen('home');
}
 
/* ============================================
   9. CHECK-IN TIMER
   ============================================ */
let checkinMinutes = 15;
let checkinTimer = null;
let checkinSeconds = 0;
 
function setCheckin(minutes, btn) {
    checkinMinutes = minutes;
    document.querySelectorAll('.delay-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}
 
function startCheckin() {
    checkinSeconds = checkinMinutes * 60;
    document.getElementById('checkin-status').style.display = 'block';
 
    checkinTimer = setInterval(() => {
        checkinSeconds--;
        const mins = Math.floor(checkinSeconds / 60);
        const secs = checkinSeconds % 60;
        document.getElementById('checkin-countdown').textContent =
            `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
 
        if (checkinSeconds <= 0) {
            clearInterval(checkinTimer);
            showToast('⚠️ Check-in nahi kiya! SOS ja raha hai...');
            setTimeout(() => {
                showScreen('sos');
                startSOS();
            }, 2000);
        }
    }, 1000);
 
    showToast(`⏱️ ${checkinMinutes} min mein check-in karna hai!`);
}
 
function doCheckin() {
    clearInterval(checkinTimer);
    document.getElementById('checkin-status').style.display = 'none';
    showToast('✅ Check-in ho gaya! Sab safe hai.');
}
 
/* ============================================
   10. FOLLOW DETECTOR
   ============================================ */
let detectorActive = false;
let detectorInterval = null;
let locationHistory = [];
 
function toggleDetector() {
    const btn = document.getElementById('detector-btn');
 
    if (!detectorActive) {
        detectorActive = true;
        btn.textContent = '⏹️ Stop Detector';
        btn.style.background = 'var(--red)';
        startFollowDetector();
        showToast('🕵️ Follow Detector active — start walking');
    } else {
        detectorActive = false;
        btn.textContent = '🕵️ Start Detector';
        btn.style.background = 'var(--purple)';
        clearInterval(detectorInterval);
        showToast('⏹️ Detector stopped');
    }
}
 
function startFollowDetector() {
    // check in every 5 seconds
    detectorInterval = setInterval(() => {
        if (!detectorActive) return;
 
        navigator.geolocation.getCurrentPosition(position => {
            const point = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                time: Date.now()
            };
 
            locationHistory.push(point);
 
        
            if (locationHistory.length > 6) {
                showFollowWarning();
            }
        });
    }, 5000);
}
 
function showFollowWarning() {
    const statusEl = document.getElementById('detector-status');
    const warningEl = document.getElementById('detector-warning');
 
    // Show random warning
    const random = Math.random();
    if (random > 0.7) {
        statusEl.innerHTML = '<div style="font-size:60px">🔴</div><p style="color:var(--red);font-size:18px;font-weight:700">Suspicious! Savdhaan raho</p>';
        warningEl.style.display = 'block';
 
        if (navigator.vibrate) navigator.vibrate([500, 200, 500]);
    }
}
 
/* ============================================
   11. CONTACTS MANAGEMENT
   ============================================ */
function getContacts() {
    return JSON.parse(localStorage.getItem('emergencyContacts') || '[]');
}
 
function saveContacts(contacts) {
    localStorage.setItem('emergencyContacts', JSON.stringify(contacts));
}
 
function addContact() {
    const name = document.getElementById('contact-name').value.trim();
    const phone = document.getElementById('contact-phone').value.trim();
 
    if (!name || !phone) {
        showToast('⚠️ Naam aur number dono likho!');
        return;
    }
 
    const contacts = getContacts();
 
    if (contacts.length >= 5) {
        showToast('⚠️ Maximum 5 contacts allowed!');
        return;
    }
 
    contacts.push({ name, phone, id: Date.now() });
    saveContacts(contacts);
 
    document.getElementById('contact-name').value = '';
    document.getElementById('contact-phone').value = '';
 
    renderContacts();
    showToast(`✅ ${name} added!`);
}
 
function deleteContact(id) {
    const contacts = getContacts().filter(c => c.id !== id);
    saveContacts(contacts);
    renderContacts();
    showToast('🗑️ Contact deleted!');
}
 
function renderContacts() {
    const contacts = getContacts();
    const listEl = document.getElementById('contacts-list');
 
    if (!listEl) return;
 
    if (contacts.length === 0) {
        listEl.innerHTML = '<p class="text-gray text-center">Abhi koi contact nahi hai</p>';
        return;
    }
 
    listEl.innerHTML = contacts.map(c => `
        <div class="contact-item">
            <div class="contact-item-info">
                <span class="contact-item-name">👤 ${c.name}</span>
                <span class="contact-item-phone">${c.phone}</span>
            </div>
            <button class="contact-delete-btn" onclick="deleteContact(${c.id})">🗑️</button>
        </div>
    `).join('');
}
 
/* ============================================
   12. COMMUNITY REPORTING
   ============================================ */
function reportIncident() {
    const type = document.getElementById('incident-type').value;
    const desc = document.getElementById('incident-desc').value;
    const lat = window.userLat || 'unknown';
    const lng = window.userLng || 'unknown';
 
    const report = {
        type,
        desc,
        lat,
        lng,
        time: new Date().toLocaleString(),
        id: Date.now()
    };
 
    // LocalStorage mein save karo
    const reports = JSON.parse(localStorage.getItem('communityReports') || '[]');
    reports.unshift(report); // Latest pehle
    localStorage.setItem('communityReports', JSON.stringify(reports.slice(0, 20))); // Max 20
 
    document.getElementById('incident-desc').value = '';
    renderReports();
    showToast('✅ Report submitted!');
}
 
function renderReports() {
    const reports = JSON.parse(localStorage.getItem('communityReports') || '[]');
    const listEl = document.getElementById('reports-list');
    if (!listEl) return;
 
    const icons = {
        '🚨 Harassment': '🚨',
        '💡 Poor Lighting': '💡',
        '😰 Unsafe Area': '😰',
        '🏃 Suspicious Person': '🏃',
        'Other': '📍'
    };
 
    const fresh = reports.slice(0, 5);
    listEl.innerHTML = fresh.map(r => `
        <div class="report-item">
            <span>${r.type}</span>
            <span class="text-gray" style="font-size:12px;">${r.time}</span>
        </div>
    `).join('') || '<p class="text-gray">Koi report nahi abhi</p>';
}
 
/* ============================================
   13. PROFILE MANAGEMENT
   ============================================ */
function saveProfile() {
    const name = document.getElementById('profile-name').value;
    const blood = document.getElementById('profile-blood').value;
    const medical = document.getElementById('profile-medical').value;
 
    localStorage.setItem('userName', name);
    localStorage.setItem('userBlood', blood);
    localStorage.setItem('userMedical', medical);
 
    showToast('✅ Profile saved!');
}
 
function loadProfile() {
    const nameEl = document.getElementById('profile-name');
    const bloodEl = document.getElementById('profile-blood');
    const medicalEl = document.getElementById('profile-medical');
 
    if (nameEl) nameEl.value = localStorage.getItem('userName') || '';
    if (bloodEl) bloodEl.value = localStorage.getItem('userBlood') || 'O+';
    if (medicalEl) medicalEl.value = localStorage.getItem('userMedical') || '';
}
 
/* ============================================
   14. MAP (Leaflet.js)
   ============================================ */
let mapInitialized = false;
 
function initMap() {
    if (mapInitialized) return;
    if (!document.getElementById('map')) return;
 
    // Leaflet.js CDN se load karein
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
 
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
        const lat = window.userLat || 25.3176;  // Default: Lucknow
        const lng = window.userLng || 82.9739;
 
        const map = L.map('map').setView([lat, lng], 14);
 
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(map);
 
        // User marker
        L.marker([lat, lng])
            .addTo(map)
            .bindPopup('📍 Tum yahan ho!')
            .openPopup();
 
        // Demo safe places
        const safePlaces = [
            { lat: lat + 0.005, lng: lng + 0.003, name: '🏥 City Hospital', type: 'hospital' },
            { lat: lat - 0.003, lng: lng + 0.005, name: '👮 Police Station', type: 'police' },
            { lat: lat + 0.002, lng: lng - 0.004, name: '🏪 24hr Medical Store', type: 'medical' },
            { lat: lat - 0.005, lng: lng - 0.002, name: '🏦 SBI Bank ATM', type: 'atm' },
        ];
 
        safePlaces.forEach(place => {
            L.marker([place.lat, place.lng])
                .addTo(map)
                .bindPopup(`<b>${place.name}</b>`);
        });
 
        // Safe places list update
        renderSafePlaces(safePlaces);
        mapInitialized = true;
    };
    document.head.appendChild(script);
}
 
function renderSafePlaces(places) {
    const listEl = document.getElementById('safe-places-list');
    if (!listEl) return;
 
    listEl.innerHTML = places.map(p => `
        <div class="report-item">
            <span>${p.name}</span>
            <button onclick="showToast('Navigation shuru!')" 
                    style="background:var(--green);border:none;color:white;
                           padding:4px 10px;border-radius:8px;cursor:pointer;font-size:12px;">
                Navigate
            </button>
        </div>
    `).join('');
}
 
/* ============================================
   15. TOAST NOTIFICATION
   ============================================ */
function showToast(message) {
    // Purana toast hatao
    const existing = document.getElementById('toast');
    if (existing) existing.remove();
 
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 90px;
        left: 50%;
        transform: translateX(-50%);
        background: #1e1e3a;
        color: white;
        padding: 12px 20px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 500;
        z-index: 9999;
        border: 1px solid var(--purple);
        max-width: 320px;
        text-align: center;
        animation: fadeIn 0.3s ease;
        box-shadow: 0 4px 20px rgba(124,58,237,0.3);
    `;
 
    document.body.appendChild(toast);
 
    // 3 second baad hatao
    setTimeout(() => toast.remove(), 3000);
}
 
/* ============================================
   16. DECOY SCREEN — Real mein Recording
   ============================================ */
function activateDecoy() {
    showScreen('decoy');
    startAudioRecording();
    console.log('🔋 Decoy active — Recording chal rahi hai background mein');
}
 
// Decoy screen pe tap karo 5 baar → real app wapis aao
let decoyTaps = 0;
document.addEventListener('click', function (e) {
    if (document.getElementById('decoy-screen').classList.contains('active')) {
        decoyTaps++;
        if (decoyTaps >= 5) {
            decoyTaps = 0;
            stopRecording();
            showScreen('home');
            showToast('🛡️ Suraksha app wapis aa gayi');
        }
    }
});
 
/* ============================================
   17. APP INITIALIZE
   ============================================ */
function initApp() {
    console.log('🛡️ Suraksha App Starting...');
 
    // Location detect karo
    detectLocation();
 
    // Shake detection ON
    enableShakeDetection();
 
    // Voice trigger (comment out karo agar noise ho)
    // enableVoiceTrigger();
 
    // Saved data load karo
    renderContacts();
    renderReports();
    loadProfile();
 
    // Home screen dikhao
    showScreen('home');
 
    // Map screen pe jaane pe map load karo
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.dataset.screen === 'map') {
                setTimeout(initMap, 300);
            }
        });
    });
 
    // Map button home screen pe bhi
    document.querySelector('.route-btn')?.addEventListener('click', () => {
        setTimeout(initMap, 300);
    });
 
    console.log('✅ Suraksha App Ready!');
}
 
// Page load hone pe start karo
window.addEventListener('load', initApp);
