/* ───────────── the school emblem and SEHWA, made of letters ─────────────
   Every letter has a home in the emblem. Where it is right now, which character it shows and how bright it is
   come from functions of its position and the time. Six different motions: keys 1 to 6. */
const EMB = { x: 109.8, y: 110, r: 99.6 };
const BOOK = "M48.8 87.1H91.5C98 87.1 105 90 109.7 94.6C114.4 90 121.4 87.1 127.9 87.1H170.4V133.2H127.9C121 133.2 114.5 136.5 109.7 141.7C104.9 136.5 98.4 133.2 91.5 133.2H48.8Z";
const HANJA = "/*HANJA*/";
const EXTRA = "'\"^_/\\|()[]{}<>!;~LJ7TYVoO";
const SIGNS = RAMP + EXTRA, LV = 16, E_BLUE = 0, E_WHITE = 1, E_GOLD = 2, E_RIM = 3, E_ICE = 4, E_OPEN = 5, E_CYAN = 6, E_CHAMP = 7;
const INKS_E = [[[18, 84, 205], [150, 212, 255]], [[190, 214, 255], [255, 255, 255]], [[44, 62, 112], [255, 242, 214]], [[120, 66, 8], [255, 224, 122]], [[14, 32, 84], [196, 222, 255]], [[34, 116, 255], [176, 218, 255]], [[60, 190, 255], [200, 248, 255]], [[104, 126, 166], [226, 234, 248]]];
const P_DISC = 0, P_RING = 1, P_BOOK = 2, P_BALL = 3, P_HANJA = 4, P_TEXT = 5;
const BORN = [.6, 1.5, 2.3, 3.2, 3.9, 4.9];    // when each line of the listing has been typed
const wave = (r, a, t) => .5 * Math.sin(9 * r - 2.2 * t) + .3 * Math.sin(4 * r + 3 * a + 1.3 * t);
const smooth = p => { p = clamp(p); return p * p * (3 - 2 * p); };
let sheet, grids = [];
const blue = document.createElement("canvas");
blue.width = blue.height = 64;
{ const g = blue.getContext("2d"), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "rgba(60,130,255,.8)"); q.addColorStop(.45, "rgba(50,110,240,.3)"); q.addColorStop(1, "rgba(40,90,220,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }

/* A: white on a full blue disc. B: colours turned round, blue shapes on the open sky. C: the same in lines only, with letters running through the book */
let grain = 100, fine = 150, finest = 216, look = 2, plan = 4;
/* arrangements: r, ey = emblem radius and height · s, cy, tx = tree size and place · name = height of SEHWA · moon = x, y, r · top, tall = code panel */
const BASE = { r: .214, ey: .232, s: .64, cy: .61, tx: .5, name: .915, size: .036, moon: [.165, .2, .098], top: .06, tall: .6, star: false, two: false };
const PLANS = [{},
  { r: .165, ey: .207, s: .73, cy: .573 },
  { r: .18, ey: .59, s: .97, cy: .472, star: true },
  { r: .3, ey: .4, s: .82, cy: .588, tx: .178, two: true, star: true, name: .748, size: .036, moon: [.629, .104, .062], top: .02, tall: .216 },
  { r: .265, ey: .375, s: .8, cy: .543, tx: .185, name: .715, moon: [.055, .16, .07] }].map(q => ({ ...BASE, ...q }));
let P = PLANS[plan - 1];
/* SEHWA: outlines of Cinzel, Bodoni Moda and Cormorant (SIL Open Font License 1.1) */
let face = 1;
const CAPITALS = [[["M0.307 -0.02Q0.334 -0.02 0.372 -0.017Q0.409 -0.014 0.447 -0.009Q0.484 -0.004 0.514 0.001Q0.544 0.006 0.556 0.011L0.544 0.193H0.53Q0.53 0.12 0.478 0.077Q0.426 0.034 0.343 0.034Q0.26 0.034 0.211 0.077Q0.162 0.12 0.16 0.181Q0.157 0.217 0.181 0.251Q0.204 0.284 0.244 0.313L0.52 0.517Q0.579 0.556 0.606 0.611Q0.633 0.666 0.63 0.734Q0.626 0.866 0.535 0.943Q0.444 1.02 0.289 1.02Q0.236 1.02 0.181 1.011Q0.126 1.001 0.08 0.982Q0.034 0.963 0.007 0.936Q-0.001 0.907 0 0.866Q0.002 0.826 0.012 0.782Q0.022 0.739 0.036 0.709H0.049Q0.043 0.781 0.073 0.841Q0.103 0.9 0.161 0.934Q0.219 0.967 0.297 0.966Q0.386 0.963 0.439 0.916Q0.493 0.869 0.493 0.794Q0.493 0.751 0.47 0.716Q0.447 0.681 0.399 0.653L0.14 0.457Q0.074 0.414 0.047 0.354Q0.019 0.293 0.023 0.227Q0.027 0.159 0.062 0.102Q0.096 0.046 0.158 0.013Q0.22 -0.02 0.307 -0.02ZM0.557 -0.006 0.556 0.024H0.407V-0.006Z",0.63],["M0.284 0V1H0.11V0ZM0.663 0.944 0.687 1H0.28V0.944ZM0.609 0.48V0.534H0.28V0.48ZM0.676 0V0.056H0.28V0ZM0.763 0.729 0.691 1H0.424L0.476 0.944Q0.549 0.944 0.601 0.918Q0.654 0.891 0.69 0.842Q0.726 0.793 0.749 0.729ZM0.609 0.531V0.654H0.594V0.639Q0.594 0.594 0.564 0.564Q0.534 0.534 0.49 0.534V0.531ZM0.609 0.36V0.483H0.49V0.48Q0.534 0.479 0.564 0.449Q0.594 0.419 0.594 0.374V0.36ZM0.676 0.051V0.2H0.661V0.18Q0.661 0.126 0.627 0.091Q0.593 0.056 0.536 0.054V0.051ZM0.676 -0.026V0.016L0.501 0Q0.533 0 0.568 -0.004Q0.603 -0.009 0.633 -0.014Q0.663 -0.02 0.676 -0.026ZM0.114 0.896V1H0V0.986Q0 0.986 0.009 0.986Q0.019 0.986 0.019 0.986Q0.056 0.986 0.082 0.959Q0.109 0.933 0.11 0.896ZM0.114 0.104H0.11Q0.109 0.067 0.082 0.041Q0.056 0.014 0.019 0.014Q0.019 0.014 0.009 0.014Q0 0.014 0 0.014V0H0.114Z",0.763],["M0.961 0V1H0.787V0ZM0.284 0V1H0.11V0ZM0.8 0.476V0.53H0.27V0.476ZM0.114 0.896V1H0V0.986Q0 0.986 0.009 0.986Q0.019 0.986 0.019 0.986Q0.056 0.986 0.082 0.959Q0.109 0.933 0.11 0.896ZM0.114 0.104H0.11Q0.109 0.067 0.082 0.041Q0.056 0.014 0.019 0.014Q0.019 0.014 0.009 0.014Q0 0.014 0 0.014V0H0.114ZM0.28 0.896H0.284Q0.286 0.933 0.312 0.959Q0.339 0.986 0.376 0.986Q0.376 0.986 0.384 0.986Q0.393 0.986 0.394 0.986V1H0.28ZM0.28 0.104V0H0.394V0.014Q0.393 0.014 0.384 0.014Q0.376 0.014 0.376 0.014Q0.339 0.014 0.312 0.041Q0.286 0.067 0.284 0.104ZM0.791 0.896V1H0.677V0.986Q0.679 0.986 0.687 0.986Q0.696 0.986 0.696 0.986Q0.733 0.986 0.76 0.959Q0.787 0.933 0.787 0.896ZM0.791 0.104H0.787Q0.787 0.067 0.76 0.041Q0.733 0.014 0.696 0.014Q0.696 0.014 0.687 0.014Q0.679 0.014 0.677 0.014V0H0.791ZM0.957 0.896H0.961Q0.963 0.933 0.989 0.959Q1.016 0.986 1.053 0.986Q1.053 0.986 1.062 0.986Q1.071 0.986 1.071 0.986V1H0.957ZM0.957 0.104V0H1.071V0.014Q1.071 0.014 1.062 0.014Q1.053 0.014 1.053 0.014Q1.016 0.014 0.989 0.041Q0.963 0.067 0.961 0.104Z",1.071],["M0.103 0.009H0.296L0.537 0.723L0.471 1.023ZM0.791 -0.023 0.813 0.11 0.519 0.864Q0.519 0.864 0.51 0.889Q0.501 0.913 0.494 0.949Q0.486 0.986 0.484 1.023H0.471L0.437 0.867L0.779 -0.023ZM0.791 -0.021 1.101 0.721 1.046 1.023 0.71 0.22ZM1.354 0.009 1.086 0.864Q1.086 0.864 1.079 0.89Q1.071 0.916 1.065 0.952Q1.059 0.989 1.059 1.023H1.046L1.013 0.881L1.261 0.009ZM1.234 0.103Q1.246 0.06 1.227 0.037Q1.209 0.014 1.18 0.014H1.167V0H1.461V0.014Q1.461 0.014 1.456 0.014Q1.45 0.014 1.45 0.014Q1.417 0.014 1.379 0.035Q1.34 0.056 1.324 0.103ZM0.33 0.103H0.137Q0.119 0.056 0.081 0.035Q0.044 0.014 0.011 0.014Q0.011 0.014 0.006 0.014Q0 0.014 0 0.014V0H0.396V0.014H0.383Q0.356 0.014 0.335 0.037Q0.314 0.06 0.33 0.103Z",1.461],["M0.54 -0.026 0.991 0.991H0.78L0.473 0.203ZM0.233 0.896Q0.221 0.924 0.229 0.944Q0.236 0.964 0.253 0.975Q0.27 0.986 0.287 0.986H0.3V1H0V0.986Q0 0.986 0.006 0.986Q0.013 0.986 0.013 0.986Q0.046 0.986 0.081 0.965Q0.116 0.944 0.139 0.896ZM0.54 -0.026 0.547 0.124 0.191 0.996H0.094L0.463 0.149Q0.466 0.143 0.475 0.121Q0.484 0.099 0.496 0.07Q0.509 0.041 0.517 0.015Q0.526 -0.011 0.527 -0.026ZM0.707 0.643V0.697H0.277V0.643ZM0.743 0.896H0.949Q0.971 0.944 1.006 0.965Q1.041 0.986 1.074 0.986Q1.074 0.986 1.08 0.986Q1.086 0.986 1.086 0.986V1H0.676V0.986H0.689Q0.716 0.986 0.737 0.962Q0.759 0.939 0.743 0.896Z",1.086]],[["M0.351 1.019Q0.272 1.019 0.213 0.994Q0.154 0.969 0.113 0.927L0.023 1.013H0V0.715H0.026Q0.041 0.77 0.067 0.82Q0.093 0.869 0.131 0.908Q0.169 0.947 0.221 0.97Q0.273 0.993 0.34 0.993Q0.407 0.993 0.455 0.969Q0.503 0.946 0.529 0.903Q0.555 0.86 0.555 0.801Q0.555 0.745 0.526 0.707Q0.497 0.669 0.45 0.641Q0.402 0.613 0.345 0.589Q0.288 0.565 0.231 0.537Q0.174 0.51 0.126 0.472Q0.079 0.434 0.05 0.379Q0.021 0.325 0.021 0.245Q0.021 0.165 0.061 0.107Q0.101 0.049 0.166 0.018Q0.232 -0.013 0.309 -0.013Q0.371 -0.013 0.424 0.006Q0.477 0.026 0.517 0.065L0.605 -0.013H0.627V0.277H0.601Q0.58 0.193 0.541 0.134Q0.501 0.075 0.446 0.045Q0.391 0.015 0.32 0.015Q0.235 0.015 0.189 0.057Q0.144 0.099 0.144 0.168Q0.144 0.218 0.173 0.253Q0.201 0.288 0.248 0.315Q0.295 0.341 0.352 0.366Q0.409 0.39 0.465 0.419Q0.521 0.448 0.568 0.488Q0.615 0.527 0.644 0.584Q0.673 0.641 0.673 0.721Q0.673 0.812 0.631 0.879Q0.59 0.946 0.517 0.983Q0.445 1.019 0.351 1.019Z",0.673],["M0 1V0.974H0.12V0.026H0V0H0.744V0.273H0.718Q0.712 0.202 0.684 0.146Q0.657 0.09 0.605 0.058Q0.553 0.026 0.475 0.026H0.295V0.974H0.461Q0.553 0.974 0.61 0.941Q0.667 0.907 0.696 0.846Q0.725 0.785 0.731 0.7H0.757V1ZM0.503 0.641Q0.497 0.596 0.476 0.564Q0.454 0.531 0.422 0.514Q0.389 0.496 0.351 0.496H0.262V0.47H0.351Q0.389 0.47 0.422 0.454Q0.454 0.437 0.476 0.406Q0.497 0.375 0.503 0.331H0.529V0.641Z",0.757],["M0.981 0V0.026H0.861V0.974H0.981V1H0.561V0.974H0.687V0.52H0.295V0.974H0.42V1H0V0.974H0.12V0.026H0V0H0.42V0.026H0.295V0.493H0.687V0.026H0.561V0Z",0.981],["M0.457 1.013 0.119 0.026H0V0H1.053V0.026H0.708L0.965 0.787L1.24 0.026H1.115V0H1.38V0.026H1.269L0.913 1.013H0.865L0.526 0.026H0.313L0.571 0.787L0.698 0.439L0.713 0.482L0.518 1.013ZM0.811 0.38 0.787 0.361 0.913 0.009 0.941 0.015Z",1.38],["M0.244 0.689V0.663H0.663V0.689ZM0.535 -0.019 0.879 0.974H0.983V1H0.553V0.974H0.677L0.425 0.194L0.153 0.974H0.294V1H0V0.974H0.122L0.473 -0.019Z",0.983]],[["M0.147 0.171Q0.147 0.234 0.179 0.279Q0.211 0.325 0.262 0.362Q0.312 0.398 0.368 0.434Q0.429 0.47 0.484 0.512Q0.539 0.554 0.575 0.607Q0.611 0.661 0.611 0.738Q0.611 0.821 0.568 0.884Q0.525 0.947 0.449 0.983Q0.373 1.019 0.271 1.019Q0.227 1.019 0.18 1.011Q0.133 1.003 0.092 0.989Q0.051 0.974 0.026 0.958Q0.019 0.954 0.015 0.947Q0.011 0.941 0.01 0.928L0 0.686Q-0.001 0.678 0.007 0.678Q0.016 0.677 0.018 0.683Q0.037 0.731 0.063 0.785Q0.09 0.838 0.125 0.883Q0.16 0.928 0.206 0.956Q0.251 0.984 0.311 0.984Q0.352 0.984 0.389 0.97Q0.426 0.955 0.45 0.919Q0.474 0.883 0.474 0.821Q0.474 0.746 0.439 0.692Q0.405 0.638 0.352 0.598Q0.299 0.558 0.242 0.523Q0.186 0.486 0.135 0.448Q0.083 0.41 0.051 0.359Q0.018 0.309 0.018 0.237Q0.018 0.149 0.066 0.093Q0.114 0.037 0.188 0.01Q0.263 -0.018 0.341 -0.018Q0.394 -0.018 0.448 -0.008Q0.503 0.002 0.541 0.019Q0.555 0.024 0.56 0.032Q0.565 0.04 0.565 0.05L0.568 0.266Q0.568 0.272 0.561 0.274Q0.554 0.275 0.551 0.27Q0.543 0.246 0.527 0.204Q0.511 0.162 0.482 0.118Q0.453 0.075 0.41 0.045Q0.367 0.014 0.304 0.014Q0.256 0.014 0.221 0.034Q0.186 0.053 0.167 0.087Q0.147 0.122 0.147 0.171Z",0.611],["M0.699 1H0.005Q0 1 0 0.99Q0 0.981 0.005 0.981Q0.058 0.981 0.083 0.973Q0.109 0.965 0.118 0.941Q0.126 0.917 0.126 0.87V0.13Q0.126 0.083 0.118 0.06Q0.109 0.037 0.083 0.028Q0.058 0.019 0.005 0.019Q0 0.019 0 0.01Q0 0 0.005 0H0.67Q0.686 0 0.686 0.014L0.69 0.222Q0.69 0.226 0.682 0.226Q0.674 0.227 0.67 0.222Q0.653 0.131 0.597 0.086Q0.541 0.042 0.45 0.042H0.384Q0.344 0.042 0.321 0.05Q0.298 0.059 0.288 0.079Q0.278 0.099 0.278 0.133V0.864Q0.278 0.898 0.287 0.919Q0.296 0.941 0.315 0.95Q0.334 0.958 0.37 0.958H0.448Q0.557 0.958 0.624 0.906Q0.691 0.854 0.72 0.752Q0.722 0.747 0.73 0.749Q0.739 0.75 0.739 0.754Q0.733 0.798 0.728 0.861Q0.723 0.923 0.723 0.976Q0.723 1 0.699 1ZM0.61 0.638Q0.61 0.571 0.565 0.536Q0.52 0.501 0.43 0.501H0.206V0.459H0.432Q0.522 0.459 0.565 0.429Q0.608 0.398 0.608 0.341Q0.608 0.336 0.617 0.336Q0.626 0.336 0.626 0.341Q0.626 0.392 0.625 0.421Q0.624 0.45 0.624 0.48Q0.624 0.518 0.626 0.556Q0.629 0.594 0.629 0.638Q0.629 0.642 0.619 0.642Q0.61 0.642 0.61 0.638Z",0.739],["M0.837 0.133Q0.837 0.086 0.827 0.062Q0.818 0.038 0.789 0.029Q0.76 0.019 0.701 0.019Q0.696 0.019 0.696 0.01Q0.696 0 0.701 0Q0.741 0 0.793 0.002Q0.845 0.005 0.914 0.005Q0.97 0.005 1.024 0.002Q1.078 0 1.118 0Q1.123 0 1.123 0.01Q1.123 0.019 1.118 0.019Q1.062 0.019 1.034 0.028Q1.006 0.037 0.997 0.06Q0.987 0.083 0.987 0.13V0.87Q0.987 0.917 0.997 0.941Q1.006 0.965 1.034 0.973Q1.062 0.981 1.118 0.981Q1.123 0.981 1.123 0.99Q1.123 1 1.118 1Q1.078 1 1.024 0.998Q0.97 0.997 0.914 0.997Q0.845 0.997 0.793 0.998Q0.741 1 0.701 1Q0.696 1 0.696 0.99Q0.696 0.981 0.701 0.981Q0.76 0.981 0.789 0.973Q0.818 0.965 0.827 0.941Q0.837 0.917 0.837 0.87ZM0.205 0.501V0.459H0.906V0.501ZM0.134 0.87V0.13Q0.134 0.083 0.125 0.06Q0.115 0.037 0.088 0.028Q0.061 0.019 0.005 0.019Q0.002 0.019 0.002 0.01Q0.002 0 0.005 0Q0.046 0 0.098 0.002Q0.149 0.005 0.205 0.005Q0.274 0.005 0.326 0.002Q0.379 0 0.421 0Q0.424 0 0.424 0.01Q0.424 0.019 0.421 0.019Q0.363 0.019 0.334 0.029Q0.306 0.038 0.296 0.062Q0.286 0.086 0.286 0.133V0.87Q0.286 0.917 0.296 0.941Q0.306 0.965 0.335 0.973Q0.365 0.981 0.421 0.981Q0.424 0.981 0.424 0.99Q0.424 1 0.421 1Q0.378 1 0.326 0.998Q0.274 0.997 0.205 0.997Q0.149 0.997 0.096 0.998Q0.043 1 0.003 1Q0 1 0 0.99Q0 0.981 0.003 0.981Q0.059 0.981 0.086 0.973Q0.114 0.965 0.124 0.941Q0.134 0.917 0.134 0.87Z",1.123],["M0.771 0.474 0.571 0.998Q0.57 1.005 0.554 1.005Q0.539 1.005 0.536 0.998L0.131 0.133Q0.11 0.086 0.094 0.062Q0.077 0.038 0.057 0.029Q0.037 0.019 0.005 0.019Q0 0.019 0 0.01Q0 0 0.005 0Q0.026 0 0.039 0.002Q0.053 0.003 0.073 0.004Q0.093 0.005 0.126 0.005Q0.19 0.005 0.23 0.004Q0.269 0.003 0.296 0.002Q0.323 0 0.344 0Q0.349 0 0.349 0.01Q0.349 0.019 0.344 0.019Q0.28 0.019 0.268 0.044Q0.256 0.069 0.293 0.149L0.614 0.832L0.55 0.931L0.742 0.432ZM1.477 0Q1.48 0 1.48 0.01Q1.48 0.019 1.477 0.019Q1.421 0.019 1.373 0.062Q1.325 0.104 1.291 0.187L0.981 0.998Q0.979 1.005 0.964 1.005Q0.949 1.005 0.946 0.998L0.541 0.133Q0.515 0.077 0.49 0.048Q0.464 0.019 0.429 0.019Q0.424 0.019 0.424 0.01Q0.424 0 0.429 0Q0.446 0 0.46 0.002Q0.474 0.003 0.49 0.004Q0.507 0.005 0.538 0.005Q0.614 0.005 0.65 0.002Q0.686 0 0.712 0Q0.717 0 0.717 0.01Q0.717 0.019 0.712 0.019Q0.667 0.019 0.666 0.042Q0.664 0.066 0.702 0.149L1.026 0.832L0.962 0.931L1.245 0.192Q1.274 0.114 1.251 0.066Q1.229 0.019 1.16 0.019Q1.155 0.019 1.155 0.01Q1.155 0 1.16 0Q1.202 0 1.239 0.002Q1.277 0.005 1.334 0.005Q1.379 0.005 1.408 0.002Q1.437 0 1.477 0ZM0.752 0.432 0.848 0.181Q0.882 0.096 0.878 0.058Q0.874 0.019 0.829 0.019Q0.824 0.019 0.824 0.01Q0.824 0 0.829 0Q0.845 0 0.852 0.002Q0.859 0.003 0.875 0.004Q0.891 0.005 0.933 0.005Q0.974 0.005 1 0.002Q1.026 0 1.062 0Q1.066 0 1.066 0.01Q1.066 0.019 1.062 0.019Q1.01 0.019 0.967 0.058Q0.925 0.098 0.891 0.187L0.781 0.474Z",1.48],["M0.355 0.504 0.379 0.462H0.709L0.72 0.504ZM1.147 0.981Q1.154 0.981 1.154 0.99Q1.154 1 1.147 1Q1.099 1 1.049 0.997Q0.998 0.994 0.952 0.994Q0.899 0.994 0.86 0.997Q0.821 1 0.773 1Q0.766 1 0.766 0.99Q0.766 0.981 0.773 0.981Q0.845 0.981 0.859 0.955Q0.874 0.93 0.835 0.854L0.501 0.174L0.566 0.067L0.25 0.781Q0.208 0.878 0.247 0.93Q0.286 0.981 0.381 0.981Q0.389 0.981 0.389 0.99Q0.389 1 0.381 1Q0.333 1 0.293 0.997Q0.253 0.994 0.192 0.994Q0.131 0.994 0.095 0.997Q0.059 1 0.006 1Q0 1 0 0.99Q0 0.981 0.006 0.981Q0.05 0.981 0.081 0.963Q0.112 0.946 0.142 0.898Q0.173 0.851 0.21 0.766L0.554 -0.01Q0.557 -0.014 0.568 -0.014Q0.579 -0.014 0.581 -0.01L0.973 0.781Q1.01 0.858 1.038 0.902Q1.067 0.946 1.093 0.963Q1.118 0.981 1.147 0.981Z",1.154]]];
let draft = 7, caretAt = [0, 0], fw, fh, fcols, frows, FZ, FM, FG, ER, EX, EY, points = [], rim = [], emblemChars = 0;

/* coverage of the 2 × 3 parts of every cell */
function coverage(paint) {
  const c = document.createElement("canvas"); c.width = fcols * 2; c.height = frows * 3;
  const g = c.getContext("2d", { willReadFrequently: true }); g.scale(2 / fw, 3 / fh); g.fillStyle = g.strokeStyle = "#fff"; paint(g);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  return (x, y) => [0, 1, 2, 3, 4, 5].map(k => d[(((y * 3 + (k >> 1)) * c.width) + x * 2 + (k & 1)) * 4 + 3] / 255);
}
let gridNow = 0, nameCuts = [], nameTop = 0, nameSize = 0;
const useGrid = n => { gridNow = n; ({ fw, fh, fcols, frows, FZ, FM, FG, sheet } = grids[n]); };
/* Distance between capitals so that the white between every two of them looks the same: slanted and open letters move closer */
function spacing(set, target) {
  const N = 80, edge = set.map(([d, w]) => {
    const c = document.createElement("canvas"); c.width = (w + 1) * N; c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); g.translate(N / 2, 0); g.scale(N, N); g.fill(new Path2D(d));
    const px = g.getImageData(0, 0, c.width, N).data, L = [], R = [];
    for (let y = 0; y < N; y++) { let a = -1, z = -1; for (let x = 0; x < c.width; x++) if (px[(y * c.width + x) * 4 + 3] > 100) { if (a < 0) a = x; z = x; } L.push(a < 0 ? 9 : a / N - .5); R.push(a < 0 ? 9 : w + .5 - z / N); }
    return { L, R };
  }), white = (n, gap) => { let s = 0; for (let y = 0; y < N; y++) s += Math.min(target * 1.45, edge[n].R[y] + gap + edge[n + 1].L[y]); return s / N; };
  return set.slice(1).map((_, n) => { let lo = -.4, hi = 2; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (white(n, m) < target) lo = m; else hi = m; } return lo; });
}
/* The emblem is set, not cut. Every character stays whole and stands exactly where it is needed: on the circle, along the lines of
   the open book, or spread evenly between the two edges of a stroke. The outline is drawn by where the characters stand. */
