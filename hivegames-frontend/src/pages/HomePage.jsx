import React, { useState } from "react";
import GameList from "../components/GameList";
import defaultBanner from "../assets/g.png"; // Import the default image

const makeCover = (title, c1, c2) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="600" height="340" fill="url(#g)"/><circle cx="480" cy="70" r="120" fill="rgba(255,255,255,0.08)"/><circle cx="110" cy="290" r="140" fill="rgba(0,0,0,0.22)"/><text x="50%" y="54%" text-anchor="middle" font-family="system-ui,sans-serif" font-size="38" font-weight="800" fill="#ffffff" letter-spacing="2">${title}</text></svg>`
  )}`;

export default function HomePage() {
  // Dummy game data
  const [games] = useState([
    {
      id: 1,
      name: "CyberQuest",
      description: "A futuristic RPG adventure",
      image: defaultBanner,
    },
    {
      id: 2,
      name: "BattleZone",
      description: "A fast-paced action shooter",
      image: makeCover("BATTLEZONE", "#7f1d1d", "#1f2937"),
    },
    {
      id: 3,
      name: "Mystic Valley",
      description: "An open-world fantasy RPG",
      image: makeCover("MYSTIC VALLEY", "#065f46", "#1e1b4b"),
    },
    {
      id: 4,
      name: "Space Odyssey",
      description: "Explore deep space in this sci-fi adventure",
      image: makeCover("SPACE ODYSSEY", "#1e3a8a", "#090d16"),
    },
    {
      id: 5,
      name: "Space Dysney",
      description: "Explore life in this sci-fi adventure",
      image: makeCover("SPACE DYSNEY", "#581c87", "#0f172a"),
    },
  ]);

  // Use the first game's image if available, otherwise use the default image
  const heroImage = games.length > 0 ? games[0].image : defaultBanner;

  return (
    <div className="bg-[#24221b] min-h-screen text-white">
      {/* Hero Section with Cinematic Panning Animation */}
      <div className="relative w-full h-[50vh] flex items-center justify-center overflow-hidden">
        {/* Animated Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-110 animate-pan"
          style={{ backgroundImage: `url(${heroImage})` }}
        ></div>

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-black/50"></div>

        {/* Hero Content */}
        <div className="relative text-center z-10">
          <h1 className="text-5xl font-bold">
            {games.length > 0 ? games[0].name : "Welcome to HiveGames"}
          </h1>
          <p className="text-lg text-gray-300">
            {games.length > 0 ? games[0].description : "Discover and review your favorite games!"}
          </p>
          <button className="mt-4 bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition">
            🎮 Jouer Maintenant
          </button>
        </div>
      </div>

      {/* Trending Games Section */}
      <div className="p-6">
        <h2 className="mb-10 text-3xl font-bold mb-4">🔥 Jeux Tendance</h2>
        <GameList games={games} />
      </div>
    </div>
  );
}
