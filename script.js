console.log("✅ Game ECO-QUEST: 7 Mini-Games HOTS siap!");

// Tentukan target skor untuk menang
const TARGET_SKOR = 100; 

// ==========================================
// 1. DATABASE SOAL (SEMUA MINI-GAME)
// ==========================================
const challenges = {
    1: { 
        type: "categorize", 
        title: "Pos 1 - Dampak Kepunahan Pengurai", 
        question: "Jika seluruh bakteri pengurai mati, kelompokkan dampak berikut ke keranjang yang tepat!", 
        categories: ["Terjadi", "Tidak Terjadi"],
        items: [
            { name: "Bangkai Menumpuk", icon: "🍂", category: "Terjadi" },
            { name: "Siklus Hara Terputus", icon: "🔄", category: "Terjadi" },
            { name: "Tanah Makin Subur", icon: "🌱", category: "Tidak Terjadi" }
        ],
        explanation: "Jika pengurai mati, bangkai akan menumpuk dan siklus hara terputus. Tanah tidak akan subur karena tidak ada zat hara." 
    },
    2: { 
        type: "matching", 
        title: "Pos 2 - Simbiosis Ekosistem", 
        question: "Klik makhluk hidup, lalu klik jenis hubungan simbiosis yang tepat!", 
        pairs: [
            { item: "Kerbau & Jalak", itemIcon: "🐃🐦", target: "Mutualisme", targetIcon: "🤝" },
            { item: "Benalu & Pohon", itemIcon: "🌿🌳", target: "Parasitisme", targetIcon: "🩸" }
        ],
        explanation: "Kerbau dan Jalak saling menguntungkan (Mutualisme). Benalu mengambil makanan dari pohon inang (Parasitisme)." 
    },
    3: { 
        type: "sequence", 
        title: "Pos 3 - Susun Rantai Makanan", 
        question: "Klik gambar di bawah, lalu klik kotak '?' sesuai urutan rantai makanan di sawah (dari Produsen ke Konsumen Puncak)!", 
        correctOrder: ["🌾", "🐀", "🐍"], 
        explanation: "Urutan yang benar: Padi (🌾) -> Tikus (🐀) -> Ular (🐍). Energi mengalir dari produsen ke konsumen." 
    },
    4: { 
        type: "categorize", 
        title: "Pos 4 - Klasifikasi Tingkat Tinggi", 
        question: "Masukkan gambar ke keranjang yang tepat! Hati-hati, ada yang menjebak!", 
        categories: ["Makhluk Hidup", "Benda Mati"],
        items: [
            { name: "Jamur", icon: "🍄", category: "Makhluk Hidup" },
            { name: "Bakteri", icon: "🦠", category: "Makhluk Hidup" },
            { name: "Air", icon: "💧", category: "Benda Mati" },
            { name: "Sinar Matahari", icon: "☀️", category: "Benda Mati" }
        ],
        explanation: "Jamur dan Bakteri adalah makhluk hidup (biotik). Air dan Sinar Matahari adalah benda mati (abiotik)." 
    },
    5: { 
        type: "sequence", 
        title: "Pos 5 - Rantai Makanan Kompleks", 
        question: "Susun urutan rantai makanan tingkat lanjut (4 komponen) dari yang terendah hingga Konsumen Puncak!", 
        correctOrder: ["🌾", "🐀", "🐍", "🦅"], 
        explanation: "Padi (Produsen) -> Tikus (Konsumen I) -> Ular (Konsumen II) -> Elang (Konsumen Puncak)." 
    },
    6: { 
        type: "visual_choice", 
        title: "Pos 6 - Dampak Pestisida", 
        question: "Petani membasmi semua belalang dengan pestisida. Pilih gambar yang menunjukkan nasib populasi katak di sawah!", 
        options: [
            { name: "Katak Menurun Drastis", icon: "🐸📉" },
            { name: "Katak Meningkat Pesat", icon: "🐸📈" },
            { name: "Katak Berpindah Jadi Ikan", icon: "🐸➡️🐟" },
            { name: "Katak Makan Padi", icon: "🐸🌾" }
        ], 
        answer: "Katak Menurun Drastis", 
        explanation: "Katak memakan belalang. Jika belalang habis, katak kehilangan sumber makanan dan populasinya menurun drastis." 
    },
    7: { 
        type: "matching", 
        title: "Pos 7 - Keseimbangan Ekosistem", 
        question: "Jika populasi ular diburu habis, klik hewan lalu klik dampak populasinya!", 
        pairs: [
            { item: "Populasi Katak", itemIcon: "🐸", target: "Meningkat Pesat", targetIcon: "📈" },
            { item: "Populasi Belalang", itemIcon: "🦗", target: "Menurun Tajam", targetIcon: "📉" }
        ],
        explanation: "Tanpa ular, katak tidak punya predator sehingga jumlahnya meledak. Katak yang banyak akan memakan lebih banyak belalang, sehingga populasi belalang menurun." 
    }
};