const bend = (a, x) => { let lo = 0, hi = 1, q = (k, t) => { const s = 1 - t; return s * s * s * a[0][k] + 3 * s * s * t * a[1][k] + 3 * s * t * t * a[2][k] + t * t * t * a[3][k]; }; for (let n = 0; n < 24; n++) { const m = (lo + hi) / 2; if (q(0, m) < x) lo = m; else hi = m; } return q(1, lo); };
const mirrored = (x, flat, curve) => { const d = Math.abs(x - 109.7); return d > 18.2 ? flat : bend(curve, 109.7 - d); };
const pageTop = x => mirrored(x, 87.1, [[91.5, 87.1], [98, 87.1], [105, 90], [109.7, 94.6]]), pageFoot = x => mirrored(x, 133.2, [[91.5, 133.2], [98.4, 133.2], [104.9, 136.5], [109.7, 141.7]]);
function setLetters(put, writing) {
  const q = ER / EMB.r, X = x => EX + (x - EMB.x) * q, Y = y => EY + (y - EMB.y) * q;
  useGrid(0);
  // the ring: two lines of characters, each exactly on its circle
  for (const s of [-1, 1]) {
    const R = 86.1 * q + s * fh * .47, step = a => Math.min(fw / Math.max(.01, Math.abs(Math.cos(a))), fh / Math.max(.01, Math.abs(Math.sin(a)))) * .97 / R, at = [];
    let a = s * .01; while (a < TAU + s * .01 - .3 * step(a)) { at.push(a); a += step(a + step(a) / 2); }
    const k = TAU / (a - s * .01); for (const v of at) { const w = -Math.PI / 2 + (v - s * .01) * k + s * .01; put(EX + Math.cos(w) * R, EY + Math.sin(w) * R, P_RING, 0); }
  }
  // the small circle: full lines, each as wide as the circle is at that height
  { const R = 17.4 * q, n = Math.round(2 * R / fh); for (let r = 0; r < n; r++) { const y = -R + (r + .5) * 2 * R / n, half = Math.sqrt(R * R - y * y), m = Math.max(1, Math.round(2 * half / fw)); for (let c = 0; c < m; c++) put(X(109.7) - half + (c + .5) * 2 * half / m, Y(57.6) + y, P_BALL, 0); } }
  // the book: its lines follow the pages
  { const w = 121.6 * q, m = Math.round(w / fw), n = Math.round(46.1 * q / fh); for (let r = 0; r < n; r++) for (let c = 0; c < m; c++) { const x = 48.8 + (c + .5) * 121.6 / m, t = Y(pageTop(x)), f = Y(pageFoot(x)); put(X(x), t + (r + .5) / n * (f - t), P_BOOK, 0); } }
  // the writing: every stroke is filled from edge to edge
  useGrid(1); strokes(g => { g.translate(EX, EY); g.scale(q, q); g.translate(-EMB.x, -EMB.y); g.fill(new Path2D(HANJA)); }, X(62), Y(140), X(158), Y(178), .5, P_HANJA, put);
  if (face) { useGrid(2); writing(put); }
  useGrid(0);
}
/* SEHWA, written like a pen writes it: strong strokes are two lines of characters side by side, fine strokes a single one. x runs 0 … 1 over the width of a letter */
const PEN = [
  [[0, "S", [[.9, .2], [.84, .07], [.7, .02], [.5, .02]]], [0, "S", [[.5, .02], [.24, .02], [.1, .12], [.1, .25]]], [1, "S", [[.1, .25], [.1, .42], [.3, .45], [.5, .505]]], [1, "S", [[.5, .505], [.74, .57], [.92, .62], [.92, .77]]], [0, "S", [[.92, .77], [.92, .91], [.74, .98], [.49, .98]]], [0, "S", [[.49, .98], [.26, .98], [.11, .91], [.06, .78]]]],
  [[1, "L", [[.14, 0], [.14, 1]]], [0, "L", [[.14, 0], [.88, 0]]], [0, "L", [[.14, .49], [.76, .49]]], [0, "L", [[.14, 1], [.94, 1]]]],
  [[1, "L", [[.12, 0], [.12, 1]]], [1, "L", [[.88, 0], [.88, 1]]], [0, "L", [[.12, .49], [.88, .49]]]],
  [[1, "L", [[.04, 0], [.29, 1]]], [0, "L", [[.29, 1], [.5, .06]]], [1, "L", [[.5, .06], [.74, 1]]], [0, "L", [[.74, 1], [.96, 0]]]],
  [[0, "L", [[.06, 1], [.49, 0]]], [1, "L", [[.49, 0], [.93, 1]]], [0, "L", [[.2, .67], [.79, .67]]]]];
