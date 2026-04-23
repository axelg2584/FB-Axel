export const GAME_W = 288;
export const GAME_H = 512;

export const GROUND_Y = 400;
export const GROUND_H = 112;

export const PIPE_W = 52;
export const PIPE_GAP = 155;
export const PIPE_SPAWN_X = GAME_W + 10;
export const PIPE_SPACING = 200;

export const BIRD_W = 34;
export const BIRD_H = 24;
export const BIRD_X = 60;

export const GRAVITY = 0.25;
export const FLAP_VEL = -5.0;
export const MAX_VEL = 10;

export const BASE_SPEED = 2.0;
export const SPEED_INCREMENT = 0.0005;

export const STATES = {
  TITLE: 'TITLE',
  READY: 'READY',
  PLAYING: 'PLAYING',
  GAME_OVER: 'GAME_OVER',
};

export const COLORS = {
  sky: '#4ec0ca',
  skyGrad: '#89d4dd',
  cloud: '#ffffff',
  ground: '#ded895',
  groundDark: '#bfab2f',
  grassTop: '#5bcd3e',
  pipeBody: '#73bf2e',
  pipeDark: '#558a1a',
  pipeLight: '#a2e05a',
  pipeCap: '#5a9e1e',
  birdYellow: '#ffd700',
  birdOrange: '#ff8c00',
  birdWhite: '#ffffff',
  birdBlack: '#000000',
  birdWing: '#f0a800',
  uiText: '#ffffff',
  uiShadow: '#543847',
  uiPanel: 'rgba(0,0,0,0.4)',
  scoreYellow: '#ffe066',
};
