console.log("Welcome to Viper Clone");

// Initialize Variables
let songIndex = 0;
let audioElement = new Audio();
let masterPlay = document.getElementById('masterPlay');
let masterPlayIcon = document.getElementById('masterPlayIcon');
let myProgressBar = document.getElementById('myProgressBar');
let volumeBar = document.getElementById('volumeBar');
let currentSongName = document.getElementById('currentSongName');
let currentTimeDisplay = document.getElementById('currentTime');
let totalDurationDisplay = document.getElementById('totalDuration');
let songsListContainer = document.getElementById('songsList');
let masterPlayAllBtn = document.getElementById('masterPlayAll');
let shuffleBtn = document.getElementById('shuffleBtn');
let currentLikeBtn = document.getElementById('currentLikeBtn');
let isShuffleMode = false;
let likedSongs = new Set();

// Modal Elements
let customModal = document.getElementById('customModal');
let modalTitle = document.getElementById('modalTitle');
let modalInput = document.getElementById('modalInput');
let modalSelect = document.getElementById('modalSelect');
let modalCancelBtn = document.getElementById('modalCancelBtn');
let modalSubmitBtn = document.getElementById('modalSubmitBtn');
let modalCallback = null;

function showModal(title, type, options, callback) {
    if(!customModal) return;
    modalTitle.innerText = title;
    modalCallback = callback;
    
    if(type === 'input') {
        modalInput.style.display = 'block';
        modalInput.value = '';
        modalSelect.style.display = 'none';
        setTimeout(() => modalInput.focus(), 100);
    } else if (type === 'select') {
        modalInput.style.display = 'none';
        modalSelect.style.display = 'block';
        modalSelect.innerHTML = '';
        options.forEach(opt => {
            let option = document.createElement('option');
            option.value = opt;
            option.innerText = opt;
            modalSelect.appendChild(option);
        });
    }
    
    customModal.style.display = 'flex';
}

function hideModal() {
    if(customModal) customModal.style.display = 'none';
    modalCallback = null;
}

if(modalCancelBtn) modalCancelBtn.addEventListener('click', hideModal);
if(modalSubmitBtn) {
    modalSubmitBtn.addEventListener('click', () => {
        let result = null;
        if(modalInput.style.display !== 'none') {
            result = modalInput.value.trim();
        } else {
            result = modalSelect.value;
        }
        
        if(modalCallback) modalCallback(result);
        hideModal();
    });
}

function updateCurrentLikeBtn() {
    if (likedSongs.has(songIndex)) {
        currentLikeBtn.classList.remove('far');
        currentLikeBtn.classList.add('fas', 'liked');
    } else {
        currentLikeBtn.classList.remove('fas', 'liked');
        currentLikeBtn.classList.add('far');
    }
}

currentLikeBtn.addEventListener('click', () => {
    if (likedSongs.has(songIndex)) {
        likedSongs.delete(songIndex);
    } else {
        likedSongs.add(songIndex);
    }
    updateCurrentLikeBtn();
    // Also update the row's like button if it exists
    let activeRowLikeBtn = document.querySelector(`#song-${songIndex} .like-btn`);
    if (activeRowLikeBtn) {
        if (likedSongs.has(songIndex)) {
            activeRowLikeBtn.classList.remove('far');
            activeRowLikeBtn.classList.add('fas', 'liked');
        } else {
            activeRowLikeBtn.classList.remove('fas', 'liked');
            activeRowLikeBtn.classList.add('far');
        }
    }
});

// Function to format time in MM:SS
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    let min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);
    if (sec < 10) {
        sec = `0${sec}`;
    }
    return `${min}:${sec}`;
}