let currentPosition = 0, score = 0, isMoving = false, selectedItem = null;
let answered = false; // Pengaman agar skor tidak dihitung berulang
const MAX_POS = Object.keys(challenges).length;

// ==========================================
// 2. FUNGSI DASAR (MULAI, DADU, PION)
// ==========================================
function startGame() {
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    setTimeout(() => updatePawnPosition(currentPosition), 100);
}

window.onload = function() {
    const mapContainer = document.getElementById('map-container');
    if (!mapContainer) return;

    // Daftar ikon unik (FontAwesome)
    const posIcons = {
        0: '<i class="fa-solid fa-flag-checkered"></i>',
        1: '<i class="fa-solid fa-bacterium"></i>',
        2: '<i class="fa-solid fa-handshake"></i>',
        3: '<i class="fa-solid fa-wheat-awn"></i>',
        4: '<i class="fa-solid fa-leaf"></i>',
        5: '<i class="fa-solid fa-dove"></i>',
        6: '<i class="fa-solid fa-bug"></i>',
        7: '<i class="fa-solid fa-scale-balanced"></i>'
    };

    // Buat kotak Start
    let startDiv = document.createElement('div'); 
    startDiv.className = 'pos'; 
    startDiv.id = 'pos-0'; 
    startDiv.innerHTML = posIcons[0]; 
    mapContainer.appendChild(startDiv);

    // Buat kotak Pos 1 sampai 7
    for(let i = 1; i <= MAX_POS; i++){ 
        let posDiv = document.createElement('div'); 
        posDiv.className = 'pos'; 
        posDiv.id = 'pos-' + i; 
        posDiv.innerHTML = posIcons[i]; 
        mapContainer.appendChild(posDiv); 
    }

    setTimeout(() => updatePawnPosition(0), 200);
}

function rollDice() {
    if (isMoving) return;
    document.getElementById('roll-btn').disabled = true;
    const dice = Math.floor(Math.random() * 6) + 1;
    document.getElementById('dice-result').innerText = "Angka: " + dice;
    let newPosition = currentPosition + dice;
    if (newPosition > MAX_POS) newPosition = MAX_POS; // Berhenti maksimal di Pos 7
    
    isMoving = true;
    let step = currentPosition + 1;
    const moveInterval = setInterval(() => {
        if (step > newPosition) {
            clearInterval(moveInterval); isMoving = false; currentPosition = newPosition;
            
            // Jika berhenti di Pos 1-7, buka tantangan
            if (currentPosition > 0 && currentPosition <= MAX_POS) {
                openChallenge(currentPosition);
            }
            return;
        }
        updatePawnPosition(step); step++;
    }, 400);
}