function penStrokes(n, x0, y0, wide, tall, put) {
  const taken = [];
  for (const [strong, kind, q] of [...PEN[n]].sort((a, b) => b[0] - a[0])) {
    const pt = t => kind === "L" ? [0, 1].map(k => q[0][k] + (q[1][k] - q[0][k]) * t) : [0, 1].map(k => { const s = 1 - t; return s * s * s * q[0][k] + 3 * s * s * t * q[1][k] + 3 * s * t * t * q[2][k] + t * t * t * q[3][k]; });
    const line = []; let gone = 0, last = null; for (let i = 0; i <= 200; i++) { const [u, v] = pt(i / 200), x = x0 + u * wide, y = y0 + v * tall; if (last) { const dx = x - last[0], dy = y - last[1], l = Math.hypot(dx, dy) || 1e-6; gone += l / Math.min(fw * l / Math.max(1e-6, Math.abs(dx)), fh * l / Math.max(1e-6, Math.abs(dy))); } last = [x, y, gone]; line.push(last); }
    const m = Math.max(1, Math.round(gone / .96)); let i = 0;
    for (let c = 0; c <= m; c++) {
      while (i < 199 && line[i + 1][2] < gone * c / m) i++; const [x, y] = line[i];
      for (const s of strong ? [-.5, .5] : [0]) { const X = x + s * fw * .95; if (taken.some(q => Math.abs(q[0] - X) < fw * .6 && Math.abs(q[1] - y) < fh * .6)) continue; taken.push([X, y]); put(X, y, P_TEXT, strong ? 0 : -1); }
    }
  }
}
/* the star on each tree: cut like a crystal, every arm with a bright and a dark side. The brightness wanders from face to face */
let starAt = [];
function setStar() {
  starAt = []; useGrid(1); const R = canvas.height * .05, path = g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .42 : R; g.lineTo(200 + Math.cos(a) * r, 200 + Math.sin(a) * r); } g.closePath(); g.fill(); };
  strokes(g => { g.translate(R * 1.1 - 200, R * 1.1 - 200); path(g); }, 0, 0, R * 2.2, R * 2.2, .42, 0, (x, y) => { const u = x - R * 1.1, v = y - R * 1.1; starAt.push({ u, v, r: Math.hypot(u, v) / R, face: Math.floor((Math.atan2(v, u) + Math.PI / 2 + TAU) / (Math.PI / 5)) % 10, h: rnd(), k: rnd() }); }); useGrid(0);
}
function drawStars(t, out, by) {
  const born = t - 7 - STAR_BORN; if (born < 0 || out >= 1) return; project(0, STAR_Y, 0); const X = vx * cw, Y = vy * ch, W = canvas.width, H = canvas.height;
  for (const s of [-1, 1]) { const X0 = s < 0 ? X : W - X, q = by && disturb(X0, Y, 0, 0, by), dx = q ? q[0] : 0, dy = q ? -.045 * H * Math.tanh(-q[1] / (.045 * H)) : 0, tilt = q ? dx / H * 2.4 : 0, C = Math.cos(tilt), S = Math.sin(tilt);
  for (const p of starAt) {
    const show = smooth((born - p.r * 1.1) / .8) * smooth((1 - out) * 1.7 - .7 * p.h); if (!show) continue;
    const x = X0 + dx + p.u * C - p.v * S, y = Y + dy + p.u * S + p.v * C;
    const a = p.face * Math.PI / 5, light = .5 + .5 * Math.cos(a * 3 + (p.face % 2) * 2.4 - t * .5), turn = t * (1.2 + .5 * p.k) + p.h * 97 + s, flash = Math.pow(Math.max(0, Math.cos(turn)), 160);
    let level = (p.face % 2 ? .5 : .82) + .22 * light - .1 * p.r + .1 * (p.k - .5), ink = E_RIM; if (flash > .3) { ink = E_WHITE; level = .7 + .3 * flash; }
    flying.push(1, 8 + Math.round(clamp(level * 1.1 - .15 + .3 * (p.h - .5)) * 5), (ink * 2 + 1) * LV + Math.round(clamp(level * show) * (LV - 1)), x, y);
    if (flash > .06) flare(x, y, H * (.022 + .03 * p.k * p.k), flash * show * (.5 + .5 * p.k), p.h < .6 ? 2 : 5);
  } }
}
function strokes(paint, x0, y0, x1, y1, least, part, put) {
  const S = Math.max(1, Math.round(4320 / canvas.height)), c = document.createElement("canvas"), w = c.width = Math.ceil((x1 - x0) * S), h = c.height = Math.ceil((y1 - y0) * S), g = c.getContext("2d", { willReadFrequently: true });
  g.scale(S, S); g.translate(-x0, -y0); g.fillStyle = g.strokeStyle = "#fff"; paint(g);
  const d = g.getImageData(0, 0, w, h).data, sum = new Float32Array((h + 1) * w); let top = h, foot = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[(y * w + x) * 4 + 3] / 255; sum[(y + 1) * w + x] = sum[y * w + x] + v; if (v > .5) { top = Math.min(top, y); foot = Math.max(foot, y + 1); } }
  const cover = (x, a, b) => (sum[b * w + x] - sum[a * w + x]) / Math.max(1, b - a), n0 = Math.round((foot - top) / S / fh); let n = n0, worst = 1e9;
  for (let k = n0; k <= n0 + 1; k++) { let q = 0; for (let r = 0; r < k; r++) { const a = Math.round(top + (foot - top) * r / k), b = Math.round(top + (foot - top) * (r + 1) / k); for (let x = 0; x < w; x++) { const v = cover(x, a, b); q += Math.min(v, 1 - v) * (b - a); } } if (q < worst * .85) { worst = q; n = k; } }      // the number of lines that suits the strokes best
  for (let r = 0; r < n; r++) {
    const a = Math.round(top + (foot - top) * r / n), b = Math.round(top + (foot - top) * (r + 1) / n), y = y0 + (a + b) / 2 / S;
    for (let x = 0, s = -1; x <= w; x++) { const on = x < w && cover(x, a, b) > least; if (on && s < 0) s = x; if (!on && s >= 0) { const wide = (x - s) / S, m = Math.max(1, Math.round(wide / fw)); if (wide > fw * .2) for (let c = 0; c < m; c++) put(x0 + s / S + (c + .5) * wide / m, y, part, 0); s = -1; } }
  }
}
function buildEmblem(fam) {
  const W = canvas.width, H = canvas.height, keep = seed; seed = 1978;
  // large letters for the shapes, so that every one can be read, smaller ones for the writing
  grids = (P.two ? [grain, fine, finest] : [216]).map(n => {
    const q = {}; q.fh = Math.max(5, Math.round(H / n)); q.fw = Math.max(3, Math.round(q.fh * .6)); q.fcols = Math.ceil(W / q.fw); q.frows = Math.ceil(H / q.fh);
    const l = q.fcols * q.frows; q.FZ = new Float32Array(l); q.FM = new Uint8Array(l); q.FG = new Uint8Array(l); q.FA = new Uint8Array(l); q.sheet = document.createElement("canvas"); return q;
  });
  useGrid(0);
  ER = H * P.r * (look > 1 ? 1 : .935); EX = Math.round(W * .5 / fw) * fw; EY = Math.round(H * P.ey / fh) * fh;

  // sheet of characters: column = character, row = ink × level, first with a dark cell behind, then without
  if (!glOn) for (let n = 0; n < grids.length; n++) { useGrid(n);
  sheet.width = SIGNS.length * fw; sheet.height = INKS_E.length * 2 * LV * fh;
  const a = sheet.getContext("2d"); const roomy = P.two; a.font = `700 ${fh * (roomy ? .98 : 1.12)}px ${fam}`; a.textAlign = "center"; a.textBaseline = "middle";
  INKS_E.forEach(([lo, hi], m) => { for (let v = 0; v < 2; v++) for (let l = 0; l < LV; l++) {
    const y = ((m * 2 + v) * LV + l) * fh, ink = lo.map((q, i) => Math.round(q + (hi[i] - q) * l / (LV - 1)));
    if (!v) { a.fillStyle = P.two ? `rgba(${ink.join()},${n ? .4 : .08})` : m >= E_OPEN ? "#060c1c" : m === E_BLUE || m === E_RIM ? "#03102e" : m === E_WHITE ? "#0a2350" : "#0a0e18"; a.fillRect(0, y, sheet.width, fh); }
    a.fillStyle = `rgb(${ink.join()})`;
    for (let i = 1; i < SIGNS.length; i++) { a.save(); a.beginPath(); a.rect(i * fw, y, fw, fh); a.clip(); a.fillText(SIGNS[i], (i + .5) * fw, y + fh * .54); if (m !== E_BLUE && m !== E_RIM) { a.strokeStyle = a.fillStyle; a.lineWidth = fh * (roomy ? .035 : .07); a.strokeText(SIGNS[i], (i + .5) * fw, y + fh * .54); } a.restore(); }
  } }); }
  useGrid(0);

  // how each character fills its cell, so that outlines can be drawn with the character that fits best
  const S = 8, m = document.createElement("canvas"); m.width = 2 * S; m.height = 3 * S;
  const mg = m.getContext("2d", { willReadFrequently: true }); mg.font = `700 ${3 * S * 1.12}px ${fam}`; mg.textAlign = "center"; mg.textBaseline = "middle"; mg.fillStyle = "#fff";
  const fill = [...SIGNS].map(s => {
    mg.clearRect(0, 0, m.width, m.height); mg.save(); mg.scale(2 * S / (3 * S * .62), 1); mg.fillText(s, 3 * S * .31, 3 * S * .54); mg.restore();
    const d = mg.getImageData(0, 0, m.width, m.height).data, v = [0, 0, 0, 0, 0, 0];
    for (let y = 0; y < 3 * S; y++) for (let x = 0; x < 2 * S; x++) v[(y / S | 0) * 2 + (x / S | 0)] += d[(y * 2 * S + x) * 4 + 3] / 255 / S / S;
    return v.map(q => Math.min(1, q / .5));
  });
  const fit = t => { let best = 1, far = 1e9; for (let i = 1; i < SIGNS.length; i++) { let q = 0; for (let k = 0; k < 6; k++) q += (fill[i][k] - t[k]) * (fill[i][k] - t[k]); if (q < far) { far = q; best = i; } } return best; };

  const place = g => { g.translate(EX, EY); g.scale(ER / EMB.r, ER / EMB.r); g.translate(-EMB.x, -EMB.y); };
  points = [];
  let mids = [], total, th, tx, ty, WIDE, gap;
  const mean = v => (v[0] + v[1] + v[2] + v[3] + v[4] + v[5]) / 6;
  for (let n = 0; n < grids.length; n++) { useGrid(n); const mine = part => grids.length < 2 || n === (part === P_TEXT ? 2 : part === P_HANJA ? 1 : 0);
  const disc = coverage(g => { g.beginPath(); g.arc(EX, EY, ER, 0, TAU); g.fill(); });
  const white = coverage(g => {
    if (look === 3) {                                  // outlines about one letter thick
      place(g); g.lineWidth = 1.45 * fh * EMB.r / ER; g.lineJoin = "miter";
      g.beginPath(); g.arc(EMB.x, EMB.y, 86.5, 0, TAU); g.stroke(); g.beginPath(); g.arc(109.7, 57.6, 16, 0, TAU); g.stroke(); g.stroke(new Path2D(BOOK)); g.fill(new Path2D(HANJA)); return;
    }
    place(g); g.beginPath(); g.arc(EMB.x, EMB.y, 89.1, 0, TAU); g.arc(EMB.x, EMB.y, 83.1, 0, TAU, true); g.fill();
    g.fill(new Path2D(BOOK)); g.beginPath(); g.arc(109.7, 57.6, 17.4, 0, TAU); g.fill(); g.fill(new Path2D(HANJA));
  });
  // SEHWA in classic capitals, one unit high, widely spaced
  const kind = Math.max(0, face - 1), set = CAPITALS[kind]; th = Math.round(H * P.size / fh) * fh; gap = spacing(set, P.two ? .74 : .95); WIDE = set.map(q => q[1]); total = WIDE.reduce((q, w) => q + w, 0) + gap.reduce((q, w) => q + w, 0); gap.push(0); tx = EX - total * th / 2; ty = Math.round(H * P.name / fh) * fh;
  NAME = [EX, ty + th / 2, total * th / 2 + th * .5, th * .85];
  mids = []; let at = 0; WIDE.forEach((w, i) => { mids.push(tx + (at + w / 2) * th); at += w + gap[i]; });
  const text = coverage(g => { g.translate(tx, ty); g.scale(th, th); g.lineWidth = [.03, .05, .05][kind]; g.lineJoin = "miter"; set.forEach(([d], i) => { const q = new Path2D(d); g.fill(q); g.stroke(q); g.translate(WIDE[i] + gap[i], 0); }); });

  const push = (x, y, part, sign) => { if (mine(part)) add((x + .5) * fw, (y + .5) * fh, part, sign); };
  const add = (px, py, part, sign) => {
    const word = part === P_TEXT, u = (px - EX) / (word ? total * th / 2 : ER), v = word ? 1.5 + .3 * (py - ty) / th : (py - EY) / ER, dv = v + .526;
    points.push({ px, py, u, v, rr: Math.hypot(u, v), r: Math.hypot(u, dv), a: Math.atan2(dv, u), th: Math.atan2(v, u), part, sign, g: gridNow, h: rnd(), k: rnd(), n: part === P_TEXT ? mids.reduce((b, q, i) => Math.abs(q - px) < Math.abs(mids[b] - px) ? i : b, 0) : 0 });
  };
  if (P.two && look === 2) { if (n === 2) setLetters(add, put => { let at = 0; WIDE.forEach((w, i) => { penStrokes(i, tx + at * th, ty + fh / 2, w * th, th - fh, put); at += w + gap[i]; }); }); }
  else for (let y = 0; y < frows; y++) for (let x = Math.max(0, (EX - Math.max(ER * 1.04, total * th)) / fw | 0); x < Math.min(fcols, (EX + Math.max(ER * 1.04, total * th)) / fw); x++) {
    const v = ((y + .5) * fh - EY) / ER, u = ((x + .5) * fw - EX) / ER;
    if (Math.abs(v) < 1.05) {
      const w = white(x, y), q = mean(w), d = disc(x, y), e = mean(d);
      if (q > (P.two && look === 2 ? .02 : .2)) push(x, y, Math.hypot(u, v) > .78 ? P_RING : v < -.3 ? P_BALL : v < .37 ? P_BOOK : P_HANJA, P.two && look === 2 || q > .84 ? 0 : fit(w));
      else if (look > 1) {
        if (look === 3 && y % 3 === 0 && Math.abs(u) < .55 && Math.abs(u) > .05 && v > -.13 + .07 * (1 - clamp((Math.abs(u) - .05) / .2)) && v < .19 && Math.abs(u) < .32 + .22 * Math.abs(Math.sin(y * 7.3 + (u < 0 ? 2 : 0)))) { push(x, y, P_BOOK, 0); if (mine(P_BOOK)) points[points.length - 1].line = true; }
      } else if (e > .25) push(x, y, P_DISC, e > .9 ? 0 : fit(d));
    } else if (face && (y + 1) * fh > ty - th * .2 && y * fh < ty + th * 1.2) { const w = text(x, y), q = mean(w); if (q > (n === 2 ? .03 : .2)) push(x, y, P_TEXT, n === 2 || q > .84 ? 0 : fit(w)); }
  }
  }
  useGrid(0); points.mids = mids;
  { let at = 0; nameCuts = WIDE.map((w, i) => { const x = tx + (at + w + gap[i] / 2) * th; at += w + gap[i]; return x; }); nameTop = Math.floor(ty - th * .35); nameSize = th; }
  sizeSheet(); if (P.star) setStar(); if (P.two) setClock(); else CLOCK = null;
  rim = []; for (let i = 0, n = TAU * ER / fw * 1.6; i < n; i++) for (let s = -1; s <= 1; s += fw / (ER * .075) * .55) rim.push([i / n * TAU, s, rnd()]);
  seed = keep;
}

