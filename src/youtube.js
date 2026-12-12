export const VIDEO_ID = "Y4gkFu1mQl8";

export function createYouTubeMusic({ audio, toast }) {
  const button = document.querySelector("#music");
  const label = document.querySelector("#music-label");
  const panel = document.querySelector("#youtube-panel");
  const closeButton = document.querySelector("#youtube-close");
  const status = document.querySelector("#youtube-status");

  let player = null;
  let ready = false;
  let autoPending = true;

  // Cập nhật trạng thái máy phát đĩa than
  function updateButton(playing) {
    label.textContent = playing ? "Tắt nhạc" : "Bật nhạc";

    button.setAttribute("aria-pressed", String(playing));
  }

  // Phát nhạc
  function play() {
    if (!ready) {
      toast("Đang tải nhạc...");
      return;
    }

    panel.hidden = false;
    player.playVideo();
  }

  // Tắt nhạc
  function stop() {
    autoPending = false;

    if (ready) {
      player.pauseVideo();
    }

    panel.hidden = true;
    updateButton(false);
  }

  // Khởi tạo trình phát YouTube
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player("youtube-player", {
      width: "200",
      height: "200",

      videoId: VIDEO_ID,

      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: VIDEO_ID,
        playsinline: 1,
        rel: 0,
        origin: window.location.origin,
      },

      events: {
        onReady: function (event) {
          ready = true;

          // Âm lượng 50%
          event.target.setVolume(50);

          status.textContent = "Christmas Music";

          // Thử tự động phát khi mở website
          if (autoPending) {
            play();
          }
        },

        onStateChange: function (event) {
          const playing = event.data === YT.PlayerState.PLAYING;

          if (playing) {
            autoPending = false;
            updateButton(true);
            status.textContent = "Đang phát nhạc";
          }

          if (
            event.data === YT.PlayerState.PAUSED ||
            event.data === YT.PlayerState.ENDED
          ) {
            updateButton(false);
            status.textContent = "Đã tạm dừng";
          }
        },

        onAutoplayBlocked: function () {
          status.textContent = "Nhấn bật nhạc để phát";
          updateButton(false);
        },

        onError: function (event) {
          autoPending = false;
          updateButton(false);

          status.textContent = "Không thể phát nhạc";

          toast("Không thể phát nhạc YouTube");
          console.error("YouTube Error:", event.data);
        },
      },
    });
  };

  // Tải thư viện YouTube API
  if (window.YT && window.YT.Player) {
    window.onYouTubeIframeAPIReady();
  } else {
    const script = document.createElement("script");

    script.src = "https://www.youtube.com/iframe_api";

    script.setAttribute("data-youtube-script", "true");

    script.onerror = function () {
      autoPending = false;
      status.textContent = "Không tải được YouTube";
      toast("Không tải được YouTube API");
    };

    document.head.appendChild(script);
  }

  // Bật / tắt nhạc bằng máy phát đĩa than
  button.addEventListener("click", () => {
    audio.unlock();

    if (!ready) {
      toast("Đang tải nhạc...");
      return;
    }

    if (player.getPlayerState() === YT.PlayerState.PLAYING) {
      stop();
    } else {
      play();
    }
  });

  // Đóng trình phát
  closeButton.addEventListener("click", stop);

  // Tự phát khi người dùng tương tác lần đầu
  document.addEventListener("click", (event) => {
    if (
      autoPending &&
      ready &&
      !button.contains(event.target) &&
      !panel.contains(event.target)
    ) {
      audio.unlock();
      play();
    }
  });

  return { stop };
}
