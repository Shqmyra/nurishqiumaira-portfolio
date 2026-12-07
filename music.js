/* =================================
   FLOATING VINYL MUSIC BUTTON
   Plays my favourite song (Spotify) when the vinyl is clicked.
   To change the song: replace the track link below.
================================= */

const FAV_SONG = "spotify:track:5ZDKPFRZC6QlJpf8bCIXTs";

(function () {

    // vinyl button (bottom right)
    const button = document.createElement("button");
    button.className = "vinyl-btn";
    button.setAttribute("aria-label", "Play my favourite song");
    button.title = "Play my favourite song";
    button.innerHTML =
        '<span class="vinyl-disc"><span class="vinyl-label"></span></span>' +
        '<span class="vinyl-note">&#9835;</span>';
    document.body.appendChild(button);

    // hidden Spotify player
    const holder = document.createElement("div");
    holder.className = "vinyl-player";
    const target = document.createElement("div");
    holder.appendChild(target);
    document.body.appendChild(holder);

    let controller = null;

    window.onSpotifyIframeApiReady = function (IFrameAPI) {
        IFrameAPI.createController(
            target,
            { uri: FAV_SONG, width: 300, height: 80 },
            function (ctrl) {
                controller = ctrl;
                controller.addListener("playback_update", function (e) {
                    button.classList.toggle("playing", !e.data.isPaused);
                });
            }
        );
    };

    const api = document.createElement("script");
    api.src = "https://open.spotify.com/embed/iframe-api/v1";
    api.async = true;
    document.body.appendChild(api);

    button.addEventListener("click", function () {
        if (controller) {
            controller.togglePlay();
        }
    });

})();