// Render songs into the DOM
function renderSongs() {
    songsListContainer.innerHTML = '';
    songs.forEach((song, i) => {
        // Create a row for each song
        let tr = document.createElement('tr');
        tr.className = 'song-row';
        tr.id = `song-${i}`;

        // Clean up title for display
        let displayTitle = song.title.replace(/_/g, ' ').replace(/-/g, ' ');
        if (displayTitle.length > 40) displayTitle = displayTitle.substring(0, 40) + '...';

        tr.innerHTML = `
            <td class="song-id">${i + 1}</td>
            <td class="song-title-col">
                <div class="song-icon">
                    <i class="fas fa-music"></i>
                </div>
                <div class="song-details-inner">
                    <span class="title-text">${displayTitle}</span>
                    <span class="artist-text">Unknown Artist</span>
                </div>
            </td>
            <td>Various Albums</td>
            <td>May 19, 2026</td>
            <td class="song-like">
                <i class="fa-heart like-btn ${likedSongs.has(i) ? 'fas liked' : 'far'}"></i>
                <i class="fas fa-plus add-to-playlist-btn" style="margin-left:10px; cursor:pointer;" title="Add to Playlist"></i>
            </td>
            <td class="song-duration">--:--</td>
        `;

        let likeBtn = tr.querySelector('.like-btn');
        likeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (likedSongs.has(i)) {
                likedSongs.delete(i);
                likeBtn.classList.remove('fas', 'liked');
                likeBtn.classList.add('far');
            } else {
                likedSongs.add(i);
                likeBtn.classList.remove('far');
                likeBtn.classList.add('fas', 'liked');
            }
            if (songIndex === i) {
                updateCurrentLikeBtn();
            }
        });

        let addToPlaylistBtn = tr.querySelector('.add-to-playlist-btn');
        addToPlaylistBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            let playlistNames = Object.keys(customPlaylists);
            if(playlistNames.length === 0) {
                alert('Create a playlist first from the sidebar!');
                return;
            }
            
            showModal('Add to which playlist?', 'select', playlistNames, (name) => {
                if(name && customPlaylists[name]) {
                    customPlaylists[name].add(i);
                    alert(`Added to ${name}`);
                } else if (name) {
                    alert('Playlist not found!');
                }
            });
        });

        tr.addEventListener('click', () => {
            playSong(i);
        });

        songsListContainer.appendChild(tr);
    });
}

// Highlight the currently playing song in the list
function highlightPlayingSong() {
    document.querySelectorAll('.song-row').forEach((el) => {
        el.classList.remove('playing');
    });
    let activeRow = document.getElementById(`song-${songIndex}`);
    if (activeRow) {
        activeRow.classList.add('playing');
    }
}

// Function to play a specific song
function playSong(index) {
    songIndex = index;
    audioElement.src = songs[songIndex].url;

    // Update UI
    let displayTitle = songs[songIndex].title.replace(/_/g, ' ').replace(/-/g, ' ');
    currentSongName.innerText = displayTitle;
    updateCurrentLikeBtn();

    // Mobile UI Updates
    let mobileSongName = document.getElementById('mobileSongName');
    let mobileSongArtist = document.getElementById('mobileSongArtist');
    let mobilePlayerCover = document.getElementById('mobilePlayerCover');
    
    if (mobileSongName) mobileSongName.innerText = displayTitle;
    if (mobileSongArtist) mobileSongArtist.innerText = "Unknown Artist";
    updateMobileLikeBtnState(); // Synchronize mobile favorite button

    audioElement.play().then(() => {
        masterPlayIcon.classList.remove('fa-play-circle');
        masterPlayIcon.classList.add('fa-pause-circle');
        masterPlayAllBtn.innerHTML = '<i class="fas fa-pause"></i>';
        
        // Sync mobile play button and cover animations
        let mobilePlayIcon = document.getElementById('mobilePlayIcon');
        if (mobilePlayIcon) mobilePlayIcon.className = 'fas fa-pause';
        if (mobilePlayerCover) mobilePlayerCover.classList.add('playing');
        
        highlightPlayingSong();
    }).catch(e => {
        console.error("Error playing audio:", e);
        // Handle autoplay policies or broken links
        currentSongName.innerText = "Error playing song";
    });
}

// Handle Play/Pause click from Master Button
masterPlay.addEventListener('click', () => {
    if (audioElement.src === "" || !audioElement.src) {
        // If no song selected, play first
        playSong(0);
        return;
    }

    if (audioElement.paused || audioElement.currentTime <= 0) {
        audioElement.play();
        masterPlayIcon.classList.remove('fa-play-circle');
        masterPlayIcon.classList.add('fa-pause-circle');
        masterPlayAllBtn.innerHTML = '<i class="fas fa-pause"></i>';
    } else {
        audioElement.pause();
        masterPlayIcon.classList.remove('fa-pause-circle');
        masterPlayIcon.classList.add('fa-play-circle');
        masterPlayAllBtn.innerHTML = '<i class="fas fa-play"></i>';
    }
});

// Handle Play All Button
masterPlayAllBtn.addEventListener('click', () => {
    masterPlay.click();
});

