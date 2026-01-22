import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken
} from "./auth.js";

async function refreshAccessToken() {
  const response = await axios.post(
    "https://accounts.spotify.com/api/token",
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: getRefreshToken()
    }),
    {
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(
            process.env.SPOTIFY_CLIENT_ID +
              ":" +
              process.env.SPOTIFY_CLIENT_SECRET
          ).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded"
      }
    }
  );

  setAccessToken(response.data.access_token);
}

export async function getCurrentTrack() {
  try {
    const response = await axios.get(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`
        }
      }
    );

    if (!response.data || !response.data.item) return null;

    const item = response.data.item;

    return {
      isPlaying: response.data.is_playing,
      title: item.name,
      artist: item.artists.map(a => a.name).join(", "),
      url: item.external_urls.spotify,
      albumArt: item.album.images[0]?.url || null
    };
  } catch (err) {
    if (err.response?.status === 401) {
      await refreshAccessToken();
      return getCurrentTrack();
    }

    return null;
  }
}