function updatePawnPosition(pos) {
    const pawn = document.getElementById('pawn');
    const mapContainer = document.getElementById('map-container');
    const targetElement = document.getElementById('pos-' + pos);
    
    if (targetElement && pawn) {
        const containerRect = mapContainer.getBoundingClientRect();
        const targetRect = targetElement.getBoundingClientRect();
        const left = (targetRect.left - containerRect.left) + (targetRect.width / 2) - (pawn.offsetWidth / 2);
        const top = (targetRect.top - containerRect.top) + (targetRect.height / 2) - (pawn.offsetHeight / 2);
        pawn.style.left = left + 'px'; pawn.style.top = top + 'px';
    }
}

// ==========================================
// 3. ROUTER MINI-GAMES
// ==========================================
function openChallenge(pos) {
    const challenge = challenges[pos];
    if (!challenge) return;
    
    answered = false; // Reset status jawaban untuk pos baru
    document.getElementById('challenge-title').innerText = challenge.title;
    document.getElementById('challenge-question').innerText = challenge.question;
    
    const area = document.getElementById('interactive-area');
    area.innerHTML = ''; 
    selectedItem = null;
    
    document.getElementById('feedback').classList.add('hidden');
    document.getElementById('close-modal').classList.add('hidden');

    if (challenge.type === "matching") renderMatching(area, challenge);
    else if (challenge.type === "sequence") renderSequence(area, challenge);
    else if (challenge.type === "categorize") renderCategorize(area, challenge);
    else if (challenge.type === "visual_choice") renderVisualChoice(area, challenge);

    document.getElementById('challenge-modal').classList.remove('hidden');
}

// ==========================================
// 4. MINI-GAME: MATCHING (POS 2 & 7)
// ==========================================
function renderMatching(container, challenge) {
    const matchContainer = document.createElement('div'); matchContainer.className = 'match-container';
    const targetsRow = document.createElement('div'); targetsRow.className = 'match-row';
    const itemsRow = document.createElement('div'); itemsRow.className = 'match-row';
    const shuffledTargets = [...challenge.pairs].sort(() => Math.random() - 0.5);
    
    shuffledTargets.forEach(pair => {
        const targetDiv = document.createElement('div'); targetDiv.className = 'match-target'; targetDiv.dataset.expectedItem = pair.item; 
        targetDiv.innerHTML = `<span>${pair.targetIcon}</span><p>${pair.target}</p>`;
        targetDiv.onclick = function() {
            if (answered) return;
            if (selectedItem && targetDiv.querySelector('.match-item') === null) {
                targetDiv.appendChild(selectedItem); 
                selectedItem.style.border = "2px solid #ccc"; 
                selectedItem = null; 
                checkMatchingAnswer(matchContainer, challenge);
            }
        };
        targetsRow.appendChild(targetDiv);
    });

    const shuffledItems = [...challenge.pairs].sort(() => Math.random() - 0.5);
    shuffledItems.forEach((pair, index) => {
        const itemDiv = document.createElement('div'); itemDiv.className = 'match-item'; itemDiv.id = `match-item-${index}`; itemDiv.dataset.itemName = pair.item;
        itemDiv.innerHTML = `<span>${pair.itemIcon}</span><p>${pair.item}</p>`;
        itemDiv.onclick = function() {
            if (answered) return;
            if (itemDiv.parentElement.classList.contains('match-target')) {
                itemsRow.appendChild(itemDiv);
            } else {
                if (selectedItem) selectedItem.style.border = "2px solid #ccc";
                selectedItem = itemDiv; selectedItem.style.border = "3px solid #4CAF50";
            }
        };
        itemsRow.appendChild(itemDiv);
    });
    matchContainer.appendChild(targetsRow); matchContainer.appendChild(itemsRow); container.appendChild(matchContainer);
}

function checkMatchingAnswer(container, challenge) {
    const targets = container.querySelectorAll('.match-target'); 
    let allFilled = true, isCorrect = true;
    targets.forEach(target => {
        const item = target.querySelector('.match-item');
        if (!item) allFilled = false; 
        else if (item.dataset.itemName !== target.dataset.expectedItem) isCorrect = false;
    });
    if (allFilled) handleScore(isCorrect, challenge.explanation);
}