// Listen to Events for Time Update
audioElement.addEventListener('timeupdate', () => {
    // Update Progress Bar
    let progress = parseInt((audioElement.currentTime / audioElement.duration) * 100);
    if (!isNaN(progress)) {
        myProgressBar.value = progress;
        // visual fill effect
        myProgressBar.style.background = `linear-gradient(to right, var(--viper-red) ${progress}%, #535353 ${progress}%)`;
        
        // Sync sleek mini player progress line
        let miniProgressBar = document.getElementById('miniProgressBar');
        if (miniProgressBar) {
            miniProgressBar.style.width = `${progress}%`;
        }
        
        // Sync mobile fullscreen progress slider
        let mobileProgressBar = document.getElementById('mobileProgressBar');
        if (mobileProgressBar) {
            mobileProgressBar.value = progress;
            mobileProgressBar.style.backgroundImage = `linear-gradient(to right, var(--viper-red) ${progress}%, rgba(255, 255, 255, 0.15) ${progress}%)`;
        }
    }

    // Update time displays
    currentTimeDisplay.innerText = formatTime(audioElement.currentTime);
    let mobileCurrentTime = document.getElementById('mobileCurrentTime');
    if (mobileCurrentTime) {
        mobileCurrentTime.innerText = formatTime(audioElement.currentTime);
    }
});

// Update total duration when metadata is loaded
audioElement.addEventListener('loadedmetadata', () => {
    totalDurationDisplay.innerText = formatTime(audioElement.duration);
    let mobileTotalDuration = document.getElementById('mobileTotalDuration');
    if (mobileTotalDuration) {
        mobileTotalDuration.innerText = formatTime(audioElement.duration);
    }
});

// Allow seeking with progress bar
myProgressBar.addEventListener('input', () => {
    if (audioElement.duration) {
        audioElement.currentTime = (myProgressBar.value * audioElement.duration) / 100;
        let progress = myProgressBar.value;
        myProgressBar.style.background = `linear-gradient(to right, var(--viper-red) ${progress}%, #535353 ${progress}%)`;
        
        // Sync mobile slider visually
        let mobileProgressBar = document.getElementById('mobileProgressBar');
        if (mobileProgressBar) {
            mobileProgressBar.value = progress;
            mobileProgressBar.style.backgroundImage = `linear-gradient(to right, var(--viper-red) ${progress}%, rgba(255, 255, 255, 0.15) ${progress}%)`;
        }
    }
});

// Handle Next Song
document.getElementById('nextBtn').addEventListener('click', () => {
    if (isShuffleMode) {
        songIndex = Math.floor(Math.random() * songs.length);
    } else {
        if (songIndex >= songs.length - 1) {
            songIndex = 0;
        } else {
            songIndex += 1;
        }
    }
    playSong(songIndex);
});

// Handle Previous Song
document.getElementById('prevBtn').addEventListener('click', () => {
    if (songIndex <= 0) {
        songIndex = songs.length - 1;
    } else {
        songIndex -= 1;
    }
    playSong(songIndex);
});

// Auto-play next song when current finishes
audioElement.addEventListener('ended', () => {
    if (isRepeatMode) {
        playSong(songIndex);
    } else {
        document.getElementById('nextBtn').click();
    }
});

// Handle Shuffle Toggle
shuffleBtn.addEventListener('click', () => {
    isShuffleMode = !isShuffleMode;
    if (isShuffleMode) {
        shuffleBtn.classList.add('active');
    } else {
        shuffleBtn.classList.remove('active');
    }
});

// Volume Control
volumeBar.addEventListener('input', () => {
    audioElement.volume = volumeBar.value / 100;
    let vol = volumeBar.value;
    volumeBar.style.background = `linear-gradient(to right, var(--viper-red) ${vol}%, #535353 ${vol}%)`;
});

// Init
renderSongs();

// Set initial volume bar background
volumeBar.style.background = `linear-gradient(to right, var(--viper-red) 100%, #535353 100%)`;

// Search Functionality
let searchInput = document.getElementById('searchInput');
let customPlaylists = {};
let playlistsContainer = document.querySelector('.playlists');