const splat = (x, y, z, ink, level, sign, loose, home) => {
  const c = Math.floor(x / fw), r = Math.floor(y / fh); if (c < 0 || r < 0 || c >= fcols || r >= frows) return;
  const i = r * fcols + c; if (z >= FZ[i]) return;
  FZ[i] = z; FM[i] = (ink * 2 + (loose ? 1 : 0)) * LV + Math.round(clamp(level) * (LV - 1)); FG[i] = sign; grids[gridNow].FA[i] = home ? 1 : 0;
};
const FLY = [...":-=+*x%#&@"].map(c => SIGNS.indexOf(c)), BAR = SIGNS.indexOf("|"), STAR_S = SIGNS.indexOf("*"), PLUS = SIGNS.indexOf("+");
/* seconds after its line was typed at which a letter of each part is written */
const order = p => p.part === P_DISC ? p.rr * .8 + p.h * .3 : p.part === P_RING ? ((p.th / TAU + 1.25) % 1) * 2.1 : p.part === P_BOOK ? Math.abs(p.u) * 2.1 + p.h * .25 : p.part === P_BALL ? p.h * .3 + (p.u + .2) * 1.6 : p.part === P_HANJA ? (p.u + .36) * 1.5 + p.h * .15 : (p.u + 1) * .45 + p.h * .1;
const floor = p => 1 - (p.v + 1) / 2.8;             // 0 at the foot of SEHWA, about 1 at the top of the emblem

