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
document.body.style.margin = "0";
document.body.style.background = "#0c0914";
document.body.style.overflow = "hidden";

// Carregamento do cenário (Loury)
k.loadSprite("arena", "./Sprites/mapa/arena.png");

// Carregamento do personagem (Mateus)
const SPRITE_PATH = "./Sprites/Dark_Hatman_Topdown_Character/Animations/";
k.loadSprite("player_idle",
    SPRITE_PATH + "Idle/darkhatman_idle_sheet_64x64.png", { sliceX: 4, sliceY: 4 });

// Carregamento da animação de caminhada (Mateus)
k.loadSprite("player_walk",
    SPRITE_PATH + "Walk/darkhatman_walk_sheet_64x64.png", { sliceX: 4, sliceY: 8 });

// Carregamento dos esqueletos (Loury)
k.loadSprite("skeleton_walk", "./Sprites/Skeleton/walk.png", { sliceX: 4, sliceY: 3 });
k.loadSprite("skeleton_death", "./Sprites/Skeleton/death.png", { sliceX: 4, sliceY: 3 });

// Carregamento dos sons (Loury)
k.loadSound("trilha", "./Sounds/trilhap.mp3");
k.loadSound("sombra", "./Sounds/sombra.mp3");
k.loadSound("morte", "./Sounds/mortepprincipal.mp3");
k.loadSound("esqueleto", "./Sounds/somesqueletos.mp3");

// Funções auxiliares compartilhadas (Mateus e Loury)
function syncPosition(object, position) {
    object.pos.x = position.x;
    object.pos.y = position.y;
}
function showAnimation(idle, walk, moving, frame, opacity = 1) {
    (moving ? walk : idle).frame = frame;
    idle.opacity = moving ? 0 : opacity;
    walk.opacity = moving ? opacity : 0;
}
function addText(value, size, x, y, color = [255, 255, 255], anchor = "center", z = 0) {
    return k.add([ k.text(value, { size }), k.pos(x, y), k.anchor(anchor), k.color(...color), k.z(z), ]);
}
function addArena() {
    return k.add([
        k.sprite("arena"), k.pos(0, 0), k.anchor("topleft"), k.scale(GAME_WIDTH / 1672, GAME_HEIGHT / 941),
        k.z(-100),
    ]);
}
function characterVisual(sprite, position, opacity, color = [255, 255, 255], z = 10) {
    return k.add([
        k.sprite(sprite), k.pos(position.x, position.y), k.anchor("center"), k.scale(1.5), k.color(...color),
        k.opacity(opacity), k.z(z),
    ]);
}

// Duração da partida (Loury)
const MATCH_DURATION = 85;
// Formatação do tempo (Loury)
function formatTime(seconds) {
    const total = Math.ceil(seconds);
    const minutes = Math.floor(total / 60);
    const secs = total % 60;
    return String(minutes).padStart(2, "0") + ":" +
        String(secs).padStart(2, "0");
}

