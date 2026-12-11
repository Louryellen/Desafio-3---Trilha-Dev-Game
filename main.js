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

// Carregamento da animação de caminhada (Mateus)
k.loadSprite("player_walk",
    SPRITE_PATH + "Walk/darkhatman_walk_sheet_64x64.png",
    { sliceX: 4, sliceY: 8 }
);

// Criação do personagem e colisão (Mateus)
const player = k.add([
    k.rect(40, 40),
    k.pos(k.center()),
    k.anchor("center"),
    k.opacity(0),
    k.area(),
    "player",
]);

// Sprite de repouso (Mateus)
const playerIdle = k.add([
    k.sprite("player_idle"),
    k.pos(k.center()),
    k.anchor("center"),
    k.scale(1.5),
    k.color(255, 255, 255),
    k.opacity(1),
    k.z(10),
]);

// Sprite de caminhada (Mateus)
const playerWalk = k.add([
    k.sprite("player_walk"),
    k.pos(k.center()),
    k.anchor("center"),
    k.scale(1.5),
    k.color(255, 255, 255),
    k.opacity(0),
    k.z(10),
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

// Sincronização dos sprites com o jogador (Mateus)
k.onUpdate(() => {
    playerIdle.pos.x = player.pos.x;
    playerIdle.pos.y = player.pos.y;

    playerWalk.pos.x = player.pos.x;
    playerWalk.pos.y = player.pos.y;
});

// Configuração das direções (Mateus)
const DIRECTIONS = {
    down: 0,
    up: 1,
    left: 3,
    right: 2,
};

let facing = "down";
let moving = false;
let animationTime = 0;
let currentFrame = 0;

// Sistema de animação do personagem (Mateus)
k.onUpdate(() => {
    const direction = k.vec2(0, 0);

    if (k.isKeyDown("w")) {
        direction.y -= 1;
        facing = "up";
    }

    if (k.isKeyDown("s")) {
        direction.y += 1;
        facing = "down";
    }

    if (k.isKeyDown("a")) {
        direction.x -= 1;
        facing = "left";
    }

    if (k.isKeyDown("d")) {
        direction.x += 1;
        facing = "right";
    }

    const isMoving = direction.x !== 0 || direction.y !== 0;

    if (isMoving !== moving) {
        animationTime = 0;
    }

    moving = isMoving;
    animationTime += k.dt();

    const column = DIRECTIONS[facing];

    // Animação de caminhada
    if (moving) {
        currentFrame = (Math.floor(animationTime * 10) % 8) * 4 + column;

        playerWalk.frame = currentFrame;
        playerWalk.opacity = 1;
        playerIdle.opacity = 0;
    } else {
        // Animação de repouso
        currentFrame = (Math.floor(animationTime * 5) % 4) * 4 + column;

        playerIdle.frame = currentFrame;
        playerIdle.opacity = 1;
        playerWalk.opacity = 0;
    }
});