let part = 0, parts = 1;                                   // a slow computer renews only every third letter of the emblem per picture
function drawEmblem(t) {
  const out = clamp((t - LOOP + 2.2) / 1.9), H = canvas.height, W = canvas.width; emblemChars = 0;
  for (const q of grids) q.FZ.fill(1e9);
  flying.length = 0;
  const by = flightAt(t); let grid = 0; useGrid(0);
  const glowing = smooth((t - 1.5) / 3) * (1 - out);
  if (!P.two) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = (look > 1 ? .55 : .8) * glowing * (.92 + .08 * Math.sin(t * 1.7)); ctx.drawImage(blue, EX - ER * 2.1, EY - ER * 2.1, ER * 4.2, ER * 4.2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }

  const glare = ((t * .13) % 1) * 5.4 - 2.7, th3 = t * TAU / 26, turn = th3 - .46 * Math.sin(2 * th3), c3 = Math.cos(turn), s3 = Math.sin(turn), side = c3 < 0 ? -1 : 1;
  const u = U * .076, pass = santaPass(t), speed = (W + (TEAM + 10) * u) / 13, nose = leadX(pass, W, u), passing = (TEAM + .6) * u / speed;
  const gust = t < 26 ? -1 : (t - 26) % 24, drop = t < 7 ? -1 : (t - 7) % 7.5, twist = t < 16 ? 0 : 2.6 * Math.pow(Math.sin(Math.PI * clamp((t - 16) % 18 / 6)), 2), wind = smooth(t / 4.8);

  for (let k = part; k < points.length; k += parts) {
    const p = points[k];
    const leave = P.two ? clamp((1 - out) * 1.7 - .7 * p.h) : 1; if (P.two ? !leave : p.h < out * 1.05) continue;
    let x = p.px, y = p.py, z = 0, lift = 0, gold = 0, ice = 0, loose = false, any = false, fade = 1, flow = p.a, rad = p.r;
    if (p.g !== grid) useGrid(grid = p.g);
    const word = p.part === P_TEXT, white = p.part !== P_DISC, big = P.two && !grid;

    if (draft === 1 || draft === 7) {                                 // typed: letters fly out of the listing and take their places
      const s = t - BORN[p.part] - order(p) + 1.05, k = s / 2.3;
      if (k < 0) continue;
      if (k < 1) {                                     // one slow ribbon from the caret to the emblem; it opens out only at the end
        if (p.k > (p.part === P_RING || word ? .16 : .055)) continue; const b = calm(k), arc = Math.sin(Math.PI * b), side = (p.h - .5) * H * .022 * Math.sin(Math.PI * Math.sqrt(b));
        x = caretAt[0] + (x - caretAt[0]) * b + side * .5; y = caretAt[1] + (y - caretAt[1]) * b - arc * H * .07 + side + H * .008 * Math.sin(b * 9 - t * 1.2); gold = 1; loose = any = true; fade = smooth(k / .25) * (.5 + .3 * p.h) * (1 - .5 * smooth((k - .75) / .25));
      } else { gold = clamp(1 - (s - 2.3) / 1.5); fade = smooth((s - 2.3) / .9); }
      const q = (t - 12) % 12 * 1.5 - p.part; if (t > 12 && q > 0 && q < 1.3) lift += .7 * Math.sin(q / 1.3 * Math.PI);      // the lines run again, one after another
    } else if (draft === 2) {                          // snow: it settles from the bottom up, and the wind carries it off again
      let k = (t - .3 - floor(p) * 3.6 - p.h * .5) / (1.2 + p.k * .5) + 1;
      if (gust >= 0 && p.k < .7) {
        const f = gust - .2 - (p.u + 1) * .8 - p.h * .9;
        if (f > 0) {
          if (f < 1.9) { x += ER * (.25 * f + 1.15 * f * f) * (.6 + p.h); y += ER * f * (.3 * Math.sin(f * 4 + p.h * 7) - .2); loose = any = true; ice = 1; fade = 1 - f / 1.9; }
          else k = (gust - 3.4 - floor(p) * 2.6 - p.h * .5) / (1.2 + p.k * .5) + 1;
        }
      }
      if (k < 0) continue;
      if (k < 1) { y -= (1 - k) * H * (word ? 1 : .55); x += Math.sin(k * 7 + p.h * 9) * ER * .09 * (1 - k); loose = any = true; ice = 1; if (y < 0) continue; }
      else if (!ice) ice = clamp(1.6 - (k - 1) * 2.4);
    } else if (draft === 3) {                          // a solid medal, turning like the tree
      const age = t - .4 - floor(p) * 4 - p.h * .2; if (age < 0) continue;
      ice = age < .3 ? 1 : 0;
      if (word) { const q = smooth(((t - 9 - p.n * .35) % 13) / 2.2), c = Math.cos(q * TAU), m = points.mids[p.n]; x = m + (x - m) * Math.max(.12, Math.abs(c)); lift = .5 * Math.sin(q * Math.PI); }
      else {
        const X = p.u * c3 * side + .075 * s3 * side, Zp = -p.u * s3 * side * .9 - .075 * Math.abs(c3), f = 1 / (1 + Zp * .16);
        x = EX + X * f * ER; y = EY + (p.v - Zp * .1) * f * ER; z = Zp; lift = .28 * Math.pow(Math.abs(s3), 2) - .16 * p.u * s3 * side;
      }
    } else if (draft === 4) {                          // water: rings spread from the small circle and the whole surface rolls
      const front = (t - .3) / 2.5 - p.r * .62; if (front < 0) continue; ice = clamp(1 - front * 3);
      const A = .034 * ER; x += A * .4 * Math.sin(2.6 * p.v - 2 * t); y += A * (Math.sin(2.8 * p.u - 2.5 * t) + .3 * Math.sin(4 * p.u + 2 * p.v - 1.7 * t));
      lift = .2 * Math.sin(2.8 * p.u - 2.5 * t + .9);
      if (drop >= 0) for (const d of [drop, drop - .8]) if (d > 0) { const q = Math.exp(-Math.pow((p.r - d * .5) / .085, 2)) * Math.exp(-d * .38); lift += 1.1 * q; x += Math.cos(p.a) * q * .07 * ER; y += Math.sin(p.a) * q * .07 * ER; }
    } else if (draft === 5) {                          // whirl: the letters run round in orbits, and now and then the emblem winds itself up
      if (p.h * 1.6 > t) continue;
      if (!word) {
        const k = 1 - wind, R = p.rr * (1 + k * (2.2 * p.k + .3)), a = p.th + k * (6.5 - 2.5 * p.rr) + twist * Math.pow(1.12 - Math.min(1.12, p.rr), .8);
        x = EX + Math.cos(a) * R * ER; y = EY + Math.sin(a) * R * ER; loose = any = k > .02; gold = k > .02 && p.k < .5 ? 1 : 0; lift = .3 * clamp(twist);
      } else { const k = 1 - wind; x += k * ER * Math.cos(p.h * 9 + k * 5) * 1.4; y += k * ER * Math.sin(p.h * 9 + k * 5); loose = any = k > .02; gold = 1; }
      flow = p.th * 2 - t * (1.5 - p.rr); rad = p.rr * 1.4 + p.th * .33;
    } else {                                           // Santa: his sleigh parts the letters, and they find their way back
      const k = (t - .3 - (p.u + 1) * 1.5 - p.h * .5) / 1.3; if (k < 0) continue;
      if (k < 1) { const q = Math.pow(1 - k, 2); x -= q * W * (.16 + .3 * p.k); y += q * ER * (p.h - .5) * 2.4; loose = any = true; gold = 1; if (x < 0) continue; } else gold = clamp(1.5 - k);
      if (pass > 0) {
        const since = (nose + u * 1.4 - x) / speed, off = y - down(flight(x / W)), near = Math.exp(-Math.pow(off / (1.9 * u), 4));
        if (since > 0 && near > .02) {
          const wk = since - passing, in1 = smooth(since / .4), hold = wk < 0 ? 1 : Math.pow(1 - clamp(wk / 3.2), 3), toss = wk < 0 ? .25 : hold * (1 + 2.4 * Math.min(1, wk * 3)), sd = off < 0 ? -1 : 1;
          const dy = in1 * near * (sd * Math.max(0, 1.5 * u - Math.abs(off) * .55) * hold + (p.h - .5) * toss * u * .7 * Math.sin(since * 3 + p.k * 6)), dx = in1 * near * toss * u * (.3 + .7 * p.k) * (wk > 0 ? 1.1 : -.25);
          x += dx; y += dy; if (Math.abs(dx) + Math.abs(dy) > fh) { loose = true; gold = Math.max(gold, hold * near * (p.k < .6 ? 1 : 0)); any = p.k < .3; }
        }
      }
    }

    const still = draft === 7, w = wave(rad, flow, still ? t * .5 : t) / .8 * (still ? .4 : 1), shine = word ? 0 : Math.exp(-Math.pow((p.u + p.v * .5 - glare) * 3, 2));
    let ink, level, sign;
    if (by && !word) lift += .5 * Math.exp(-Math.pow((x - by.nose + 3.5 * by.u) / (2.6 * by.u), 2));       // his light passes behind the letters
    if (word) {
      const run = Math.exp(-Math.pow((p.u + .25 * (1.5 - p.v) - ((t * .22) % 1) * 3.4 + 1.7) * 3.6, 2)); ink = E_CHAMP; level = (P.two ? .92 : .5) + .34 * run + .06 * w + lift + .5 * (1.5 - p.v); const h = P.two ? hsh(Math.round(p.px / fw) - Math.floor(t * 2.2) + Math.round(p.py / fh) * 31) : p.h; sign = p.sign > 0 ? p.sign : (p.sign ? 7 : 10) + Math.round(clamp(.4 + .5 * run + .5 * (h - .5)) * 3); if (P.two) level += .16 * (h - .5);
    } else if (p.line) { const f = Math.sin(p.u * 40 + p.v * 90 - t * 2.2 * (p.v > 0 ? 1 : .8)) + Math.sin(p.u * 17 - t * 1.3 + p.v * 50); ink = E_OPEN; level = .5 + .25 * clamp(f) + .5 * shine + lift * .6; sign = f < -.75 && !any ? 0 : 3 + ((p.h * 40 + t * 2.5) | 0) % 8; if (!sign) continue; }
    else if (look > 1) { ink = w + .5 * (p.h - .5) > .32 ? E_CYAN : E_OPEN; level = (p.part === P_HANJA ? .85 : look === 3 ? .75 : still ? .76 : .52) + (big ? .24 : 0) + .2 * w + .4 * shine + lift; sign = p.sign || (p.part === P_RING ? 9 + Math.round(clamp(.5 + .7 * w + .5 * (p.h - .5) + lift * .4) * 4) : big ? 8 + Math.round(clamp(.62 + (still ? 1.1 : .5) * w + .5 * (p.h - .5) + lift * .4) * 5) : 9 + Math.round(clamp(.5 + .5 * w + .22 * (p.h - .5) + lift * .5) * 4)); }
    else if (white) { ink = E_WHITE; level = (p.part === P_HANJA ? .9 : .78) + .24 * w + .4 * shine + lift; sign = p.sign || 8 + Math.round(clamp(.5 + .5 * w + .22 * (p.h - .5) + lift * .5) * 5); }
    else { ink = E_BLUE; level = .44 + .27 * w + .5 * shine + lift * .8; sign = p.sign || 3 + Math.round(clamp(.42 + .46 * w + .2 * (p.h - .5) + .3 * shine + lift * .5) * 8); }
    if (!word && (any ? gold : gold > .15 + .7 * p.k * p.h)) { ink = E_GOLD; level = Math.max(level, .72 + .28 * gold); } else if (gold && word && any) { ink = E_GOLD; level = Math.max(level, .72 + .28 * gold); }
    if (ice > .5) { ink = E_ICE; level = Math.max(.5, .95 * fade); } else if (fade < 1) level *= fade;
    if (any) sign = ice ? (p.h < .4 ? STAR_S : PLUS) : FLY[(p.h * 60 | 0) % FLY.length];
    // every letter twinkles on its own beat: it flashes white, cyan or gold and falls back to its own colour
    if (!any && ice <= .5 && gold <= .5) {
      const beat = Math.pow(Math.max(0, Math.sin(t * (1.3 + 2.7 * p.k) * (still ? .55 : 1) + p.h * 40)), 8), c = p.h * 977 % 1;
      if (still && c > .3) level += .25 * beat;
      else if (beat > .3 && (word ? c < .3 : p.part !== P_DISC || c < .2)) { ink = word ? E_WHITE : look === 1 && white ? (c < .5 ? E_CYAN : E_GOLD) : c < .6 ? E_WHITE : c < .8 ? E_CYAN : E_GOLD; level = .72 + .28 * beat; if (p.part === P_DISC) level -= .4; }
      else level += (word ? .3 : .7) * beat;
    }
    if (P.two && !any && gold <= .15 && leave === 1) {
      const turn = t * (1.1 + .5 * p.k) + p.h * 211 + (p.u + p.v) * 1.7, face1 = Math.cos(turn), c = p.h * 613 % 1, great = c * 41 % 1 > .9, band = Math.exp(-Math.pow((p.u + p.v * .5 - glare) * 2.2, 2));      // more of them where the band of light passes
      level *= .88 + .1 * Math.cos(turn * .5 + c * 9);
      if (face1 > .95) {
        const flash = Math.pow(face1, 190); if (flash > .06) {
          ink = flash > .5 ? E_WHITE : Math.sin(turn) < 0 ? E_CYAN : E_GOLD; level = Math.max(level, .8 + .4 * flash);
          if (great || c * 7 % 1 < .5 + .4 * band) flare(x, y + (word ? afloat(p.n) : drift(p.part)), H * (great ? .07 + .05 * p.k : .03 + .022 * p.k) * (word ? .5 : p.part === P_HANJA ? .62 : 1), Math.min(1, flash * (great ? 1.25 : 1.1)), c < .46 ? 2 : c < .7 ? 3 : c < .86 ? 4 : 5);
        }
      }
    }
    if (leave < 1) { ink = E_ICE; level = Math.min(level, 1) * smooth(leave); }                    // at the end it goes out like a lamp
    const home = P.two && look === 2 && Math.abs(x - p.px) + Math.abs(y - p.py) < 1; if (home) loose = false; else if (look > 1) loose = true;                         // no dark cells behind: the sky shows between the letters
    if (P.two && look === 2) flying.push(p.g, sign, (ink * 2 + 1) * LV + Math.round(clamp(level) * (LV - 1)), x, !glOn || word ? y : (any ? y : Math.round(y - fh / 2) + fh / 2) + drift(p.part)); else splat(x, y, z, ink, level, sign, loose, home);
    if (draft === 4) { splat(x + fw * .5, y, z + .5, ink, level, sign, loose); splat(x, y + fh * .5, z + .5, ink, level, sign, loose); splat(x - fw * .5, y - fh * .5, z + .5, ink, level, sign, loose); }      // no holes where the surface stretches
  }
  useGrid(0);
  const edge = look > 1 ? .89 : .995;
  if (draft === 3) for (const [a, s, h] of rim) {       // the edge of the medal
    const v = Math.sin(a), q = t - .4 - (1 - (v + 1) / 2.8) * 4; if (q < .2 || h < out * 1.05) continue;
    if (look === 3 && h > .35) continue; const c = Math.cos(a) * edge, X = c * c3 + s * .075 * s3, Zp = -c * s3 * .9 + s * .075 * c3, f = 1 / (1 + Zp * .16);
    splat(EX + X * f * ER, EY + (v * edge - Zp * .1) * f * ER, Zp + .02, look > 1 ? E_OPEN : E_RIM, (look > 1 ? .3 : .2) + .5 * Math.abs(s3) * (.5 + .5 * Math.sin(a * 10 - t * 2)) + .2 * h, 6 + (h * 5 | 0), look > 1);
  }
  if (draft === 5) for (let i = 0; i < 260; i++) {      // sparks on three tilted orbits
    const n = i % 3, a = i * 2.39996 + t * (.5 + .16 * n), R = 1.2 + .09 * n + .03 * Math.sin(i * 7), k = wind * (1 - out), X = Math.cos(a) * R, Y = Math.sin(a) * R * .3, tilt = [-.42, .5, .06][n] + .05 * Math.sin(t * .4 + n), b = .5 + .5 * Math.sin(t * 2.3 + i * 1.7);
    if (k > .5) splat(EX + (X * Math.cos(tilt) - Y * Math.sin(tilt)) * ER, EY + (X * Math.sin(tilt) + Y * Math.cos(tilt)) * ER, Y > 0 ? -1 : 1, i % 4 ? E_GOLD : E_ICE, .35 + .65 * b, b > .7 ? STAR_S : b > .4 ? PLUS : 1, true);
  }
  // small holes that open where the surface stretches
  if (draft >= 3 && draft <= 5) for (let r = Math.max(1, (EY - ER * 1.2) / fh | 0); r < Math.min(frows - 1, (EY + ER * 1.12) / fh); r++) for (let c = Math.max(1, (EX - ER * 1.2) / fw | 0), i = r * fcols + c; c < (EX + ER * 1.2) / fw; c++, i++)
    if (FZ[i] > 1e8 && (FZ[i - 1] < 1e8 && FZ[i + 1] < 1e8 || FZ[i - fcols] < 1e8 && FZ[i + fcols] < 1e8)) { const j = FZ[i - 1] < 1e8 && FZ[i + 1] < 1e8 ? i - 1 : i - fcols; if (look > 1 && draft !== 5 || !((FM[j] / LV | 0) & 1)) { FM[i] = FM[j]; FG[i] = FG[j]; FZ[i] = 2e8; } }

  if (!part) { if (P.star && P.two) drawStars(t, out, by); if (P.two) drawClock(t); }
  paintEmblem(); if (part) return;

  // glints on the white parts and on SEHWA
  if (t > 5) for (let n = 0; n < (P.two ? 16 : 90); n++) {
    const p = points[(n * 7919 + 13) % points.length]; if (p.part === P_DISC && n % 3) continue;
    useGrid(p.g); const i = Math.floor(p.py / fh) * fcols + Math.floor(p.px / fw), on = pulse(t, 2 + n % 4, n * 2.1) * (1 - out);
    if (on > .05 && (P.two || FZ[i] < 1e8)) flare(p.px, p.py + (P.two ? p.part === P_TEXT ? afloat(p.n) : drift(p.part) : 0), H * (p.part === P_TEXT ? .06 : .045), on * .8, p.part === P_TEXT ? 1 : 0);
  }
}