// Cena principal do jogo (Mateus)
k.scene("game", () => {
    // Criação da arena (Loury)
    addArena();
    // Criação do personagem e colisão (Mateus)
    const player = k.add([ k.rect(40, 40), k.pos(k.center()), k.anchor("center"), k.opacity(0), k.area(), "player", ]);
    // Sprite de repouso (Mateus)
    const playerIdle = characterVisual("player_idle", player.pos, 1);
    // Sprite de caminhada (Mateus)
    const playerWalk = characterVisual("player_walk", player.pos, 0);
    // Movimento (Loury) e animação do personagem (Mateus)
    const SPEED = 250;
    const DIRECTIONS = { down: 0, up: 1, left: 3, right: 2 };
    let facing = "down", moving = false, animationTime = 0, currentFrame = 0;
    k.onUpdate(() => {
        if (gameOver) return;
        const direction = k.vec2(0, 0);
        if (k.isKeyDown("w")) { direction.y--; facing = "up"; }
        if (k.isKeyDown("s")) { direction.y++; facing = "down"; }
        if (k.isKeyDown("a")) { direction.x--; facing = "left"; }
        if (k.isKeyDown("d")) { direction.x++; facing = "right"; }
        const isMoving = direction.x !== 0 || direction.y !== 0;
        if (isMoving) player.move(direction.unit().scale(SPEED));
        player.pos.x = k.clamp(player.pos.x, 20, k.width() - 20);
        player.pos.y = k.clamp(player.pos.y, 20, k.height() - 20);
        syncPosition(playerIdle, player.pos);
        syncPosition(playerWalk, player.pos);
        if (isMoving !== moving) animationTime = 0;
        moving = isMoving;
        animationTime += k.dt();
        currentFrame = (Math.floor(animationTime * (moving ? 10 : 5))
            % (moving ? 8 : 4)) * 4 + DIRECTIONS[facing];
        showAnimation(playerIdle, playerWalk, moving, currentFrame);
    });

    // Trilha sonora da partida (Loury)
    const music = k.play("trilha", {
        loop: true,
        volume: 0.3,
    });

    // Configurações dos inimigos (Loury)
    const SKELETON_SCALE = 3;
    const SPAWN_INTERVAL = 0.8;
    // Velocidade dos inimigos (Loury)
    let ENEMY_SPEED = 150;
    // Criação dos esqueletos (Loury)
    function spawnEnemy() {
        const side = k.randi(0, 4);
        let x, y;
        // Define em qual extremidade o inimigo aparece (Loury)
        if (side === 0) {
            x = k.rand(0, k.width());
            y = 0;
        } else if (side === 1) {
            x = k.width();
            y = k.rand(0, k.height());
        } else if (side === 2) {
            x = k.rand(0, k.width());
            y = k.height();
        } else {
            x = 0;
            y = k.rand(0, k.height());
        }
        // Colisão invisível do inimigo (Loury)
        const enemy = k.add([ k.rect(30, 30), k.pos(x, y), k.anchor("center"), k.opacity(0), k.area(), "enemy", ]);
        // Aparência do esqueleto (Loury)
        const visual = k.add([
            k.sprite("skeleton_walk"), k.pos(x, y), k.anchor("center"), k.scale(SKELETON_SCALE), k.z(8),
        ]);
        enemy.visual = visual;
        enemy.animationRow = 0;
        // Tempo de animação dos esqueletos (Mateus)
        let enemyAnimationTime = 0;
        // Perseguição e animação dos esqueletos (Mateus)
        enemy.onUpdate(() => {
            if (gameOver) return;
            const dx = player.pos.x - enemy.pos.x;
            const dy = player.pos.y - enemy.pos.y;
            // Orientação dos esqueletos (Loury)
            if (Math.abs(dx) > Math.abs(dy)) {
                enemy.animationRow = 1;
                visual.flipX = dx < 0;
            } else {
                enemy.animationRow = dy >= 0 ? 0 : 2;
                visual.flipX = false;
            }
            // Perseguição do jogador (Loury)
            enemy.moveTo(player.pos, ENEMY_SPEED);
            syncPosition(visual, enemy.pos);
            enemyAnimationTime += k.dt();
            visual.frame = enemy.animationRow * 4 + Math.floor(enemyAnimationTime * 8) % 4;
        });
    }
    // Dificuldade progressiva (Mateus)
    let enemySpawnTimer = 0;
    let currentSpawnInterval = SPAWN_INTERVAL;
    k.onUpdate(() => {
        if (gameOver) return;
        enemySpawnTimer += k.dt();
        if (enemySpawnTimer >= currentSpawnInterval) {
            enemySpawnTimer -= currentSpawnInterval;
            spawnEnemy();
        }
    });
    // Configurações dos disparos (Mateus)
    const ATTACK_INTERVAL =  0.8;
    const BULLET_SPEED = 400;
    // Identificação do inimigo mais próximo (Mateus)
    function getNearestEnemy() {
        const enemies = k.get("enemy");
        let nearest = null;
        let minDistance = Infinity;
        for (const enemy of enemies) {
            const distance = player.pos.dist(enemy.pos);
            if (distance < minDistance) {
                minDistance = distance;
                nearest = enemy;
            }
        }
        return nearest;
    }
    // Criação dos projéteis (Mateus)
    function shoot() {
        if (gameOver) return;
        const target = getNearestEnemy();
        if (!target) return;
        const difference = target.pos.sub(player.pos);
        if (difference.x === 0 && difference.y === 0) return;
        const direction = difference.unit();
        k.add([
            k.circle(6), k.pos(player.pos.x, player.pos.y), k.color(255, 220, 50), k.anchor("center"), k.area(),
            k.move(direction, BULLET_SPEED), k.opacity(1), k.lifespan(3), "bullet",
        ]);
    }
    // Disparos automáticos (Mateus)
    k.loop(ATTACK_INTERVAL, () => shoot());
    // Contador de eliminações (Loury)
    let kills = 0;
    const killText = k.add([ k.text("Eliminações: 0", { size: 24 }), k.pos(20, 20), k.color(255, 255, 255), k.z(100), ]);
    // Morte dos esqueletos (Loury)
    function enemyDeath(enemy) {
        // Efeito sonoro (Mateus)
        k.play("esqueleto", { volume: 0.25 });
        const row = enemy.animationRow;
        const death = k.add([
            k.sprite("skeleton_death", { frame: row * 4 }), k.pos(enemy.pos.x, enemy.pos.y), k.anchor("center"),
            k.scale(SKELETON_SCALE), k.z(2),
        ]);
        death.flipX = enemy.visual.flipX;
        // Animação de morte (Loury)
        let deathTime = 0;
        death.onUpdate(() => {
            deathTime += k.dt();
            const frame = Math.floor(deathTime * 8);
            if (frame >= 4) {
                k.destroy(death);
                return;
            }
            death.frame = row * 4 + frame;
        });
        // Remoção do inimigo (Loury)
        k.destroy(enemy.visual);
        k.destroy(enemy);
    }
    // Colisão entre projéteis e inimigos (Loury)
    k.onCollide("bullet", "enemy", (bullet, enemy) => {
        if (gameOver) return;
        if (!bullet.exists() || !enemy.exists()) return;
        k.destroy(bullet);
        enemyDeath(enemy);
        kills++;
        killText.text = "Eliminações: " + kills;
    });
    // Configurações de vida do jogador (Mateus)
    const MAX_HEALTH = 100;
    const ENEMY_DAMAGE = 10;
    const DAMAGE_COOLDOWN = 1;
    let health = MAX_HEALTH;
    let invulnerability = 0;
    let gameOver = false;
    // Fundo da barra de vida (Mateus)
    k.add([ k.rect(220, 20), k.pos(GAME_WIDTH - 240, 50), k.color(100, 30, 30), k.z(100), ]);
    // Barra de vida do jogador (Mateus)
    const healthBar = k.add([ k.rect(220, 20), k.pos(GAME_WIDTH - 240, 50), k.color(50, 200, 80), k.z(101), ]);
    // Contador de vida (Mateus)
    const healthText = k.add([
        k.text("Vida: 100/100", { size: 24 }), k.pos(GAME_WIDTH - 240, 20), k.color(255, 255, 255), k.z(100),
    ]);
    // Sistema de dano do jogador (Mateus)
    function takeDamage() {
        if (invulnerability > 0 || gameOver) return;
        health = Math.max(0, health - ENEMY_DAMAGE);
        invulnerability = DAMAGE_COOLDOWN;
        healthBar.width = 220 * health / MAX_HEALTH;
        healthText.text = "Vida: " + health + "/100";
        if (health <= 30) healthBar.color = k.rgb(220, 50, 50);
        else if (health <= 60) healthBar.color = k.rgb(240, 190, 40);
        // Sequência de morte do personagem (Mateus)
        if (health <= 0) {
            gameOver = true;
            music.stop();
            playerIdle.opacity = 0;
            playerWalk.opacity = 0;
            k.get("bullet").forEach(bullet => k.destroy(bullet));
            // Transição independente do evento de áudio (Mateus)
            k.wait(2, () => {
                k.go("game_over", { kills, health, elapsedTime });
            });
            // Efeito sonoro de morte (Loury)
            try {
                k.play("morte", { volume: 1, loop: false });
            } catch (error) {
                console.warn("Erro ao reproduzir o som da morte:", error);
            }
        }
    }
    // Verificação de contato com os inimigos (Mateus)
    k.onUpdate(() => {
        if (gameOver) return;
        invulnerability = Math.max(0, invulnerability - k.dt());
        for (const enemy of k.get("enemy")) {
            const dx = Math.abs(player.pos.x - enemy.pos.x);
            const dy = Math.abs(player.pos.y - enemy.pos.y);
            if (dx < 35 && dy < 35) {
                takeDamage();
                break;
            }
        }
        if (invulnerability > 0) {
            if (Math.floor(invulnerability * 12) % 2 === 0) {
                playerIdle.opacity = 0;
                playerWalk.opacity = 0;
            }
        }
    });
    // Configurações das sombras (Loury)
    const SHADOW_INTERVAL = 10;
    const SHADOW_OPACITY = 0.55;
    const MAX_SHADOWS = 5;
    const HISTORY_RATE = 1 / 60;
    const playerHistory = [], shadows = [];
    let shadowTime = 0, historyTimer = 0;
    // Criação das sombras (Loury)
    function spawnShadow(delay) {
        k.play("sombra", { volume: 0.5 }); // Audio (Loury)
        const shadow = k.add([
            k.rect(40, 40), k.pos(player.pos.x, player.pos.y), k.anchor("center"), k.opacity(0), k.area(), "shadow",
        ]);
        // Sprite de repouso da sombra (Loury)
        const idle = characterVisual("player_idle", shadow.pos, SHADOW_OPACITY, [120, 50, 180], 9);
        // Sprite de caminhada da sombra (Loury)
        const walk = characterVisual("player_walk", shadow.pos, 0, [120, 50, 180], 9);
        shadows.push({ body: shadow, idle, walk, delay, index: 0 });
    }
    // Registro e reprodução dos movimentos (Loury)
    k.onUpdate(() => {
        if (gameOver) return;
        shadowTime += k.dt();
        historyTimer += k.dt();
        if (historyTimer >= HISTORY_RATE) {
            historyTimer %= HISTORY_RATE;
            playerHistory.push({ time: shadowTime, x: player.pos.x, y: player.pos.y,
                moving, frame: currentFrame });
        }
        while (shadows.length < MAX_SHADOWS && shadowTime >= (shadows.length + 1) * SHADOW_INTERVAL) {
            const delay = (shadows.length + 1) * SHADOW_INTERVAL;
            spawnShadow(delay);
        }
        for (const shadow of shadows) {
            const targetTime = shadowTime - shadow.delay;
            if (playerHistory.length === 0) continue;
            while (shadow.index < playerHistory.length - 1 && playerHistory[shadow.index + 1].time <= targetTime) {
                shadow.index++;
            }
            const movement = playerHistory[shadow.index];
            // Reprodução da posição e animação (Loury)
            for (const object of [shadow.body, shadow.idle, shadow.walk]) {
                syncPosition(object, movement);
            }
            showAnimation(shadow.idle, shadow.walk, movement.moving,
                movement.frame, SHADOW_OPACITY);
            const dx = Math.abs(player.pos.x - shadow.body.pos.x);
            const dy = Math.abs(player.pos.y - shadow.body.pos.y);
            if (dx < 40 && dy < 40) takeDamage();
            if (gameOver) return;
        }
        const oldestTime = shadowTime - MAX_SHADOWS * SHADOW_INTERVAL - 2;
        let removeCount = 0;
        while (removeCount < playerHistory.length - 1 && playerHistory[removeCount + 1].time < oldestTime) {
            removeCount++;
        }
        if (removeCount > 0) {
            playerHistory.splice(0, removeCount);
            for (const shadow of shadows) {
                shadow.index = Math.max(0, shadow.index - removeCount);
            }
        }
    });
    
    // Estado do temporizador (Loury)
    let elapsedTime = 0;
    let remainingTime = MATCH_DURATION;
    // Cronômetro da partida (Loury)
    const timerText = addText(formatTime(MATCH_DURATION), 36, GAME_WIDTH / 2, 20, [255, 255, 255], "top", 100);
    // Objetivo da partida (Loury)
    addText("Sobreviva!", 18, GAME_WIDTH / 2, 65, [200, 200, 200], "top", 100);
    // Atualização do temporizador (Loury)
    k.onUpdate(() => {
        if (gameOver) return;
        elapsedTime += k.dt();
        remainingTime = Math.max(0, MATCH_DURATION - elapsedTime);
        timerText.text = formatTime(remainingTime);
        // Dificuldade progressiva (Loury)
        const difficulty = Math.min(5, Math.floor(elapsedTime / 30));
        ENEMY_SPEED = 150 + difficulty * 10;
        currentSpawnInterval = Math.max(0.3, SPAWN_INTERVAL - difficulty * 0.1);
        // Alerta nos últimos 30 segundos (Loury)
        if (remainingTime <= 30) timerText.color = k.rgb(255, 60, 60);
        // Vitória ao terminar o tempo (Loury)
        if (remainingTime <= 0) {
            gameOver = true;
            music.stop(); // Audio (Loury)
            k.go("victory", { kills, health, elapsedTime });
        }
    });
}); // Fim da cena principal (Mateus)

