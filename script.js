// Premium Track Inventory Local Database Object Cache
let tracksDatabase = [
    {
        id: 0,
        title: "Neon Horizon",
        artist: "Cyberpunk Rogue",
        category: "electronic",
        cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=300&auto=format&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
    },
    {
        id: 1,
        title: "Midnight Coffee",
        artist: "Lofi Dreamer",
        category: "lofi",
        cover: "https://images.unsplash.com/photo-1518173946687-a4c8a3b1f98e?q=80&w=300&auto=format&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    },
    {
        id: 2,
        title: "The Last Dynasty",
        artist: "Symphonic Master",
        category: "cinematic",
        cover: "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?q=80&w=300&auto=format&fit=crop",
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
    }
];

const FALLBACK_COVER = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop";

// Advanced Structural Playback State Engine Tracking Mapping
let currentTrackId = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let userCustomPlaylistIds = [];
let currentPlaybackRate = 1.0;

// DOM References Matrix Allocation Hooks
const audio = document.getElementById('audio-element');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle-btn');
const repeatBtn = document.getElementById('repeat-btn');
const addToPlaylistBtn = document.getElementById('add-to-playlist-btn');
const disc = document.getElementById('vinyl-disc');
const discCover = document.getElementById('disc-cover');
const trackTitle = document.getElementById('track-title');
const trackArtist = document.getElementById('track-artist');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const volumeSlider = document.getElementById('volume-slider');
const speedSlider = document.getElementById('speed-slider');
const speedIndicator = document.getElementById('speed-indicator');
const trackListContainer = document.getElementById('track-list');
const searchInput = document.getElementById('search-input');
const categoryButtons = document.querySelectorAll('.cat-btn');
const fileInput = document.getElementById('audio-file-input');
const uploadBtn = document.getElementById('upload-trigger-btn');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const sidebarPanel = document.getElementById('sidebar-panel');
const playlistPanel = document.getElementById('playlist-panel');
const themeToggleDesktop = document.getElementById('theme-toggle-desktop');
const themeToggleMobile = document.getElementById('theme-toggle-mobile');

document.addEventListener('DOMContentLoaded', () => {
    loadSavedState();
    renderPlaylist(getCurrentFilteredTracks());
    loadTrack(currentTrackId, false);
    setupEventListeners();
    initializeThemeEngine();
});

function getCurrentFilteredTracks() {
    const query = searchInput ? searchInput.value.toLowerCase() : '';
    const activeBtn = document.querySelector('.cat-btn.active');
    const activeCategory = activeBtn ? activeBtn.dataset.category : 'all';

    return tracksDatabase.filter(track => {
        const matchesSearch = track.title.toLowerCase().includes(query) || track.artist.toLowerCase().includes(query);

        let matchesCategory = false;
        if (activeCategory === 'all') matchesCategory = true;
        else if (activeCategory === 'custom' && track.category === 'custom') matchesCategory = true;
        else if (activeCategory === 'playlist') matchesCategory = userCustomPlaylistIds.includes(track.id);
        else if (track.category === activeCategory) matchesCategory = true;

        return matchesSearch && matchesCategory;
    });
}

function renderPlaylist(tracks) {
    trackListContainer.innerHTML = '';
    if (tracks.length === 0) {
        trackListContainer.innerHTML = '<p style="color:var(--off-white-muted); padding:20px; text-align:center; font-size:13px;">No tracks in view</p>';
        return;
    }

    tracks.forEach((track) => {
        const item = document.createElement('div');
        item.classList.add('track-item');
        if (track.id === currentTrackId) item.classList.add('active-track');

        item.innerHTML = `
            <img src="${track.cover || FALLBACK_COVER}" alt="cover" onerror="this.src='${FALLBACK_COVER}'">
            <div class="track-info">
                <h4>${track.title}</h4>
                <p>${track.artist} <span class="badge">${track.category}</span></p>
            </div>
        `;
        item.addEventListener('click', () => {
            loadTrack(track.id, true);
        });
        trackListContainer.appendChild(item);
    });
}

function loadTrack(id, triggerPlay = true) {
    const track = tracksDatabase.find(t => t.id === id);
    if (!track) return;

    currentTrackId = id;

    if (track.url.startsWith('blob:') || track.url.startsWith('data:')) {
        audio.removeAttribute("crossOrigin");
    } else {
        audio.crossOrigin = "anonymous";
    }

    audio.src = track.url;
    discCover.src = track.cover || FALLBACK_COVER;
    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;

    localStorage.setItem('symphony_current_id', currentTrackId);

    // Apply the user's selected playback speed to the new track source container dynamically
    audio.defaultPlaybackRate = currentPlaybackRate;

    document.querySelectorAll('.track-item').forEach((el, idx) => {
        const currentView = getCurrentFilteredTracks();
        if (currentView[idx]) {
            el.classList.toggle('active-track', currentView[idx].id === currentTrackId);
        }
    });

    if (userCustomPlaylistIds.includes(currentTrackId)) {
        addToPlaylistBtn.classList.add('in-playlist');
        addToPlaylistBtn.innerHTML = `<i class="fa-solid fa-heart"></i> In Playlist`;
    } else {
        addToPlaylistBtn.classList.remove('in-playlist');
        addToPlaylistBtn.innerHTML = `<i class="fa-regular fa-heart"></i> Add to Playlist`;
    }

    if (triggerPlay) {
        playTrack();
    } else {
        progressBar.style.width = '0%';
        currentTimeEl.textContent = "0:00";
    }
}

function playTrack() {
    isPlaying = true;
    audio.play()
        .then(() => {
            playBtn.innerHTML = `<i class="fa-solid fa-pause"></i>`;
            disc.classList.add('playing');
            audio.playbackRate = currentPlaybackRate;
            adjustVinylSpinTempo();
        })
        .catch(() => {
            isPlaying = false;
            playBtn.innerHTML = `<i class="fa-solid fa-play"></i>`;
            disc.classList.remove('playing');
        });
}

function togglePlay() {
    if (isPlaying) {
        isPlaying = false;
        audio.pause();
        playBtn.innerHTML = `<i class="fa-solid fa-play"></i>`;
        disc.classList.remove('playing');
    } else {
        playTrack();
    }
}

function prevTrack() {
    const tracksInView = getCurrentFilteredTracks();
    if (tracksInView.length === 0) return;

    let idx = tracksInView.findIndex(t => t.id === currentTrackId);
    let targetIdx = (idx - 1 + tracksInView.length) % tracksInView.length;

    if (isShuffle) {
        targetIdx = Math.floor(Math.random() * tracksInView.length);
    }

    loadTrack(tracksInView[targetIdx].id, isPlaying);
}

function nextTrack() {
    const tracksInView = getCurrentFilteredTracks();
    if (tracksInView.length === 0) return;

    let idx = tracksInView.findIndex(t => t.id === currentTrackId);
    let targetIdx = (idx + 1) % tracksInView.length;

    if (isShuffle) {
        targetIdx = Math.floor(Math.random() * tracksInView.length);
    }

    loadTrack(tracksInView[targetIdx].id, isPlaying);
}

function handleAudioTrackEnded() {
    if (isRepeat) {
        audio.currentTime = 0;
        playTrack();
    } else {
        nextTrack();
    }
}

function adjustVinylSpinTempo() {
    if (isPlaying) {
        // Tie vinyl animation duration directly to speed modifications for total accuracy
        const calculatedDuration = 15 / currentPlaybackRate;
        disc.style.animationDuration = `${calculatedDuration}s`;
    }
}

function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (!duration) return;

    const progressPercent = (currentTime / duration) * 100;
    progressBar.style.width = `${progressPercent}%`;

    currentTimeEl.textContent = formatTime(currentTime);
    durationTimeEl.textContent = formatTime(duration);
}