/* colour twinkle for everything else: each cell has its own beat, and at its peak the letter lights up and changes colour */
let cellH = null, wood = null, nowT = 0;
const beatOf = h => Math.pow(Math.max(0, Math.sin(nowT * (1.1 + 2.6 * (h * 31 % 1)) + h * 300)), 8);
function twinkle(i, m, l) {                             // returns material × LEVELS + level
  const h = cellH[i], b = beatOf(h), c = h * 977 % 1;
  if (m === HAZE || m === FLAKE || b < .22) return m * LEVELS + Math.min(LEVELS - 1, l + Math.round(b * 6));
  if (b > .4) {
    if (m >= 2 && m <= 4 || m === FAR || m === MIDWAY) m = c < .3 ? WARM : c < .5 ? SNOW : c < .62 ? 19 : 3;
    else if (m === DRIFT) m = c < .55 ? WHITE : c < .8 ? 19 : MOON;
    else if (m === MOON || m === GOLD) m = c < .5 ? WHITE : WARM;
    else if (m === RED) m = c < .3 ? GOLD : RED;
  }
  return m * LEVELS + Math.min(LEVELS - 1, l + 2 + Math.round(b * 5));
}
function keepWood() {                                  // what the still background shows in every cell, so that it can twinkle too
  cellH = Float32Array.from({ length: cols * rows }, rnd); wood = [];
  for (let i = 0; i < cols * rows; i++) if (Z[i] < 85 && cellH[i] * 53 % 1 < .5 && !(face && i / cols > rows * (P.name - .025) && i / cols < rows * (P.name + .06) && Math.abs(i % cols / cols - .5) < .13)) {       // the snow around SEHWA stays calm
    const b = B[i], solid = 1 - Math.exp(-A[i] * densityK), l = clamp(Math.round(b * (LEVELS - 1)), 0, LEVELS - 1);
    wood.push(i, M[i], l, G[i] || 1 + Math.round(clamp(Math.pow(b, .75) * (.12 + .88 * solid) * 1.08) * (RAMP.length - 2)));
  }
}
function drawWood(out) {
  for (let n = 0; n < wood.length; n += 4) {
    const i = wood[n]; if (Z[i] < 1e8 || beatOf(cellH[i]) < .25) continue;
    const m = wood[n + 1], peak = beatOf(cellH[i]) > .4 && m === DRIFT, k = twinkle(i, m, wood[n + 2] + 1);
    out(peak ? 7 + (cellH[i] * 71 % 1 < .4 ? 1 : 0) : Math.max(4, wood[n + 3]), k, i);
  }
}

