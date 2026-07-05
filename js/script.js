let currentSong = new Audio();
let songs = [];
let currFolder = "";
let currentSource = "local"; // local or api

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

document.getElementById("searchBtn").addEventListener("click", () => {

    const query = document.getElementById("searchInput").value.trim();

    if(query !== ""){
        searchAudius(query);
    }

});

document.getElementById("searchInput").addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){

        searchAudius(e.target.value.trim());

    }

});

async function searchAudius(query) {

    currentSource = "api";

    const response = await fetch(
        `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}`
    );

    const data = await response.json();

    songs = data.data;

    let songUL = document.querySelector(".songList ul");

    songUL.innerHTML = "";

    songs.forEach((song, index) => {

        songUL.innerHTML += `
        <li data-index="${index}">
            <img class="invert" width="34" src="img/music.svg">

            <div class="info">
                <div>${song.title}</div>
                <div>${song.user.name}</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg">
            </div>

        </li>`;

    });

    Array.from(songUL.children).forEach(li => {

        li.addEventListener("click", () => {

            playMusic(li.dataset.index);

        });

    });

}



async function getSongs(folder) {
    currFolder = folder;

    const res = await fetch("/songs/albums.json");
    const albums = await res.json();

    const album = albums.find(a => a.folder === folder.replace("songs/", ""));

    songs = album.songs;

    let songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    songs.forEach(song => {
        songUL.innerHTML += `
        <li>
            <img class="invert" width="34" src="img/music.svg">
            <div class="info">
                <div>${song.replace(".mp3", "")}</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg">
            </div>
        </li>`;
    });

    Array.from(songUL.children).forEach((li, index) => {
        li.addEventListener("click", () => playMusic(songs[index]));
    });

    return songs;
}


const playMusic = (track, pause = false) => {

    if (currentSource === "local") {

        currentIndex = songs.indexOf(track);

        currentSong.src = `/${currFolder}/${track}`;

        document.querySelector(".songinfo").innerHTML =
            decodeURI(track);

    } else {

        currentIndex = track;

        let song = songs[track];

        currentSong.src =
            `https://discoveryprovider.audius.co/v1/tracks/${song.id}/stream`;

        document.querySelector(".songinfo").innerHTML =
            `${song.title} - ${song.user.name}`;

    }

    if (!pause) {
        currentSong.play();
        play.src = "img/pause.svg";
    }
}

async function displayAlbums() {

    const res = await fetch("/songs/albums.json");
    const albums = await res.json();

    const cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "";

    for(const album of albums){

        const folder = album.folder;

        cardContainer.innerHTML += `
        <div class="card" data-folder="${folder}">

            <div class="play">
                <img src="img/play.svg" width="40">
            </div>

            <img src="/songs/${folder}/cover.jpg">

            <h2>${folder}</h2>

        </div>`;

    }

    document.querySelectorAll(".card").forEach(card=>{

        card.addEventListener("click",async()=>{

            currentSource="local";

            await getSongs(`songs/${card.dataset.folder}`);

            playMusic(songs[0]);

        });

    });

}

async function main() {
    // Get the list of all the songs
    await getSongs("songs/Love_(mood)")
    playMusic(songs[0], true)

    // Display all the albums on the page
    await displayAlbums()


    // Attach an event listener to play, next and previous
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "img/pause.svg"
        }
        else {
            currentSong.pause()
            play.src = "img/play.svg"
        }
    })

    // Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    // Add an event listener for hamburger
    // document.querySelector(".hamburger").addEventListener("click", () => {
    //     document.querySelector(".left").style.left = "0"
    // })

    // Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    // Add an event listener to previous
   previous.addEventListener("click", () => {

    if (currentIndex > 0) {

        if (currentSource === "local")
            playMusic(songs[currentIndex - 1]);
        else
            playMusic(currentIndex - 1);

    }

});

    // Add an event listener to next
   next.addEventListener("click", () => {
console.log("Songs:", songs);
    console.log("Current Source:", currentSource);
    console.log("Current Index:", currentIndex);

    if (currentIndex < songs.length - 1) {

        if (currentSource === "local")
            playMusic(songs[currentIndex + 1]);
        else
            playMusic(currentIndex + 1);

    }

});
// Automatically play the next song when the current one ends
currentSong.addEventListener("ended", () => {

    if (currentIndex < songs.length - 1) {

        if (currentSource === "local") {
            playMusic(songs[currentIndex + 1]);
        } else {
            playMusic(currentIndex + 1);
        }

    } else {
        // Optional: stop at the end of the playlist
        play.src = "img/play.svg";
    }

});

    // Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log("Setting volume to", e.target.value, "/ 100")
        currentSong.volume = parseInt(e.target.value) / 100
        if (currentSong.volume >0){
            document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("mute.svg", "volume.svg")
        }
    })

    // Add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click", e=>{ 
        if(e.target.src.includes("volume.svg")){
            e.target.src = e.target.src.replace("volume.svg", "mute.svg")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("mute.svg", "volume.svg")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }

    })





}

main() 