if(navCreatePlaylist) {
    navCreatePlaylist.addEventListener('click', () => {
        showModal('Enter a name for your new playlist:', 'input', [], (name) => {
            if (name && name.trim() !== '') {
                name = name.trim();
                if (!customPlaylists[name]) {
                    customPlaylists[name] = new Set();
                    let p = document.createElement('p');
                    p.innerText = name;
                    p.className = 'custom-playlist-link';
                    p.style.cursor = 'pointer';
                    p.addEventListener('click', () => {
                        document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
                        let titleEl = document.querySelector('.playlist-info h1');
                        if(titleEl) titleEl.innerText = name;
                        
                        let rows = document.querySelectorAll('.song-row');
                        rows.forEach((row, index) => {
                            if(customPlaylists[name].has(index)) {
                                row.style.display = '';
                            } else {
                                row.style.display = 'none';
                            }
                        });
                    });
                    playlistsContainer.appendChild(p);
                } else {
                    alert('Playlist already exists!');
                }
            }
        });
    });
}
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        let query = e.target.value.toLowerCase();
        let rows = document.querySelectorAll('.song-row');
        rows.forEach((row, index) => {
            let songTitle = songs[index].title.toLowerCase();
            if (songTitle.includes(query)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
}

/* ==========================================================================
   MOBILE INTERACTIVE CONTROLLERS
   ========================================================================== */

// Toggle Full-Screen Mobile Player Overlay
let nowPlayingArea = document.querySelector('.playbar .now-playing');
let mobilePlayerOverlay = document.getElementById('mobilePlayerOverlay');
let closeMobilePlayer = document.getElementById('closeMobilePlayer');

if (nowPlayingArea && mobilePlayerOverlay) {
    nowPlayingArea.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            mobilePlayerOverlay.classList.add('active');
        }
    });
}

if (closeMobilePlayer && mobilePlayerOverlay) {
    closeMobilePlayer.addEventListener('click', (e) => {
        e.stopPropagation();
        mobilePlayerOverlay.classList.remove('active');
    });
}

// Sync Global Audio Playback Events with Mobile UI Icons
audioElement.addEventListener('play', () => {
    let mobilePlayIcon = document.getElementById('mobilePlayIcon');
    let mobilePlayerCover = document.getElementById('mobilePlayerCover');
    if (mobilePlayIcon) mobilePlayIcon.className = 'fas fa-pause';
    if (mobilePlayerCover) mobilePlayerCover.classList.add('playing');
});

audioElement.addEventListener('pause', () => {
    let mobilePlayIcon = document.getElementById('mobilePlayIcon');
    let mobilePlayerCover = document.getElementById('mobilePlayerCover');
    if (mobilePlayIcon) mobilePlayIcon.className = 'fas fa-play';
    if (mobilePlayerCover) mobilePlayerCover.classList.remove('playing');
});

// Synchronized Playback Controls for Mobile Full-Screen Player
let mobileMasterPlay = document.getElementById('mobileMasterPlay');
let mobilePrevBtn = document.getElementById('mobilePrevBtn');
let mobileNextBtn = document.getElementById('mobileNextBtn');
let mobileShuffleBtn = document.getElementById('mobileShuffleBtn');
let mobileRepeatBtn = document.getElementById('mobileRepeatBtn');
let mobileLikeBtn = document.getElementById('mobileLikeBtn');
let mobileProgressBar = document.getElementById('mobileProgressBar');
let mobileVolumeBar = document.getElementById('mobileVolumeBar');

if (mobileMasterPlay) {
    mobileMasterPlay.addEventListener('click', () => {
        masterPlay.click();
    });
}

if (mobilePrevBtn) {
    mobilePrevBtn.addEventListener('click', () => {
        document.getElementById('prevBtn').click();
    });
}

if (mobileNextBtn) {
    mobileNextBtn.addEventListener('click', () => {
        document.getElementById('nextBtn').click();
    });
}

if (mobileShuffleBtn) {
    mobileShuffleBtn.addEventListener('click', () => {
        shuffleBtn.click();
        if (isShuffleMode) {
            mobileShuffleBtn.classList.add('active');
        } else {
            mobileShuffleBtn.classList.remove('active');
        }
    });
}

// Sync shuffle status back to mobile button if changed on desktop
if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
        if (mobileShuffleBtn) {
            if (isShuffleMode) {
                mobileShuffleBtn.classList.add('active');
            } else {
                mobileShuffleBtn.classList.remove('active');
            }
        }
    });
}

// Repeat Mode variable and logic
let isRepeatMode = false;
if (mobileRepeatBtn) {
    mobileRepeatBtn.addEventListener('click', () => {
        isRepeatMode = !isRepeatMode;
        if (isRepeatMode) {
            mobileRepeatBtn.classList.add('active');
        } else {
            mobileRepeatBtn.classList.remove('active');
        }
    });
}

// Sync Liked State
if (mobileLikeBtn) {
    mobileLikeBtn.addEventListener('click', () => {
        currentLikeBtn.click();
    });
}