// Interface de encerramento da partida (Loury)
function resultScreen(victory, { kills, health, elapsedTime }) {
    const accent = victory ? k.rgb(222, 180, 91) : k.rgb(212, 80, 89);
    // Fundo da tela (Loury)
    k.add([ k.rect(GAME_WIDTH, GAME_HEIGHT), k.pos(0, 0), k.color(12, 10, 20), k.z(-10), ]);
    // Painel de resultados (Loury)
    k.add([
        k.rect(620, 620), k.pos(GAME_WIDTH / 2, GAME_HEIGHT / 2), k.anchor("center"), k.color(25, 22, 35),
        k.outline(2, accent),
    ]);
    // Nome do jogo (Loury)
    addText("NEVER RETRACE", 24, GAME_WIDTH / 2, 90, [170, 165, 185]);
    // Resultado da partida (Loury)
    k.add([
        k.text(victory ? "VITORIA!" : "DERROTA", { size: 64, }), k.pos(GAME_WIDTH / 2, 165), k.anchor("center"),
        k.color(accent),
    ]);
    // Mensagem de encerramento (Loury)
    addText(victory ? "Voce escapou do seu passado." : "Seu passado alcancou voce.", 22, GAME_WIDTH / 2, 225, [200, 195, 210]);
    // Linha divisoria (Loury)
    k.add([ k.rect(480, 2), k.pos(GAME_WIDTH / 2, 265), k.anchor("center"), k.color(70, 65, 85), ]);
    // Tempo de sobrevivencia (Loury)
    addText("Tempo de sobrevivencia", 22, GAME_WIDTH / 2, 305, [180, 175, 195]);
    addText(formatTime(Math.min(elapsedTime, MATCH_DURATION)), 48, GAME_WIDTH / 2, 355, [255, 255, 255]);
    // Estatisticas da partida (Loury)
    addText("Eliminacoes: " + kills, 25, GAME_WIDTH / 2 - 140, 435, [230, 230, 240]);
    addText("Vida: " + health + "%", 25, GAME_WIDTH / 2 + 140, 435, [230, 230, 240]);
    // Botao de reiniciar (Loury)
    const restartButton = k.add([
        k.rect(380, 60), k.pos(GAME_WIDTH / 2, 545), k.anchor("center"), k.color(accent), k.area(), k.scale(1),
        k.z(10),
    ]);
    const restartText = addText("JOGAR NOVAMENTE", 24, GAME_WIDTH / 2, 545, [15, 12, 20], "center", 11);
    // Efeito ao passar o mouse (Mateus)
    restartButton.onUpdate(() => {
        const hovered = restartButton.isHovering();
        restartButton.scale = k.vec2(hovered ? 1.05 : 1);
        restartText.color = hovered ? k.rgb(255, 255, 255) : k.rgb(15, 12, 20);
    });
    // Reinicio pelo botao (Mateus)
    restartButton.onClick(() => k.go("game"));
    // Reinicio pelo teclado (Mateus)
    k.onKeyPress("r", () => k.go("game"));
    addText("Pressione R para reiniciar", 18, GAME_WIDTH / 2, 610, [150, 145, 170]);
    // Retorno ao menu principal (Mateus)
    k.onKeyPress("escape", () => k.go("menu"));
    addText("ESC - Menu principal", 18, GAME_WIDTH / 2, 640, [150, 145, 170]);
}