/* two trees: the right-hand one is the left-hand one in a mirror */
function mirrorTree() {
  for (let r = 0; r < rows; r++) for (let c = 0, i = r * cols; c < cols >> 1; c++, i++) if (Z[i] < 1e8) { const k = r * cols + cols - 1 - c; Z[k] = Z[i]; M[k] = M[i]; B[k] = B[i]; A[k] = A[i]; G[k] = G[i]; }
  mirrorLights();
}
function mirrorLights() {
  for (let i = 0, n = glows.length; i < n; i += 4) glows.push(canvas.width - glows[i], glows[i + 1], glows[i + 2], glows[i + 3]);
  for (let i = 0, n = flares.length; i < n; i += 5) flares.push(canvas.width - flares[i], flares[i + 1], flares[i + 2], flares[i + 3], flares[i + 4]);
}

/* an open emblem keeps its circle clear: the tip of the tree, the aurora and most of the snow stay outside */
/* the quiet ground belongs to the emblem: it comes and goes with it, cell by cell, and in between the wood stands open */
let veil = 1; const veiled = (x, y) => veil > .98 || veil > .02 && veil > hsh(Math.floor(x / cw) * 1.7 + Math.floor(y / ch) * 91.3);
const inside = (x, y, k = .84) => look > 1 && tv && Math.hypot(x - EX, y - EY) < ER * k && veiled(x, y);
function clearCircle() {
  if (look < 2) return;
  for (let r = Math.max(0, (EY - ER) / ch | 0); r < (EY + ER) / ch; r++) for (let c = (EX - ER) / cw | 0; c < (EX + ER) / cw; c++) if (inside((c + .5) * cw, (r + .5) * ch, .87)) { const i = r * cols + c; Z[i] = 1e9; A[i] = 0; G[i] = 0; }
  for (let i = 0; i < glows.length; i += 4) if (inside(glows[i], glows[i + 1], .95)) glows[i + 2] = 0;
  for (let i = 0; i < flares.length; i += 5) if (inside(flares[i], flares[i + 1], .95)) flares[i + 3] = 0;
}

