"use client";

import { useEffect, useRef, useState } from "react";

// Os 25 bichos do Jogo do Bicho, na ordem dos grupos.
const BICHOS = [
  ["Avestruz", "🪶", "Avestruz-comum"],
  ["Águia", "🦅", "Águia"],
  ["Burro", "🫏", "Asno"],
  ["Borboleta", "🦋", "Borboleta"],
  ["Cachorro", "🐕", "Cão"],
  ["Cabra", "🐐", "Cabra-doméstica"],
  ["Carneiro", "🐏", "Ovis_aries"],
  ["Camelo", "🐫", "Camelo"],
  ["Cobra", "🐍", "Serpente"],
  ["Coelho", "🐇", "Coelho"],
  ["Cavalo", "🐎", "Cavalo"],
  ["Elefante", "🐘", "Elefante"],
  ["Galo", "🐓", "Galo"],
  ["Gato", "🐈", "Gato"],
  ["Jacaré", "🐊", "Jacaré"],
  ["Leão", "🦁", "Leão"],
  ["Macaco", "🐒", "Macaco"],
  ["Porco", "🐖", "Porco"],
  ["Pavão", "🦚", "Pavão"],
  ["Peru", "🦃", "Peru_(ave)"],
  ["Touro", "🐂", "Touro"],
  ["Tigre", "🐅", "Tigre"],
  ["Urso", "🐻", "Urso"],
  ["Veado", "🦌", "Veado"],
  ["Vaca", "🐄", "Vaca"],
].map(([nome, emoji, wiki], i) => ({
  nome,
  emoji,
  wiki: "https://pt.wikipedia.org/wiki/" + wiki,
  grupo: String(i + 1).padStart(2, "0"),
  // Grupo N cobre as dezenas (4N-3) a 4N; a dezena 100 é escrita "00".
  dezenas: [3, 2, 1, 0].map((d) =>
    String(((i + 1) * 4 - d) % 100).padStart(2, "0")
  ),
}));

const DURACAO_MS = 5000;
const FATIA = 360 / BICHOS.length; // 14,4° por bicho
const CORES = ["#e63946", "#f4a261", "#2a9d8f", "#457b9d", "#8e44ad"];

// Desenha a roleta: fatia 0 começa no topo e as demais seguem no sentido horário.
function desenharRoleta(canvas) {
  const ctx = canvas.getContext("2d");
  const raio = canvas.width / 2;
  const rad = (graus) => (graus * Math.PI) / 180;

  ctx.translate(raio, raio);
  BICHOS.forEach((bicho, i) => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, raio, rad(i * FATIA - 90), rad((i + 1) * FATIA - 90));
    ctx.closePath();
    ctx.fillStyle = CORES[i % CORES.length];
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.save();
    ctx.rotate(rad((i + 0.5) * FATIA - 90));
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.font = "26px sans-serif";
    ctx.fillText(bicho.emoji, raio - 12, 0);
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(bicho.nome, raio - 50, 0);
    ctx.restore();
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export default function Home() {
  const canvasRef = useRef(null);
  const [tela, setTela] = useState("inicial");
  const [rotacao, setRotacao] = useState(0);
  const [bicho, setBicho] = useState(null);

  useEffect(() => desenharRoleta(canvasRef.current), []);

  function sortear() {
    if (tela === "roleta") return;
    const indice = Math.floor(Math.random() * BICHOS.length);

    // Ângulo que coloca a fatia sorteada embaixo do ponteiro (topo),
    // com uma pequena variação para não parar sempre no meio exato.
    const variacao = (Math.random() - 0.5) * FATIA * 0.7;
    const alvo = (360 - (indice + 0.5) * FATIA + variacao + 360) % 360;
    const novaRotacao = rotacao - (rotacao % 360) + 360 * 8 + alvo;

    setTela("roleta");
    // Espera a roleta aparecer na tela antes de girar, para a transição CSS rodar
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setRotacao(novaRotacao))
    );
    setTimeout(() => {
      setBicho(BICHOS[indice]);
      setTela("resultado");
    }, DURACAO_MS + 300);
  }

  const classe = (nome) => (tela === nome ? "tela ativa" : "tela");

  return (
    <main>
      <section className={classe("inicial")}>
        <h1>Sorteio do Bicho 🎲</h1>
        <p className="subtitulo">Aperte o botão e descubra o seu bicho da sorte!</p>
        <button className="btn btn-principal" onClick={sortear}>
          Sortear
        </button>
      </section>

      <section className={classe("roleta")}>
        <div className="roleta-container">
          <div className="ponteiro" />
          <canvas
            id="roleta"
            ref={canvasRef}
            width={600}
            height={600}
            style={{ transform: `rotate(${rotacao}deg)` }}
          />
          <div className="centro-roleta">🎲</div>
        </div>
        <p className="girando">Girando...</p>
      </section>

      <section className={classe("resultado")}>
        {bicho && (
          <div className="cartao">
            <p className="rotulo">O bicho sorteado foi</p>
            <div className="emoji">{bicho.emoji}</div>
            <h2 id="res-nome">{bicho.nome}</h2>
            <p className="grupo">Grupo {bicho.grupo}</p>
            <div className="dezenas">
              {bicho.dezenas.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="acoes">
              <a className="btn btn-wiki" href={bicho.wiki} target="_blank" rel="noopener noreferrer">
                Ver na Wikipédia ↗
              </a>
              <button className="btn btn-secundario" onClick={sortear}>
                Sortear de novo
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
