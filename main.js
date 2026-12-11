// Configurações do jogo
const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

const k = kaplay({
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    stretch: true,
    letterbox: true,
    background: [25, 43, 32],
});

// Fundo da página
document.body.style.margin = "0";
document.body.style.background = "#0c0914";
document.body.style.overflow = "hidden";

// Carregamento do cenário
k.loadSprite("arena", "./Sprites/mapa/arena.png");

// Criação da arena
k.add([
    k.sprite("arena"),
    k.pos(0, 0),
    k.anchor("topleft"),
    k.scale(GAME_WIDTH / 1672, GAME_HEIGHT / 941),
    k.z(-100),
]);