// Tela definitiva de derrota (Mateus)
k.scene("game_over", stats => resultScreen(false, stats));

// Tela definitiva de vitoria (Mateus)
k.scene("victory", stats => resultScreen(true, stats));

// Criacao de botoes do menu (Mateus)
function menuButton(label, y, action) {
    const button = k.add([
        k.rect(320, 54), k.pos(GAME_WIDTH / 2, y), k.anchor("center"), k.color(65, 45, 95), k.outline(2,
        k.rgb(135, 100, 180)), k.area(), k.scale(1), k.z(20),
    ]);
    addText(label, 25, GAME_WIDTH / 2, y, [255, 255, 255], "center", 21);
    button.onUpdate(() => {
        const hovered = button.isHovering();
        button.color = hovered ? k.rgb(120, 80, 170) : k.rgb(65, 45, 95);
        button.scale = k.vec2(hovered ? 1.05 : 1);
    });
    button.onClick(action);
}

// Fundo das telas do menu (Mateus)
function menuBackground() {
    addArena();
    k.add([ k.rect(GAME_WIDTH, GAME_HEIGHT), k.pos(0, 0), k.color(12, 9, 20), k.opacity(0.88), k.z(-90), ]);
}

// Menu principal (Mateus)
k.scene("menu", () => {
    menuBackground();
    addText("NEVER RETRACE", 76, GAME_WIDTH / 2, 100, [235, 225, 250]);
    addText("Seu maior inimigo é seu passado.", 24, GAME_WIDTH / 2, 170, [175, 145, 210]);
    // Personagem e sombras animadas (Mateus)
    for (let i = 0; i < 4; i++) {
        const character = k.add([
            k.sprite("player_walk"), k.pos(GAME_WIDTH / 2 - 120 + i * 65, 285), k.anchor("center"), k.scale(2.5),
            k.color(i === 3 ? 255 : 120, i === 3 ? 255 : 50, i === 3 ? 255 : 180),
            k.opacity(i === 3 ? 1 : 0.2 + i * 0.2), k.z(5 + i),
        ]);
        let menuAnimation = 0;
        character.onUpdate(() => {
            menuAnimation += k.dt();
            character.frame = (Math.floor(menuAnimation * 8) % 8) * 4 + 2;
        });
    }
    // Botao jogar (Mateus)
    menuButton("JOGAR", 405, () => k.go("game"));
    // Botao de instrucoes (Mateus)
    menuButton("COMO JOGAR", 475, () => k.go("instructions"));
    // Botao de creditos (Mateus)
    menuButton("CREDITOS", 545, () => k.go("credits"));
    // Atalho para iniciar (Mateus)
    k.onKeyPress("enter", () => k.go("game"));
    addText("2026 | KAPLAY", 20, GAME_WIDTH / 2, 650, [180, 165, 200]);
    addText("Versao 1.0", 14, GAME_WIDTH - 20, GAME_HEIGHT - 20, [130, 120, 150], "botright");
});