/* aurora: curtains of upright strokes behind the trees */
let skyCell = null;
function drawAurora(t, from = 0, to = cols) {
  const last = Math.min(rows, Math.ceil(rows * .6));
  for (let c = from; c < to; c++) {
    const x = (c + .5) / cols;
    for (let n = 0; n < 3; n++) {
      const o = n * 2.1, sp = n % 2 ? -1 : 1, foot = [.33, .43, .25][n] + .07 * Math.sin(x * 4.4 + o + t * .13 * sp) + .03 * Math.sin(x * 11 - o + t * .23), ray = .5 + .5 * Math.sin(x * 58 + 7 * Math.sin(x * 6 + o + t * .1) + t * .8 * sp);
      const live = Math.pow(.5 + .5 * Math.sin(x * 5 + o * 2 - t * .21 * sp), 1.4) * (.75 + .25 * Math.sin(t * .37 + o)), tall = .07 + .15 * ray * live;
      for (let r = Math.max(0, Math.floor((foot - tall * 2.2) * rows)); r < Math.min(last, foot * rows); r++) {
        const i = r * cols + c, k = foot - (r + .5) / rows; if (k < 0 || Z[i] < 80 || !skyCell[i] || !lean && inside((c + .5) * cw, (r + .5) * ch, .95)) continue;
        const b = Math.exp(-k / tall * 1.5) * clamp(k / .02) * (.35 + .65 * ray) * live; if (b < .1) continue;
        plot(c, r, 84 - b, k < tall * .5 ? 18 : k < tall * .85 ? 21 : 20, k < tall * .85 ? b * .95 : b * 2, 0, b > .42 ? SIGNS.indexOf("|") : b > .24 ? 3 : 1);
      }
    }
  }
}
/* shooting stars: one every few seconds, and a shower twice a minute */
function drawMeteors(t) {
  const W = canvas.width, H = canvas.height;
  for (let n = 0; n < 9; n++) {
    const every = n < 3 ? 9 + n * 3.5 : 30, at = n < 3 ? n * 3.1 + 2 : 9 + (n - 3) * .42, q = (t - at + every * 9) % every, k = q / 1.15; if (k >= 1 || t < 3) continue;
    const id = Math.floor((t - at + every * 9) / every) * 7 + n, r1 = Math.abs(Math.sin(id * 12.9898) * 43758.5) % 1, r2 = Math.abs(Math.sin(id * 78.233) * 24634.6) % 1;
    const x0 = W * (.24 + .8 * r1) - k * W * .24, y0 = H * (.02 + .2 * r2 + .25 * k), b0 = Math.sin(k * Math.PI);
    for (let j = 0; j < 60; j++) { const x = x0 + j * W * .0024, y = y0 - j * H * .0045, b = b0 * Math.pow(1 - j / 60, 1.3), c = Math.floor(x / cw), r = Math.floor(y / ch), i = r * cols + c; if (r < 0 || c < 0 || c >= cols || r >= rows || !skyCell[i] || Z[i] < 79) continue; plot(c, r, 70, j < 9 ? WHITE : MOON, .25 + b, 0, b > .6 ? 8 : b > .35 ? 7 : b > .15 ? 5 : 4); }
    const c = Math.floor(x0 / cw), r = Math.floor(y0 / ch); if (c >= 0 && c < cols && r >= 0 && skyCell[r * cols + c]) flare(x0, y0, H * .1, b0, 0);
  }
}