function setProgress(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    const duration = audio.duration;
    if (duration) {
        audio.currentTime = (clickX / width) * duration;
    }
}

function formatTime(time) {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function handleUserFileUpload(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
        const trackBlobUrl = URL.createObjectURL(file);
        const cleanTitle = file.name.replace(/\.[^/.]+$/, "");

        const customTrack = {
            id: tracksDatabase.length > 0 ? Math.max(...tracksDatabase.map(t => t.id)) + 1 : 0,
            title: cleanTitle,
            artist: "Local File",
            category: "custom",
            cover: FALLBACK_COVER,
            url: trackBlobUrl
        };

        if (window.jsmediatags) {
            window.jsmediatags.read(file, {
                onSuccess: function (tag) {
                    const tags = tag.tags;
                    if (tags.title) customTrack.title = tags.title;
                    if (tags.artist) customTrack.artist = tags.artist;

                    if (tags.picture) {
                        const data = tags.picture.data;
                        const type = tags.picture.type;
                        let base64String = "";
                        for (let i = 0; i < data.length; i++) {
                            base64String += String.fromCharCode(data[i]);
                        }
                        customTrack.cover = `data:${type};base64,${btoa(base64String)}`;
                    }

                    tracksDatabase.push(customTrack);
                    refreshPlaylistPipeline();
                },
                onError: function () {
                    tracksDatabase.push(customTrack);
                    refreshPlaylistPipeline();
                }
            });
        } else {
            tracksDatabase.push(customTrack);
            refreshPlaylistPipeline();
        }
    });

    event.target.value = '';
}