// ==========================================
// 5. MINI-GAME: SEQUENCE (POS 3 & 5)
// ==========================================
function renderSequence(container, challenge) {
    const dropZonesContainer = document.createElement('div'); dropZonesContainer.className = 'drop-zones';
    for (let i = 0; i < challenge.correctOrder.length; i++) {
        const zone = document.createElement('div'); zone.className = 'drop-zone'; zone.dataset.index = i;
        zone.innerHTML = "<span style='color:#8d6e63; font-size:24px;'>?</span>"; 
        zone.onclick = function() {
            if (answered) return;
            if (selectedItem && zone.querySelector('.draggable') === null) {
                zone.innerHTML = ""; zone.appendChild(selectedItem); 
                selectedItem.style.border = "2px solid #ccc"; selectedItem = null; 
                checkSequenceAnswer(container, challenge);
            }
        };
        dropZonesContainer.appendChild(zone);
    }
    const draggablesContainer = document.createElement('div'); draggablesContainer.className = 'draggable-items';
    const shuffledItems = [...challenge.correctOrder].sort(() => Math.random() - 0.5);
    shuffledItems.forEach((item, index) => {
        const draggable = document.createElement('div'); draggable.className = 'draggable'; draggable.innerText = item; draggable.id = 'drag-' + index;
        draggable.onclick = function() {
            if (answered) return;
            if (draggable.parentElement.classList.contains('drop-zone')) {
                draggable.parentElement.innerHTML = "<span style='color:#8d6e63; font-size:24px;'>?</span>"; 
                draggablesContainer.appendChild(draggable);
            } else {
                if (selectedItem) selectedItem.style.border = "2px solid #ccc"; 
                selectedItem = draggable; selectedItem.style.border = "3px solid #4CAF50"; 
            }
        };
        draggablesContainer.appendChild(draggable);
    });
    container.appendChild(dropZonesContainer); container.appendChild(draggablesContainer);
}

function checkSequenceAnswer(container, challenge) {
    const zones = container.querySelectorAll('.drop-zone'); 
    let allFilled = true, isCorrect = true;
    zones.forEach((zone, index) => {
        if (zone.children.length === 0) allFilled = false;
        else if (zone.children[0].innerText !== challenge.correctOrder[index]) isCorrect = false;
    });
    if (allFilled) handleScore(isCorrect, challenge.explanation);
}

// ==========================================
// 6. MINI-GAME: CATEGORIZE / SORTING (POS 1 & 4)
// ==========================================
function renderCategorize(container, challenge) {
    const catContainer = document.createElement('div'); catContainer.className = 'categorize-container';
    const targetsRow = document.createElement('div'); targetsRow.className = 'match-row';
    const itemsRow = document.createElement('div'); itemsRow.className = 'match-row';

    challenge.categories.forEach(catName => {
        const targetDiv = document.createElement('div'); targetDiv.className = 'match-target cat-target'; 
        targetDiv.dataset.category = catName;
        targetDiv.innerHTML = `<p>${catName}</p>`;
        targetDiv.onclick = function() {
            if (answered) return;
            if (selectedItem && selectedItem.dataset.category === catName) {
                targetDiv.appendChild(selectedItem); 
                selectedItem.style.border = "2px solid #ccc"; 
                selectedItem = null; 
                checkCategorizeAnswer(catContainer, challenge);
            } else if (selectedItem && selectedItem.dataset.category !== catName) {
                alert("Salah tempat! Coba kategori lain.");
            }
        };
        targetsRow.appendChild(targetDiv);
    });

    const shuffledItems = [...challenge.items].sort(() => Math.random() - 0.5);
    shuffledItems.forEach((item, index) => {
        const itemDiv = document.createElement('div'); itemDiv.className = 'match-item'; itemDiv.id = `cat-item-${index}`; 
        itemDiv.dataset.category = item.category; itemDiv.dataset.name = item.name;
        itemDiv.innerHTML = `<span>${item.icon}</span><p>${item.name}</p>`;
        itemDiv.onclick = function() {
            if (answered) return;
            if (itemDiv.parentElement.classList.contains('cat-target')) {
                itemsRow.appendChild(itemDiv);
            } else {
                if (selectedItem) selectedItem.style.border = "2px solid #ccc";
                selectedItem = itemDiv; selectedItem.style.border = "3px solid #4CAF50";
            }
        };
        itemsRow.appendChild(itemDiv);
    });

    catContainer.appendChild(targetsRow); catContainer.appendChild(itemsRow); container.appendChild(catContainer);
}

