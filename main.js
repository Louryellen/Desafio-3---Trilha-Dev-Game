// Configurações do jogo (Loury)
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

// Carregamento do cenário (Loury)
k.loadSprite("arena", "./Sprites/mapa/arena.png");

// Criação da arena (Loury)
k.add([
    k.sprite("arena"),
    k.pos(0, 0),
    k.anchor("topleft"),
    k.scale(GAME_WIDTH / 1672, GAME_HEIGHT / 941),
    k.z(-100),
]);

// Carregamento do personagem (Mateus)
const SPRITE_PATH = "./Sprites/Dark_Hatman_Topdown_Character/Animations/";

k.loadSprite("player_idle",
    SPRITE_PATH + "Idle/darkhatman_idle_sheet_64x64.png",
    { sliceX: 4, sliceY: 4 }
);

// Criação do personagem (Mateus)
const player = k.add([
    k.sprite("player_idle", { frame: 0 }),
    k.pos(k.center()),
    k.anchor("center"),
    k.scale(1.5),
    k.area(),
    k.z(10),
    "player",
]);
// Velocidade do personagem (Loury)
const SPEED = 250;

// Movimentação do jogador (Loury)
k.onUpdate(() => {
    const direction = k.vec2(0, 0);

    if (k.isKeyDown("w")) direction.y -= 1;
    if (k.isKeyDown("s")) direction.y += 1;
    if (k.isKeyDown("a")) direction.x -= 1;
    if (k.isKeyDown("d")) direction.x += 1;

    if (direction.x !== 0 || direction.y !== 0) {
        player.move(direction.unit().scale(SPEED));
    }

    // Limites da arena (Loury)
    player.pos.x = k.clamp(player.pos.x, 20, k.width() - 20);
    player.pos.y = k.clamp(player.pos.y, 20, k.height() - 20);
});