// Tela de instrucoes (Mateus)
k.scene("instructions", () => {
    menuBackground();
    addText("COMO JOGAR", 54, GAME_WIDTH / 2, 80, [210, 185, 245]);
    const instructions = [
        "W, A, S, D - Movimente o personagem.",
        "Os disparos acontecem automaticamente.",
        "Elimine os esqueletos e evite o contato.",
        "A cada 10 segundos surge uma nova sombra.",
        "As sombras repetem seus movimentos anteriores.",
        "Evite retornar pelo mesmo caminho.",
        "Sobreviva durante " + MATCH_DURATION + " segundos para vencer.",
    ];
    instructions.forEach((line, index) => {
        addText(line, 25, GAME_WIDTH / 2, 180 + index * 55, [230, 225, 240]);
    });
    menuButton("VOLTAR", 625, () => k.go("menu"));
    k.onKeyPress("escape", () => k.go("menu"));
});

// Tela de creditos (Mateus)
k.scene("credits", () => {
    menuBackground();
    // Titulo
    addText("CREDITOS", 48, GAME_WIDTH / 2, 55, [210, 185, 245]);
    addText("NEVER RETRACE", 30, GAME_WIDTH / 2, 110);
    // Desenvolvedores
    addText("DESENVOLVIMENTO", 24, GAME_WIDTH / 2, 175, [180, 155, 210]);
    addText("Mateus Oliveira e Louryellen Costa", 25, GAME_WIDTH / 2, 210);
    // Recursos graficos
    addText("RECURSOS GRAFICOS", 24, GAME_WIDTH / 2, 275, [180, 155, 210]);
    addText("Cenário da arena - itch.io", 20, GAME_WIDTH / 2, 310);
    addText("Dark Hatman Topdown Character - itch.io", 20, GAME_WIDTH / 2, 340);
    addText("Skeleton Character Sprites - itch.io", 20, GAME_WIDTH / 2, 370);
    // Efeitos sonoros
    addText("EFEITOS SONOROS", 24, GAME_WIDTH / 2, 425, [180, 155, 210]);
    addText("Universfield, Game Studio e Dragon-Studio", 20, GAME_WIDTH / 2, 460);
    addText("Pixabay", 17, GAME_WIDTH / 2, 485, [160, 150, 180]);
    // Trilha sonora
    addText("TRILHA SONORA ORIGINAL DO JOGO", 24, GAME_WIDTH / 2, 530, [180, 155, 210]);
    addText("Hiran Vinodya - Pixabay", 20, GAME_WIDTH / 2, 565);
    // Identificacao do projeto
    addText("Desafio 3 - Trilha Dev Games", 18, GAME_WIDTH / 2, 610, [175, 160, 195]);
    // Retorno ao menu
    menuButton("VOLTAR", 665, () => k.go("menu"));
    k.onKeyPress("escape", () => k.go("menu"));
});
// Inicializacao do menu principal (Mateus)
k.go("menu");