function checkCategorizeAnswer(container, challenge) {
    const targets = container.querySelectorAll('.cat-target');
    let totalItemsPlaced = 0;
    targets.forEach(target => { totalItemsPlaced += target.querySelectorAll('.match-item').length; });
    if (totalItemsPlaced === challenge.items.length) {
        handleScore(true, challenge.explanation);
    }
}

// ==========================================
// 7. MINI-GAME: VISUAL CHOICE (POS 6)
// ==========================================
function renderVisualChoice(container, challenge) {
    const gridContainer = document.createElement('div'); gridContainer.className = 'visual-grid';
    const shuffledOptions = [...challenge.options].sort(() => Math.random() - 0.5);
    
    shuffledOptions.forEach(opt => {
        const btn = document.createElement('div'); 
        btn.className = 'visual-btn'; 
        btn.innerHTML = `<span>${opt.icon}</span><p>${opt.name}</p>`;
        btn.onclick = function() {
            if (answered) return;
            gridContainer.querySelectorAll('.visual-btn').forEach(b => {
                b.style.pointerEvents = 'none';
                if (b.querySelector('p').innerText === challenge.answer) {
                    b.style.border = "4px solid #4CAF50"; b.style.backgroundColor = "#e8f5e9";
                }
            });
            if (opt.name === challenge.answer) { 
                handleScore(true, challenge.explanation); 
            } else {
                btn.style.border = "4px solid #f44336"; btn.style.backgroundColor = "#ffebee";
                handleScore(false, challenge.explanation);
            }
        };
        gridContainer.appendChild(btn);
    });
    container.appendChild(gridContainer);
}

// ==========================================
// 8. FUNGSI SKOR, KAMUS, & LOOPING
// ==========================================
function handleScore(isCorrect, explanation) {
    if (answered) return; // Mencegah skor dihitung dua kali
    answered = true;

    const feedbackDiv = document.getElementById('feedback');
    feedbackDiv.classList.remove('hidden', 'feedback-correct', 'feedback-wrong');
    
    if (isCorrect) {
        score += 10; 
        document.getElementById('score').innerText = score;
        feedbackDiv.innerText = "✅ Tepat sekali! " + explanation; 
        feedbackDiv.classList.add('feedback-correct');
    } else {
        feedbackDiv.innerText = "❌ Belum tepat. " + explanation; 
        feedbackDiv.classList.add('feedback-wrong');
    }
    document.getElementById('close-modal').classList.remove('hidden');
}

function closeChallenge() {
    document.getElementById('challenge-modal').classList.add('hidden');
    
    if (currentPosition === MAX_POS) {
        if (score >= TARGET_SKOR) {
            setTimeout(() => { 
                alert(`🏆 LUAR BIASA! KAMU MENANG!\nKamu mencapai target skor ${TARGET_SKOR}.\nTotal Skor Akhir: ${score}`); 
                location.reload(); 
            }, 500);
        } else {
            setTimeout(() => { 
                alert(`🏁 Putaran Selesai!\nSkor kamu: ${score}. Target skor adalah ${TARGET_SKOR}.\nAyo lanjut ke putaran berikutnya!`);
                currentPosition = 0; 
                updatePawnPosition(0); 
                document.getElementById('roll-btn').disabled = false;
            }, 500);
        }
    } else {
        document.getElementById('roll-btn').disabled = false; 
    }
}

function openKamus() { document.getElementById('kamus-modal').classList.remove('hidden'); }
function closeKamus() { document.getElementById('kamus-modal').classList.add('hidden'); }