function updateMobileLikeBtnState() {
    if (mobileLikeBtn) {
        let heartIcon = mobileLikeBtn.querySelector('i');
        if (likedSongs.has(songIndex)) {
            mobileLikeBtn.classList.add('liked');
            if (heartIcon) heartIcon.className = 'fas fa-heart liked';
        } else {
            mobileLikeBtn.classList.remove('liked');
            if (heartIcon) heartIcon.className = 'far fa-heart';
        }
    }
}

// Sync Volume Control
if (mobileVolumeBar) {
    mobileVolumeBar.addEventListener('input', () => {
        let vol = mobileVolumeBar.value;
        audioElement.volume = vol / 100;
        mobileVolumeBar.style.backgroundImage = `linear-gradient(to right, var(--viper-red) ${vol}%, rgba(255, 255, 255, 0.15) ${vol}%)`;
        
        if (volumeBar) {
            volumeBar.value = vol;
            volumeBar.style.background = `linear-gradient(to right, var(--viper-red) ${vol}%, #535353 ${vol}%)`;
        }
    });
}

if (volumeBar) {
    volumeBar.addEventListener('input', () => {
        if (mobileVolumeBar) {
            let vol = volumeBar.value;
            mobileVolumeBar.value = vol;
            mobileVolumeBar.style.backgroundImage = `linear-gradient(to right, var(--viper-red) ${vol}%, rgba(255, 255, 255, 0.15) ${vol}%)`;
        }
    });
}

// Mobile Progress Seeking
if (mobileProgressBar) {
    mobileProgressBar.addEventListener('input', () => {
        if (audioElement.duration) {
            let progress = mobileProgressBar.value;
            audioElement.currentTime = (progress * audioElement.duration) / 100;
            mobileProgressBar.style.backgroundImage = `linear-gradient(to right, var(--viper-red) ${progress}%, rgba(255, 255, 255, 0.15) ${progress}%)`;
        }
    });
}

// Mobile Tab-Switching & Navigation
let btnNavHome = document.getElementById('btnNavHome');
let btnNavSearch = document.getElementById('btnNavSearch');
let btnNavLibrary = document.getElementById('btnNavLibrary');
let btnNavLiked = document.getElementById('btnNavLiked');
let allBottomNavs = [btnNavHome, btnNavSearch, btnNavLibrary, btnNavLiked];

function setTabActive(activeTab) {
    allBottomNavs.forEach(btn => {
        if (btn) btn.classList.remove('active');
    });
    if (activeTab) activeTab.classList.add('active');
}

if (btnNavHome) {
    btnNavHome.addEventListener('click', () => {
        setTabActive(btnNavHome);
        
        let titleEl = document.querySelector('.playlist-info h1');
        let descEl = document.querySelector('.playlist-info p');
        let coverImg = document.querySelector('.playlist-img img');
        
        if (titleEl) titleEl.innerText = "VINTAGE HITS";
        if (descEl) descEl.innerText = "Your favorite collection of massive vintage hits.";
        if (coverImg) coverImg.src = "assets/playlist_cover.png";
        
        if (searchInput) searchInput.value = '';
        
        let rows = document.querySelectorAll('.song-row');
        rows.forEach(row => row.style.display = '');
    });
}

if (btnNavSearch) {
    btnNavSearch.addEventListener('click', () => {
        setTabActive(btnNavSearch);
        if (searchInput) {
            searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => searchInput.focus(), 300);
        }
    });
}

if (btnNavLibrary) {
    btnNavLibrary.addEventListener('click', () => {
        setTabActive(btnNavLibrary);
        
        let playlistNames = Object.keys(customPlaylists);
        if (playlistNames.length === 0) {
            if (navCreatePlaylist) navCreatePlaylist.click();
        } else {
            showModal('Select custom playlist to view:', 'select', playlistNames, (name) => {
                if (name && customPlaylists[name]) {
                    document.querySelectorAll('.custom-playlist-link').forEach(link => {
                        if (link.innerText === name) {
                            link.click();
                        }
                    });
                }
            });
        }
    });
}

if (btnNavLiked) {
    btnNavLiked.addEventListener('click', () => {
        setTabActive(btnNavLiked);
        
        let titleEl = document.querySelector('.playlist-info h1');
        let descEl = document.querySelector('.playlist-info p');
        
        if (titleEl) titleEl.innerText = "LIKED SONGS";
        if (descEl) descEl.innerText = "Your curated collection of favorite tunes.";
        
        let rows = document.querySelectorAll('.song-row');
        rows.forEach((row, index) => {
            if (likedSongs.has(index)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
}