function refreshPlaylistPipeline() {
    const filtered = getCurrentFilteredTracks();
    renderPlaylist(filtered);

    const newestTrack = tracksDatabase[tracksDatabase.length - 1];
    if (newestTrack) {
        loadTrack(newestTrack.id, true);
    }
}

function handlePlaylistToggle() {
    if (userCustomPlaylistIds.includes(currentTrackId)) {
        userCustomPlaylistIds = userCustomPlaylistIds.filter(id => id !== currentTrackId);
        addToPlaylistBtn.classList.remove('in-playlist');
        addToPlaylistBtn.innerHTML = `<i class="fa-regular fa-heart"></i> Add to Playlist`;
    } else {
        userCustomPlaylistIds.push(currentTrackId);
        addToPlaylistBtn.classList.add('in-playlist');
        addToPlaylistBtn.innerHTML = `<i class="fa-solid fa-heart"></i> In Playlist`;
    }
    localStorage.setItem('symphony_user_playlist', JSON.stringify(userCustomPlaylistIds));

    const activeBtn = document.querySelector('.cat-btn.active');
    if (activeBtn && activeBtn.dataset.category === 'playlist') {
        renderPlaylist(getCurrentFilteredTracks());
    }
}

function toggleVisualAestheticMode() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('symphony_theme_profile', nextTheme);

    const icons = [themeToggleDesktop.querySelector('i'), themeToggleMobile.querySelector('i')];
    const texts = [themeToggleDesktop, themeToggleMobile];

    icons.forEach(icon => {
        if (icon) {
            icon.className = nextTheme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        }
    });

    themeToggleDesktop.innerHTML = nextTheme === 'dark' ? `<i class="fa-solid fa-moon"></i> Dark Aesthetic` : `<i class="fa-solid fa-sun"></i> Light Aesthetic`;
}

function initializeThemeEngine() {
    const savedTheme = localStorage.getItem('symphony_theme_profile') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (savedTheme === 'light') {
        themeToggleDesktop.innerHTML = `<i class="fa-solid fa-sun"></i> Light Aesthetic`;
        if (themeToggleMobile.querySelector('i')) themeToggleMobile.querySelector('i').className = 'fa-solid fa-sun';
    }
}

function loadSavedState() {
    const savedId = localStorage.getItem('symphony_current_id');
    const savedVolume = localStorage.getItem('symphony_volume');
    const savedPlaylist = localStorage.getItem('symphony_user_playlist');

    if (savedId !== null) {
        const idInt = parseInt(savedId, 10);
        if (tracksDatabase.some(t => t.id === idInt)) currentTrackId = idInt;
    }
    if (savedVolume !== null) {
        audio.volume = parseFloat(savedVolume);
        if (volumeSlider) volumeSlider.value = savedVolume;
    } else {
        audio.volume = 0.8;
    }
    if (savedPlaylist !== null) {
        userCustomPlaylistIds = JSON.parse(savedPlaylist);
    }
}

function setupEventListeners() {
    playBtn.addEventListener('click', togglePlay);
    prevBtn.addEventListener('click', prevTrack);
    nextBtn.addEventListener('click', nextTrack);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleAudioTrackEnded);
    progressContainer.addEventListener('click', setProgress);
    addToPlaylistBtn.addEventListener('click', handlePlaylistToggle);
    themeToggleDesktop.addEventListener('click', toggleVisualAestheticMode);
    themeToggleMobile.addEventListener('click', toggleVisualAestheticMode);

    shuffleBtn.addEventListener('click', () => {
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
    });

    repeatBtn.addEventListener('click', () => {
        isRepeat = !isRepeat;
        repeatBtn.classList.toggle('active', isRepeat);
    });

    if (volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
            audio.volume = e.target.value;
            localStorage.setItem('symphony_volume', e.target.value);
        });
    }

    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            currentPlaybackRate = parseFloat(e.target.value);
            audio.playbackRate = currentPlaybackRate;
            speedIndicator.textContent = `${currentPlaybackRate.toFixed(2)}x`;
            adjustVinylSpinTempo();
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            renderPlaylist(getCurrentFilteredTracks());
        });
    }

    categoryButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            const target = e.target.closest('.cat-btn');
            target.classList.add('active');
            renderPlaylist(getCurrentFilteredTracks());

            if (window.innerWidth <= 768) sidebarPanel.classList.remove('open');
        });
    });

    if (fileInput) fileInput.addEventListener('change', handleUserFileUpload);
    if (uploadBtn && fileInput) uploadBtn.addEventListener('click', () => fileInput.click());

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            sidebarPanel.classList.toggle('open');
            if (window.innerWidth > 768 && window.innerWidth <= 1024) {
                playlistPanel.classList.toggle('open');
            }
        });
    }
}