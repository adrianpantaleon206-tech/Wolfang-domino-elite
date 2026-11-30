(function () {
  "use strict";

  const TURN_SECONDS = 20;
  const BLOCK_SECONDS = 60;
  const PIP_POSITIONS = {
    0: [],
    1: [4],
    2: [2, 6],
    3: [2, 4, 6],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  const elements = {
    setupScreen: document.getElementById("setup-screen"),
    gameModeSelection: document.getElementById("game-mode-selection"),
    setupForm: document.getElementById("setup-form"),
    gameScreen: document.getElementById("game-screen"),
    apiStatus: document.getElementById("api-status"),
    apiStatusText: document.getElementById("api-status-text"),
    modeBadgeLabel: document.getElementById("mode-badge-label"),
    onlineMessage: document.getElementById("online-message"),
    roomCodeInput: document.getElementById("room-code-input"),
    createRoomButton: document.getElementById("create-room-button"),
    joinRoomButton: document.getElementById("join-room-button"),
    quickMatchButton: document.getElementById("quick-match-button"),
    cancelMatchmakingButton: document.getElementById("cancel-matchmaking-button"),
    onlineRoomStatus: document.getElementById("online-room-status"),
    roomCodeDisplay: document.getElementById("room-code-display"),
    onlinePlayerList: document.getElementById("online-player-list"),
    leaveRoomButton: document.getElementById("leave-room-button"),
    gameModeLabel: document.getElementById("game-mode-label"),
    target: document.getElementById("target-score"),
    timeControl: document.getElementById("time-control"),
    playerSide: document.getElementById("player-side"),
    scoreA: document.getElementById("score-a"),
    scoreB: document.getElementById("score-b"),
    winsA: document.getElementById("wins-a"),
    winsB: document.getElementById("wins-b"),
    targetLabel: document.getElementById("target-label"),
    roundLabel: document.getElementById("round-label"),
    totalClock: document.getElementById("total-clock"),
    totalTimerText: document.getElementById("total-timer-text"),
    matchClock: document.getElementById("match-clock"),
    tableStatus: document.getElementById("table-status"),
    board: document.getElementById("board"),
    boardEmpty: document.getElementById("board-empty"),
    playPanel: document.getElementById("play-panel"),
    activeName: document.getElementById("active-name"),
    timerText: document.getElementById("timer-text"),
    timerFill: document.getElementById("timer-fill"),
    playInstruction: document.getElementById("play-instruction"),
    playerHand: document.getElementById("player-hand"),
    placementActions: document.getElementById("placement-actions"),
    placeLeft: document.getElementById("place-left"),
    placeRight: document.getElementById("place-right"),
    cancelSelection: document.getElementById("cancel-selection"),
    blockedPanel: document.getElementById("blocked-panel"),
    blockTimer: document.getElementById("block-timer"),
    resolveBlockButton: document.getElementById("resolve-block-button"),
    resultPanel: document.getElementById("result-panel"),
    resultTitle: document.getElementById("result-title"),
    resultDescription: document.getElementById("result-description"),
    saveGameControls: document.getElementById("save-game-controls"),
    saveGameTitle: document.getElementById("save-game-title"),
    saveGameVisibility: document.getElementById("save-game-visibility"),
    saveGameButton: document.getElementById("save-game-button"),
    saveGameMessage: document.getElementById("save-game-message"),
    moveLog: document.getElementById("move-log"),
    sitoPanel: document.getElementById("sito-panel"),
    sitoGrade: document.getElementById("sito-grade"),
    sitoLastMove: document.getElementById("sito-last-move"),
    sitoRecommendation: document.getElementById("sito-recommendation"),
    sitoReason: document.getElementById("sito-reason"),
    newGameButton: document.getElementById("new-game-button"),
    resultNewGame: document.getElementById("result-new-game"),
    authForm: document.getElementById("auth-form"),
    authTitle: document.getElementById("auth-title"),
    authIdentifierText: document.getElementById("auth-identifier-text"),
    authUsername: document.getElementById("auth-username"),
    authEmailField: document.getElementById("auth-email-field"),
    authEmail: document.getElementById("auth-email"),
    authPassword: document.getElementById("auth-password"),
    togglePasswordVisibility: document.getElementById("toggle-password-visibility"),
    authSubmitButton: document.getElementById("auth-submit-button"),
    accountMessage: document.getElementById("account-message"),
    playerStatsCard: document.getElementById("player-stats-card"),
    statGamesPlayed: document.getElementById("stat-games-played"),
    statWins: document.getElementById("stat-wins"),
    statLosses: document.getElementById("stat-losses"),
    statDraws: document.getElementById("stat-draws"),
    statWinRate: document.getElementById("stat-win-rate"),
    statCholas: document.getElementById("stat-cholas"),
    statZapatos: document.getElementById("stat-zapatos"),
    statRating: document.getElementById("stat-rating"),
    refreshLeaderboardButton: document.getElementById("refresh-leaderboard-button"),
    leaderboardMessage: document.getElementById("leaderboard-message"),
    leaderboardList: document.getElementById("leaderboard-list"),
    registerButton: document.getElementById("register-button"),
    logoutButton: document.getElementById("logout-button"),
    verificationForm: document.getElementById("verification-form"),
    verificationEmail: document.getElementById("verification-email"),
    verificationCode: document.getElementById("verification-code"),
    resendCodeButton: document.getElementById("resend-code-button"),
    cancelVerificationButton: document.getElementById("cancel-verification-button"),
    accountEmailForm: document.getElementById("account-email-form"),
    accountEmail: document.getElementById("account-email"),
    deleteAccountForm: document.getElementById("delete-account-form"),
    deleteAccountPassword: document.getElementById("delete-account-password"),
    deleteAccountConfirm: document.getElementById("delete-account-confirm"),
    deleteAccountButton: document.getElementById("delete-account-button"),
    deleteAccountMessage: document.getElementById("delete-account-message"),
    myGamesCard: document.getElementById("my-games-card"),
    refreshGamesButton: document.getElementById("refresh-games-button"),
    myGamesList: document.getElementById("my-games-list"),
  };

  let state = null;
  let currentUser = null;
  let registering = false;
  let pendingVerificationEmail = "";
  try {
    pendingVerificationEmail = window.sessionStorage.getItem("wolfang_verification_email") || "";
  } catch (error) {
    console.warn("Could not restore pending email verification:", error.message);
  }
  let onlineMode = false;
  let onlineRoom = null;
  let onlineQueue = false;
  let socket = null;
  let socketConnectPromise = null;
  let selectedTileIndex = null;
  let turnInterval = null;
  let totalInterval = null;
  let blockInterval = null;
  let onlineClockInterval = null;
  let turnDeadline = 0;
  let totalDeadline = 0;
  let blockDeadline = 0;
  let transitionTimeout = null;
  let serverClockOffset = 0;

  async function apiRequest(path, options) {
    const requestOptions = options || {};
    const response = await fetch(`/api${path}`, {
      cache: "no-store",
      ...requestOptions,
      headers: {
        ...(requestOptions.body ? { "content-type": "application/json" } : {}),
        ...requestOptions.headers,
      },
    });
    if (response.status === 204) return null;
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error || `API returned HTTP ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return result;
  }

  async function checkApiStatus() {
    if (window.location.protocol === "file:") {
      elements.apiStatus.classList.add("local-only");
      elements.apiStatusText.textContent = "Abre con npm start para conectar";
      return;
    }

    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      if (!response.ok) throw new Error(`API returned HTTP ${response.status}`);
      const health = await response.json();
      if (health.status !== "ok" || health.database !== "connected") {
        throw new Error("PostgreSQL health check did not succeed.");
      }
      elements.apiStatus.classList.add("connected");
      elements.apiStatusText.textContent = "PostgreSQL conectado";
    } catch (error) {
      elements.apiStatus.classList.add("disconnected");
      elements.apiStatusText.textContent = "API sin conexión";
      console.error("API health check failed:", error.message);
    }
  }

  function setOnlineMessage(message) {
    elements.onlineMessage.textContent = message;
  }

  function updateOnlineControls() {
    const disabled = !currentUser || !currentUser.email_verified_at;
    elements.createRoomButton.disabled = disabled;
    elements.joinRoomButton.disabled = disabled;
    elements.quickMatchButton.disabled = disabled || onlineQueue;
    elements.cancelMatchmakingButton.hidden = !onlineQueue;
    if (disabled && !onlineRoom) {
      setOnlineMessage(
        currentUser
          ? "Confirma tu correo para jugar en línea."
          : "Entra a tu cuenta y confirma tu correo para jugar en línea."
      );
    } else if (!disabled && !onlineRoom && !onlineQueue) {
      setOnlineMessage("Crea una sala, entra con un código o busca una mesa.");
    }
  }

  function loadSocketClient() {
    if (window.io) return Promise.resolve();
    if (window.location.protocol === "file:") {
      return Promise.reject(new Error("Abre la aplicación con npm start para jugar en línea."));
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/socket.io/socket.io.js";
      script.onload = resolve;
      script.onerror = () => reject(new Error("No se pudo cargar el cliente de Socket.IO."));
      document.head.appendChild(script);
    });
  }

  async function connectOnlineSocket() {
    if (!currentUser) throw new Error("Inicia sesión para jugar en línea.");
    await loadSocketClient();
    if (!socket) {
      socket = window.io({ autoConnect: false, withCredentials: true });
      socket.on("online:room-state", handleOnlineRoomState);
      socket.on("matchmaking:queue-state", (queue) => {
        onlineQueue = true;
        elements.modeBadgeLabel.textContent = "BUSCANDO";
        elements.onlineRoomStatus.hidden = false;
        elements.roomCodeDisplay.textContent = "—";
        elements.onlinePlayerList.replaceChildren();
        const status = document.createElement("li");
        status.textContent = `Buscando jugadores: ${queue.playersInQueue} de 4.`;
        elements.onlinePlayerList.appendChild(status);
        setOnlineMessage("Buscando una mesa con la misma configuración...");
        updateOnlineControls();
      });
      socket.on("online:error", (payload) => {
        setOnlineMessage(payload.message || "Ocurrió un error en la sala.");
      });
      socket.on("connect", () => {
        setOnlineMessage("Conectado. Ya puedes jugar.");
      });
      socket.on("disconnect", () => {
        if (onlineRoom) setOnlineMessage("Conexión perdida. Intentando reconectar...");
      });
      socket.on("connect_error", (error) => {
        setOnlineMessage(`No se pudo conectar: ${error.message}`);
      });
    }

    if (socket.connected) return socket;
    if (socketConnectPromise) return socketConnectPromise;
    socketConnectPromise = new Promise((resolve, reject) => {
      const connected = () => {
        socket.off("connect_error", failed);
        resolve(socket);
      };
      const failed = (error) => {
        socket.off("connect", connected);
        reject(error);
      };
      socket.once("connect", connected);
      socket.once("connect_error", failed);
      socket.connect();
    }).finally(() => {
      socketConnectPromise = null;
    });
    return socketConnectPromise;
  }

  function onlineRequest(event, payload) {
    return new Promise((resolve, reject) => {
      if (!socket || !socket.connected) {
        reject(new Error("No hay conexión con el servidor de partidas."));
        return;
      }
      socket.timeout(8000).emit(event, payload, (timeoutError, response) => {
        if (timeoutError) {
          reject(new Error("El servidor tardó demasiado en responder."));
        } else if (!response || !response.ok) {
          reject(new Error(response && response.error ? response.error : "La solicitud no se completó."));
        } else {
          resolve(response);
        }
      });
    });
  }

  function onlineSettings() {
    return {
      targetScore: Number(elements.target.value),
      timeControlSec: Number(elements.timeControl.value),
    };
  }

  async function createOnlineRoom() {
    try {
      await connectOnlineSocket();
      const result = await onlineRequest("room:create", onlineSettings());
      setOnlineMessage(`Listo. Comparte el código ${result.roomCode} con tres jugadores.`);
    } catch (error) {
      setOnlineMessage(error.message);
    }
  }

  async function joinOnlineRoom() {
    try {
      await connectOnlineSocket();
      const result = await onlineRequest("room:join", {
        code: elements.roomCodeInput.value,
      });
      setOnlineMessage(`Te uniste a la sala ${result.roomCode}.`);
    } catch (error) {
      setOnlineMessage(error.message);
    }
  }

  async function startMatchmaking() {
    try {
      await connectOnlineSocket();
      await onlineRequest("matchmaking:join", onlineSettings());
      onlineQueue = true;
      updateOnlineControls();
    } catch (error) {
      setOnlineMessage(error.message);
    }
  }

  async function cancelMatchmaking() {
    if (!socket || !socket.connected) return;
    try {
      await onlineRequest("matchmaking:leave", {});
      onlineQueue = false;
      elements.onlineRoomStatus.hidden = true;
      elements.modeBadgeLabel.textContent = "MODO LOCAL";
      setOnlineMessage("Dejaste de buscar mesa.");
      updateOnlineControls();
    } catch (error) {
      setOnlineMessage(error.message);
    }
  }

  function renderOnlineLobby() {
    if (!onlineRoom) return;
    elements.onlineRoomStatus.hidden = false;
    elements.roomCodeDisplay.textContent = onlineRoom.roomCode;
    elements.onlinePlayerList.replaceChildren();
    onlineRoom.players.forEach((player, seat) => {
      const item = document.createElement("li");
      const seatLabel = `Asiento ${seat + 1} · Pareja ${seat % 2 === 0 ? "A" : "B"} · `;
      if (!player) {
        item.textContent = `${seatLabel}esperando jugador`;
      } else {
        item.append(document.createTextNode(`${seatLabel}${player.username}`));
        if (player.is_teacher) item.append(" ", createTeacherBadge());
        if (!player.connected) item.append(" (desconectado)");
      }
      elements.onlinePlayerList.appendChild(item);
    });
  }

  function handleOnlineRoomState(room) {
    onlineRoom = room;
    onlineQueue = false;
    updateOnlineControls();
    renderOnlineLobby();
    if (room.status === "waiting") {
      onlineMode = false;
      state = null;
      elements.modeBadgeLabel.textContent = room.kind === "private" ? "SALA EN LÍNEA" : "BUSCANDO";
      elements.gameScreen.hidden = true;
      elements.setupScreen.hidden = false;
      const count = room.players.filter((player) => player && player.connected).length;
      setOnlineMessage(
        room.kind === "private"
          ? `Sala privada ${room.roomCode}: esperando ${4 - count} jugador(es).`
          : `Partida pública: preparando mesa para cuatro jugadores.`
      );
      return;
    }

    onlineMode = true;
    state = room.game;
    if (!state) return;
    state.mySeat = room.mySeat;
    state.savedMatchId = room.matchId;
    elements.target.value = String(state.targetScore);
    elements.timeControl.value = String(state.timeControlSec);
    elements.setupScreen.hidden = true;
    elements.gameScreen.hidden = false;
    elements.gameModeLabel.textContent = `WOLFANG · EN LÍNEA · SALA ${room.roomCode}`;
    elements.modeBadgeLabel.textContent = "EN LÍNEA";
    selectedTileIndex = null;
    serverClockOffset = room.serverNow - Date.now();
    renderAll();
    updateOnlineClocks();
    window.clearInterval(onlineClockInterval);
    onlineClockInterval = room.status === "playing"
      ? window.setInterval(updateOnlineClocks, 200)
      : null;
    if (room.status === "finished" || state.gameOver) {
      showResult();
      refreshPlayerStats();
    } else {
      renderOnlineGame();
    }
  }

  function updateOnlineClocks() {
    if (!onlineRoom || !onlineRoom.game || !onlineMode) return;
    const serverNow = Date.now() + serverClockOffset;
    if (onlineRoom.matchDeadline) {
      const totalRemaining = Math.max(0, onlineRoom.matchDeadline - serverNow);
      const seconds = Math.ceil(totalRemaining / 1000);
      const minutes = Math.floor(seconds / 60);
      elements.totalTimerText.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
      elements.totalClock.classList.toggle("low-time", seconds <= 60);
      elements.totalClock.hidden = onlineRoom.status !== "playing";
    }
    const deadline = state && state.isBlocked
      ? onlineRoom.blockDeadline
      : onlineRoom.turnDeadline;
    const remaining = Math.max(0, deadline - serverNow);
    const seconds = Math.ceil(remaining / 1000);
    elements.timerText.textContent = String(seconds);
    elements.timerFill.style.width = `${Math.max(0, (remaining / (TURN_SECONDS * 1000)) * 100)}%`;
    elements.timerFill.classList.toggle("low-time", seconds <= 5);
    if (state && state.isBlocked) elements.blockTimer.textContent = String(seconds);
  }

  function renderOnlineGame() {
    if (!onlineMode || !state) return;
    renderAll();
    const activePlayer = state.players[state.currentSeat];
    const myTurn = state.mySeat === state.currentSeat;
    elements.resultPanel.hidden = true;
    elements.matchClock.hidden = false;
    elements.playPanel.hidden = state.isBlocked;
    elements.blockedPanel.hidden = !state.isBlocked;
    elements.resolveBlockButton.hidden = true;
    if (state.isBlocked) {
      elements.tableStatus.textContent = "Mesa trancada; el servidor la puntuará en 60 segundos.";
      elements.matchClock.hidden = false;
      elements.playInstruction.textContent = "Contaremos los puntos al terminar el tiempo.";
      return;
    }
    renderPlayerName(elements.activeName, activePlayer);
    elements.tableStatus.textContent = myTurn
      ? `Tu turno · Pareja ${state.mySeat % 2 === 0 ? "A" : "B"}`
      : `Turno de ${playerDisplayName(activePlayer)}`;
    elements.playInstruction.textContent = myTurn
      ? "Elige una ficha y confirma el extremo."
      : `Esperando la jugada de ${playerDisplayName(activePlayer)}.`;
    renderHand();
  }

  async function leaveOnlineRoom() {
    if (socket && socket.connected && (onlineRoom || onlineQueue)) {
      try {
        await onlineRequest("room:leave", {});
      } catch (error) {
        console.error("Could not leave online room:", error.message);
      }
    }
    onlineRoom = null;
    onlineQueue = false;
    onlineMode = false;
    elements.modeBadgeLabel.textContent = "MODO LOCAL";
    window.clearInterval(onlineClockInterval);
    onlineClockInterval = null;
    elements.onlineRoomStatus.hidden = true;
    updateOnlineControls();
  }

  function setAccountMessage(message) {
    elements.accountMessage.textContent = message;
  }

  function setAuthPasswordVisibility(visible) {
    elements.authPassword.type = visible ? "text" : "password";
    elements.togglePasswordVisibility.setAttribute("aria-pressed", String(visible));
    elements.togglePasswordVisibility.setAttribute(
      "aria-label",
      visible ? "Ocultar contraseña" : "Mostrar contraseña"
    );
  }

  function rememberPendingEmail(email) {
    pendingVerificationEmail = email;
    try {
      if (email) {
        window.sessionStorage.setItem("wolfang_verification_email", email);
      } else {
        window.sessionStorage.removeItem("wolfang_verification_email");
      }
    } catch (error) {
      console.warn("Could not save pending email verification:", error.message);
    }
  }

  function updateAccountUi() {
    const signedIn = Boolean(currentUser);
    const emailVerified = Boolean(currentUser && currentUser.email_verified_at);
    const needsEmail = Boolean(
      signedIn && !emailVerified && !currentUser.email && !pendingVerificationEmail
    );
    const awaitingCode = Boolean(pendingVerificationEmail || (signedIn && !emailVerified && currentUser.email));
    elements.setupScreen.classList.toggle("is-guest", !emailVerified);
    elements.setupScreen.classList.toggle("is-authenticated", emailVerified);
    document.body.classList.toggle("guest-view", !emailVerified);
    document.body.classList.toggle("authenticated-view", emailVerified);
    elements.gameModeSelection.hidden = !emailVerified;
    elements.authForm.hidden = signedIn || awaitingCode;
    elements.authTitle.textContent = signedIn
      ? "Tu cuenta"
      : registering
        ? "Crea tu cuenta"
        : "Inicia sesión";
    elements.authEmailField.hidden = !registering;
    elements.authEmail.required = registering;
    elements.authIdentifierText.textContent = registering ? "Nombre de usuario" : "Usuario o correo";
    elements.authUsername.maxLength = registering ? 40 : 254;
    elements.authSubmitButton.textContent = registering ? "Crear cuenta" : "Iniciar sesión";
    elements.registerButton.textContent = registering ? "Ya tengo cuenta" : "Crear cuenta";
    elements.verificationForm.hidden = !awaitingCode;
    elements.accountEmailForm.hidden = !needsEmail;
    elements.deleteAccountForm.hidden = !signedIn;
    elements.setupForm.hidden = !emailVerified;
    elements.logoutButton.hidden = !signedIn;
    elements.playerStatsCard.hidden = !emailVerified;
    elements.myGamesCard.hidden = !emailVerified;
    if (emailVerified) renderPlayerStats(currentUser);
    if (awaitingCode) {
      elements.verificationEmail.value =
        pendingVerificationEmail || currentUser.email || "";
    }
    updateOnlineControls();
    if (emailVerified) {
      setAccountMessage(`Sesión iniciada como ${currentUser.username}. Tus estadísticas y partidas se guardarán en esta cuenta.`);
      elements.saveGameControls.hidden = !state || !state.gameOver;
      if (state && state.gameOver) persistCompletedMatch();
    } else if (pendingVerificationEmail) {
      setAccountMessage(`Enviamos un código a ${pendingVerificationEmail}. Verifica tu correo para desbloquear el juego.`);
      elements.saveGameControls.hidden = true;
    } else if (signedIn) {
      setAccountMessage(
        needsEmail
          ? "Para activar tu cuenta, agrega un correo y verifica el código que te enviaremos."
          : "Verifica el código enviado a tu correo antes de jugar."
      );
      elements.saveGameControls.hidden = true;
    } else {
      setAccountMessage("Inicia sesión o crea una cuenta y confirma tu correo para jugar.");
      elements.saveGameControls.hidden = true;
    }
  }

  function renderPlayerStats(user) {
    const wins = Number(user.wins) || 0;
    const losses = Number(user.losses) || 0;
    const draws = Number(user.draws) || 0;
    const gamesPlayed = wins + losses + draws;
    elements.statGamesPlayed.textContent = gamesPlayed.toLocaleString("es");
    elements.statWins.textContent = wins.toLocaleString("es");
    elements.statLosses.textContent = losses.toLocaleString("es");
    elements.statDraws.textContent = draws.toLocaleString("es");
    elements.statWinRate.textContent = gamesPlayed
      ? `${((wins / gamesPlayed) * 100).toFixed(1)}%`
      : "—";
    elements.statCholas.textContent = (Number(user.cholas) || 0).toLocaleString("es");
    elements.statZapatos.textContent = (Number(user.zapatos) || 0).toLocaleString("es");
    elements.statRating.textContent = (Number(user.rating) || 0).toLocaleString("es");
  }

  async function refreshPlayerStats() {
    if (!currentUser) return;
    try {
      currentUser = await apiRequest("/auth/me");
      renderPlayerStats(currentUser);
    } catch (error) {
      console.error("Could not refresh player statistics:", error.message);
    }
  }

  async function refreshSession() {
    try {
      currentUser = await apiRequest("/auth/me");
      updateAccountUi();
      await loadMyGames();
    } catch (error) {
      if (error.status !== 401) {
        setAccountMessage(`No se pudo comprobar la sesión: ${error.message}`);
      }
      currentUser = null;
      updateAccountUi();
    }
  }

  async function submitAuth() {
    try {
      if (registering) {
        const result = await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify({
            username: elements.authUsername.value,
            email: elements.authEmail.value,
            password: elements.authPassword.value,
          }),
        });
        rememberPendingEmail(result.email);
        elements.authPassword.value = "";
        setAuthPasswordVisibility(false);
        registering = false;
        updateAccountUi();
        return;
      }

      currentUser = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          identifier: elements.authUsername.value,
          password: elements.authPassword.value,
        }),
      });
      elements.authPassword.value = "";
      setAuthPasswordVisibility(false);
      updateAccountUi();
      await loadMyGames();
    } catch (error) {
      if (
        registering &&
        error.status === 503 &&
        error.message.startsWith("No se pudo enviar el correo") &&
        elements.authEmail.value
      ) {
        rememberPendingEmail(elements.authEmail.value.trim().toLowerCase());
        registering = false;
        updateAccountUi();
      }
      setAccountMessage(error.message);
    }
  }

  async function verifyEmail(event) {
    event.preventDefault();
    try {
      const email = elements.verificationEmail.value.trim().toLowerCase();
      const body = { code: elements.verificationCode.value.trim() };
      if (currentUser) {
        currentUser = await apiRequest("/auth/email/verify", {
          method: "POST",
          body: JSON.stringify(body),
        });
      } else {
        currentUser = await apiRequest("/auth/verify-email", {
          method: "POST",
          body: JSON.stringify({ ...body, email }),
        });
      }
      rememberPendingEmail("");
      elements.verificationCode.value = "";
      updateAccountUi();
      await loadMyGames();
    } catch (error) {
      setAccountMessage(error.message);
    }
  }

  async function requestAccountEmail(event) {
    event.preventDefault();
    try {
      const result = await apiRequest("/auth/email/request", {
        method: "POST",
        body: JSON.stringify({ email: elements.accountEmail.value }),
      });
      rememberPendingEmail(result.email);
      updateAccountUi();
    } catch (error) {
      setAccountMessage(error.message);
    }
  }

  async function resendVerificationCode() {
    try {
      await apiRequest("/auth/email/resend", {
        method: "POST",
        body: JSON.stringify({ email: elements.verificationEmail.value }),
      });
      setAccountMessage("Si hay una verificación pendiente y pasó un minuto, se enviará un nuevo código.");
    } catch (error) {
      setAccountMessage(error.message);
    }
  }

  function cancelEmailVerification() {
    rememberPendingEmail("");
    updateAccountUi();
  }

  async function logout() {
    try {
      await leaveOnlineRoom();
      await apiRequest("/auth/logout", { method: "POST" });
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      currentUser = null;
      elements.deleteAccountForm.reset();
      rememberPendingEmail("");
      updateAccountUi();
      elements.myGamesList.replaceChildren();
    } catch (error) {
      setAccountMessage(`No se pudo cerrar la sesión: ${error.message}`);
    }
  }

  async function deleteAccount(event) {
    event.preventDefault();
    elements.deleteAccountMessage.textContent = "";
    if (!elements.deleteAccountConfirm.checked) {
      elements.deleteAccountMessage.textContent = "Confirma que entiendes que esta acción es permanente.";
      return;
    }
    elements.deleteAccountButton.disabled = true;
    try {
      await apiRequest("/auth/account", {
        method: "DELETE",
        body: JSON.stringify({ password: elements.deleteAccountPassword.value }),
      });
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      currentUser = null;
      rememberPendingEmail("");
      elements.authForm.reset();
      elements.verificationForm.reset();
      elements.accountEmailForm.reset();
      elements.deleteAccountForm.reset();
      elements.myGamesList.replaceChildren();
      returnToSetup();
      updateAccountUi();
      setAccountMessage("Tu cuenta fue eliminada. El historial de partidas se conservó anonimizado.");
    } catch (error) {
      elements.deleteAccountMessage.textContent = error.message;
    } finally {
      elements.deleteAccountButton.disabled = false;
    }
  }

  function formatDate(value) {
    return new Date(value).toLocaleString("es", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function addGamesHeading(title) {
    const heading = document.createElement("p");
    heading.className = "eyebrow";
    heading.textContent = title;
    elements.myGamesList.appendChild(heading);
  }

  function renderGameRecord(title, meta, buttonText, onClick) {
    const row = document.createElement("article");
    row.className = "game-record";
    const details = document.createElement("div");
    const titleElement = document.createElement("p");
    titleElement.className = "game-record-title";
    titleElement.textContent = title;
    const metaElement = document.createElement("p");
    metaElement.className = "game-record-meta";
    metaElement.textContent = meta;
    details.append(titleElement, metaElement);
    row.appendChild(details);

    if (buttonText) {
      const button = document.createElement("button");
      button.className = "button button-secondary";
      button.type = "button";
      button.textContent = buttonText;
      button.addEventListener("click", onClick);
      row.appendChild(button);
    }
    elements.myGamesList.appendChild(row);
  }

  async function setSavedGameVisibility(savedGame, isPublic) {
    try {
      await apiRequest(`/saved-games/${savedGame.id}/visibility`, {
        method: "PATCH",
        body: JSON.stringify({ is_public: isPublic }),
      });
      await loadMyGames();
    } catch (error) {
      setAccountMessage(`No se pudo cambiar la visibilidad: ${error.message}`);
    }
  }

  function renderMyGames(matches, savedGames) {
    elements.myGamesList.replaceChildren();
    if (matches.length === 0 && savedGames.length === 0) {
      const empty = document.createElement("p");
      empty.className = "account-message";
      empty.textContent = "Todavía no tienes partidas registradas.";
      elements.myGamesList.appendChild(empty);
      return;
    }

    if (matches.length > 0) {
      addGamesHeading("HISTORIAL");
      matches.forEach((match) => {
        const winner = match.winner_side
          ? `Ganó Pareja ${match.winner_side}`
          : "Empate";
        const saved = match.is_saved ? " · guardada" : "";
        renderGameRecord(
          `${winner} · ${match.score_a}–${match.score_b}`,
          `${match.target_score} puntos · ${Math.round(match.time_control_sec / 60)} min · ${formatDate(match.created_at)}${saved}`
        );
      });
    }

    if (savedGames.length > 0) {
      addGamesHeading("PARTIDAS GUARDADAS");
      savedGames.forEach((savedGame) => {
        renderGameRecord(
          savedGame.title,
          `${savedGame.is_public ? "Pública" : "Privada"} · ${formatDate(savedGame.created_at)}`,
          savedGame.is_public ? "Hacer privada" : "Hacer pública",
          () => setSavedGameVisibility(savedGame, !savedGame.is_public)
        );
      });
    }
  }

  async function loadMyGames() {
    if (!currentUser || !currentUser.email_verified_at) return;
    try {
      const [matches, savedGames] = await Promise.all([
        apiRequest("/matches/mine"),
        apiRequest("/users/me/saved-games"),
      ]);
      renderMyGames(matches, savedGames);
    } catch (error) {
      setAccountMessage(`No se pudieron cargar tus partidas: ${error.message}`);
    }
  }

  function renderLeaderboard(players) {
    elements.leaderboardList.replaceChildren();
    if (players.length === 0) {
      const empty = document.createElement("p");
      empty.className = "account-message";
      empty.textContent = "Todavía no hay jugadores con partidas registradas.";
      elements.leaderboardList.appendChild(empty);
      return;
    }

    players.forEach((player, index) => {
      const row = document.createElement("article");
      row.className = "leaderboard-row";
      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = String(index + 1);
      const identity = document.createElement("div");
      identity.className = "leaderboard-identity";
      const name = document.createElement("strong");
      name.textContent = player.username;
      const record = document.createElement("p");
      record.textContent =
        `${player.games_played} partidas · ${player.wins} ganadas · ${player.losses} perdidas · ${player.draws} empates`;
      identity.append(name, record);
      const details = document.createElement("p");
      details.className = "leaderboard-details";
      details.textContent =
        `${Number(player.win_rate).toFixed(1)}% victorias · ${player.cholas} cholas · ${player.zapatos} zapatos · rating ${player.rating}`;
      row.append(rank, identity, details);
      elements.leaderboardList.appendChild(row);
    });
  }

  async function loadLeaderboard() {
    elements.refreshLeaderboardButton.disabled = true;
    elements.leaderboardMessage.textContent = "Actualizando ranking...";
    try {
      const players = await apiRequest("/players/leaderboard");
      renderLeaderboard(players);
      elements.leaderboardMessage.textContent =
        `Mostrando ${players.length} jugador(es) con correo verificado y partidas registradas.`;
    } catch (error) {
      elements.leaderboardMessage.textContent = `No se pudo cargar el ranking: ${error.message}`;
      console.error("Could not load player leaderboard:", error.message);
    } finally {
      elements.refreshLeaderboardButton.disabled = false;
    }
  }

  function stopTurnTimers() {
    window.clearInterval(turnInterval);
    window.clearInterval(blockInterval);
    window.clearTimeout(transitionTimeout);
    turnInterval = null;
    blockInterval = null;
    transitionTimeout = null;
  }

  function stopAllTimers() {
    stopTurnTimers();
    window.clearInterval(totalInterval);
    window.clearInterval(onlineClockInterval);
    totalInterval = null;
    onlineClockInterval = null;
  }

  function tileFace(tile) {
    const face = document.createElement("span");
    face.className = "domino-face";
    face.setAttribute("role", "img");
    face.setAttribute("aria-label", `${tile.a} y ${tile.b}`);

    [tile.a, tile.b].forEach((value) => {
      const half = document.createElement("span");
      half.className = "pip-half";
      PIP_POSITIONS[value].forEach((position) => {
        const dot = document.createElement("span");
        dot.className = "pip-dot";
        dot.style.gridRow = String(Math.floor(position / 3) + 1);
        dot.style.gridColumn = String((position % 3) + 1);
        half.appendChild(dot);
      });
      face.appendChild(half);
    });
    return face;
  }

  function renderScore() {
    elements.scoreA.textContent = String(state.scores[0]);
    elements.scoreB.textContent = String(state.scores[1]);
    elements.winsA.textContent = String(state.handWins[0]);
    elements.winsB.textContent = String(state.handWins[1]);
    elements.targetLabel.textContent = `A ${state.targetScore}`;
    elements.roundLabel.textContent = `MANO ${state.round}`;
  }

  function createTeacherBadge() {
    const badge = document.createElement("span");
    badge.className = "teacher-badge";
    badge.textContent = "MAESTRO";
    return badge;
  }

  function renderPlayerName(element, player) {
    const name = document.createElement("span");
    name.className = "player-name-text";
    name.textContent = player.name;
    element.replaceChildren(name);
    element.classList.toggle("has-teacher", Boolean(player.is_teacher));
    if (player.is_teacher) element.append(createTeacherBadge());
  }

  function playerDisplayName(player) {
    return player.is_teacher ? `${player.name} · MAESTRO` : player.name;
  }

  function renderSeats() {
    state.players.forEach((player, seat) => {
      const container = document.getElementById(`seat-${seat}`);
      const handPoints = player.hand.reduce((sum, tile) => sum + DominoGame.tilePoints(tile), 0);
      const revealPoints = state.isBlocked || state.gameOver;
      const handCount = player.handCount === undefined ? player.hand.length : player.handCount;
      container.replaceChildren();
      container.classList.toggle(
        "active",
        !state.gameOver && !state.isBlocked && state.currentSeat === seat
      );

      const name = document.createElement("div");
      name.className = "seat-name";
      renderPlayerName(name, player);

      const meta = document.createElement("div");
      meta.className = "seat-meta";
      meta.textContent = `Equipo ${player.team === 0 ? "A" : "B"} · ${handCount} fichas${revealPoints ? ` · ${handPoints} puntos` : ""}`;

      container.append(name, meta);
    });
  }

  function renderBoard() {
    elements.board.replaceChildren();
    elements.board.hidden = state.board.length === 0;
    elements.boardEmpty.hidden = state.board.length !== 0;
    state.board.forEach((placement) => {
      elements.board.appendChild(
        tileFace({ a: placement.leftSide, b: placement.rightSide })
      );
    });
    elements.board.scrollLeft = elements.board.scrollWidth;
  }

  function formatMove(move) {
    if (move.type === "round-start") {
      return `Mano ${move.round}: ${playerDisplayName(state.players[move.starter])} abre con ${move.tile.a}|${move.tile.b}.`;
    }
    if (move.type === "play") {
      return `${playerDisplayName(state.players[move.seat])} juega ${move.tile.a}|${move.tile.b} ${move.side === "left" ? "a la izquierda" : "a la derecha"}.`;
    }
    if (move.type === "pass") {
      return `${playerDisplayName(state.players[move.seat])} pasa; no tiene jugada legal.`;
    }
    if (move.type === "hand-result") {
      if (move.winnerTeam === null) {
        return `Mano ${move.round}: empate en la tranca; no se anotan puntos.`;
      }
      return `Mano ${move.round}: gana Pareja ${move.winnerTeam === 0 ? "A" : "B"} y suma ${move.points} puntos.`;
    }
    if (move.type === "match-end" && move.reason === "time") {
      return move.winnerTeam === null
        ? "Se agotó el tiempo: la partida termina empatada."
        : `Se agotó el tiempo: gana Pareja ${move.winnerTeam === 0 ? "A" : "B"}.`;
    }
    return "";
  }

  function renderLog() {
    elements.moveLog.replaceChildren();
    state.moves
      .filter((move) => move.type !== "pass" || move.round === state.round)
      .slice(-18)
      .forEach((move) => {
        const item = document.createElement("li");
        item.textContent = formatMove(move);
        if (move.type === "play" && move.sito) {
          const grade = document.createElement("span");
          grade.className = `sito-move-grade sito-grade-${move.sito.grade}`;
          grade.textContent = move.sito.label;
          item.append(" ", grade);
        }
        elements.moveLog.appendChild(item);
      });
  }

  function renderSito() {
    elements.sitoPanel.hidden = !state || onlineMode;
    if (elements.sitoPanel.hidden) return;

    const lastRatedMove = state.moves
      .slice()
      .reverse()
      .find((move) => move.type === "play" && move.sito);
    if (lastRatedMove) {
      elements.sitoGrade.textContent = lastRatedMove.sito.label;
      elements.sitoGrade.className = `sito-grade sito-grade-${lastRatedMove.sito.grade}`;
      elements.sitoLastMove.textContent =
        `${state.players[lastRatedMove.seat].name}: ${lastRatedMove.tile.a}|${lastRatedMove.tile.b}.`;
    } else {
      elements.sitoGrade.textContent = "Listo";
      elements.sitoGrade.className = "sito-grade";
      elements.sitoLastMove.textContent = "SITO revisará tus jugadas en esta partida.";
    }

    const recommendation =
      !state.gameOver && !state.isBlocked
        ? Sito.analyzeBestMove(state, state.currentSeat)
        : null;
    if (!recommendation) {
      elements.sitoRecommendation.textContent = state.isBlocked
        ? "La mesa está cerrada. No quedan jugadas."
        : state.gameOver
          ? "La partida terminó. No hay más jugadas."
          : "No puedes jugar en este turno; toca pasar.";
      elements.sitoReason.textContent = lastRatedMove ? lastRatedMove.sito.reason : "";
      return;
    }

    const best = recommendation.bestMove;
    const side = best.side === "left" ? "izquierda" : best.side === "right" ? "derecha" : "centro";
    elements.sitoRecommendation.textContent =
      `Jugada sugerida para ${state.players[state.currentSeat].name}: ${best.tile.a}|${best.tile.b} por la ${side}.`;
    elements.sitoReason.textContent = lastRatedMove
      ? `${lastRatedMove.sito.reason} La sugerencia corresponde al turno actual.`
      : recommendation.reason;
  }

  function renderAll() {
    if (!state) return;
    renderScore();
    renderSeats();
    renderBoard();
    renderLog();
    renderSito();
  }

  function renderHand() {
    const seat = onlineMode ? state.mySeat : state.currentSeat;
    const hand = state.players[seat].hand;
    const legalMoves = DominoGame.getLegalMoves(state, seat);
    const legalIndexes = new Set(legalMoves.map((move) => move.tileIndex));
    const canPlay = !onlineMode || state.mySeat === state.currentSeat;
    elements.playerHand.replaceChildren();
    hand.forEach((tile, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "hand-tile";
      button.classList.toggle("illegal", !legalIndexes.has(index));
      button.classList.toggle("selected", index === selectedTileIndex);
      button.setAttribute("aria-pressed", String(index === selectedTileIndex));
      button.disabled = !canPlay || !legalIndexes.has(index);
      button.setAttribute("aria-label", `${tile.a} y ${tile.b}${button.disabled ? ", no jugable ahora" : ", seleccionar"}`);
      button.appendChild(tileFace(tile));
      button.addEventListener("click", () => selectTile(index));
      elements.playerHand.appendChild(button);
    });

    const selectedMoves = legalMoves.filter((move) => move.tileIndex === selectedTileIndex);
    const canLeft = selectedMoves.some((move) => move.side === "left");
    const canRight = selectedMoves.some((move) => move.side === "right");
    elements.placementActions.hidden = selectedTileIndex === null;
    elements.placeLeft.hidden = !canLeft;
    elements.placeRight.hidden = !canRight;
    elements.playInstruction.textContent = onlineMode && !canPlay
      ? `Esperando la jugada de ${state.players[state.currentSeat].name}.`
      : selectedTileIndex === null
        ? "Elige una ficha de tu mano."
        : "Selecciona un extremo para colocarla.";
  }

  function selectTile(index) {
    selectedTileIndex = index;
    renderHand();
  }

  function placeSelected(side) {
    if (selectedTileIndex === null || !state) return;
    if (onlineMode) {
      if (!socket || !socket.connected) {
        elements.playInstruction.textContent = "Se perdió la conexión con la partida.";
        return;
      }
      const tileIndex = selectedTileIndex;
      socket.timeout(8000).emit(
        "game:play",
        { tileIndex, side },
        (timeoutError, response) => {
          if (timeoutError) {
            elements.playInstruction.textContent = "El servidor no respondió; vuelve a intentarlo.";
          } else if (!response || !response.ok) {
            elements.playInstruction.textContent = response && response.error
              ? response.error
              : "La jugada no se pudo completar.";
          } else {
            selectedTileIndex = null;
          }
        }
      );
      return;
    }
    try {
      const playerName = playerDisplayName(state.players[state.currentSeat]);
      const sitoAnalysis = Sito.analyzeMove(state, state.currentSeat, {
        tileIndex: selectedTileIndex,
        side,
      });
      DominoGame.playTile(state, state.currentSeat, selectedTileIndex, side, sitoAnalysis);
      selectedTileIndex = null;
      elements.tableStatus.textContent = `${playerName} juega.`;
      renderAll();
      advanceTurn();
    } catch (error) {
      elements.playInstruction.textContent = error.message;
    }
  }

  function updateTurnClock() {
    const remaining = Math.max(0, turnDeadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    elements.timerText.textContent = String(seconds);
    elements.timerFill.style.width = `${Math.max(0, (remaining / (TURN_SECONDS * 1000)) * 100)}%`;
    elements.timerFill.classList.toggle("low-time", seconds <= 5);
    if (remaining === 0) {
      window.clearInterval(turnInterval);
      turnInterval = null;
      autoPlay();
    }
  }

  function startTurnClock() {
    turnDeadline = Date.now() + TURN_SECONDS * 1000;
    updateTurnClock();
    turnInterval = window.setInterval(updateTurnClock, 100);
  }

  function updateTotalClock() {
    if (!state || state.gameOver) return;
    const remaining = Math.max(0, totalDeadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    elements.totalTimerText.textContent = `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
    elements.totalClock.classList.toggle("low-time", seconds <= 60);
    if (remaining === 0) {
      window.clearInterval(totalInterval);
      totalInterval = null;
      DominoGame.finishByTime(state);
      elements.tableStatus.textContent = "Se agotó el tiempo total de la partida.";
      renderAll();
      showResult();
    }
  }

  function startTotalClock() {
    totalDeadline = Date.now() + state.timeControlSec * 1000;
    elements.totalClock.hidden = false;
    updateTotalClock();
    totalInterval = window.setInterval(updateTotalClock, 250);
  }

  function autoPlay() {
    if (!state || state.gameOver || state.isBlocked) return;
    const legalMoves = DominoGame.getLegalMoves(state, state.currentSeat);
    if (legalMoves.length === 0) {
      passCurrentTurn("Se acabó el tiempo; pasa automáticamente.");
      return;
    }
    const move = legalMoves[0];
    const playerName = playerDisplayName(state.players[state.currentSeat]);
    const sitoAnalysis = Sito.analyzeMove(state, state.currentSeat, move);
    DominoGame.playTile(state, state.currentSeat, move.tileIndex, move.side, sitoAnalysis);
    selectedTileIndex = null;
    elements.tableStatus.textContent = `Se agotó el tiempo de ${playerName}; jugada automática.`;
    renderAll();
    advanceTurn();
  }

  function passCurrentTurn(status) {
    if (!state || state.gameOver || state.isBlocked) return;
    const playerName = state.players[state.currentSeat].name;
    try {
      DominoGame.passTurn(state, state.currentSeat);
      elements.tableStatus.textContent = `${playerName} no tiene jugada; pasa.`;
      if (state.isBlocked) {
        elements.tableStatus.textContent = "Todos pasaron. La mesa está cerrada.";
      }
      renderAll();
      if (status) elements.playInstruction.textContent = status;
      advanceTurn();
    } catch (error) {
      elements.tableStatus.textContent = error.message;
    }
  }

  function startBlockClock() {
    blockDeadline = Date.now() + BLOCK_SECONDS * 1000;
    elements.blockedPanel.hidden = false;
    elements.playPanel.hidden = true;
    elements.resultPanel.hidden = true;
    elements.matchClock.hidden = false;
    elements.tableStatus.textContent = "Mesa cerrada. Contaremos los puntos en un minuto.";
    const update = () => {
      const remaining = Math.max(0, blockDeadline - Date.now());
      const seconds = Math.ceil(remaining / 1000);
      elements.blockTimer.textContent = String(seconds);
      elements.timerText.textContent = String(seconds);
      if (remaining === 0) {
        window.clearInterval(blockInterval);
        blockInterval = null;
        resolveBlock();
      }
    };
    update();
    blockInterval = window.setInterval(update, 200);
  }

  function resolveBlock() {
    if (!state || !state.isBlocked) return;
    window.clearInterval(blockInterval);
    blockInterval = null;
    DominoGame.resolveBlockedHand(state);
    elements.tableStatus.textContent = state.lastHand.winnerTeam === null
      ? "La mano quedó empatada. Repartimos otra."
      : `Gana el equipo ${state.lastHand.winnerTeam === 0 ? "A" : "B"}.`;
    renderAll();
    advanceTurn();
  }

  async function persistCompletedMatch() {
    const completedState = state;
    if (onlineMode || !completedState || !completedState.gameOver || !currentUser || completedState.savedMatchId) return;
    if (completedState.saveMatchPromise) return completedState.saveMatchPromise;
    elements.saveGameMessage.textContent = "Guardando el resultado de la partida...";
    completedState.saveMatchPromise = apiRequest("/matches", {
      method: "POST",
      body: JSON.stringify({
        mode: "pairs",
        target_score: completedState.targetScore,
        time_control_sec: completedState.timeControlSec,
        is_offline: true,
        winner_side: completedState.winnerTeam === null ? null : completedState.winnerTeam === 0 ? "A" : "B",
        player_side: completedState.playerSide,
        is_chola: completedState.chola,
        is_zapato: completedState.zapato,
        score_a: completedState.scores[0],
        score_b: completedState.scores[1],
        moves_json: DominoGame.getCompletedMoveHistory(completedState),
      }),
    })
      .then(async (match) => {
        completedState.savedMatchId = match.id;
        if (state === completedState) {
          elements.saveGameMessage.textContent = "Resultado guardado en tu historial.";
          elements.saveGameButton.disabled = false;
          await refreshPlayerStats();
          await loadMyGames();
        }
      })
      .catch((error) => {
        if (state === completedState) {
          elements.saveGameMessage.textContent = `No se pudo guardar el resultado: ${error.message}`;
        }
        console.error("Could not save completed match:", error.message);
      })
      .finally(() => {
        completedState.saveMatchPromise = null;
      });
    return completedState.saveMatchPromise;
  }

  async function saveGame() {
    if (!currentUser || !state || !state.gameOver) return;
    elements.saveGameButton.disabled = true;
    try {
      if (!state.savedMatchId) {
        await persistCompletedMatch();
      }
      if (!state.savedMatchId) {
        throw new Error("El resultado no está guardado todavía. Intenta de nuevo.");
      }
      await apiRequest("/saved-games", {
        method: "POST",
        body: JSON.stringify({
          match_id: state.savedMatchId,
          title: elements.saveGameTitle.value,
          is_public: elements.saveGameVisibility.value === "true",
          pgn_like_json: {
            target_score: state.targetScore,
            time_control_sec: state.timeControlSec,
            scores: state.scores,
            winner_team: state.winnerTeam,
            reason: state.endReason || "score",
            moves: state.moves,
            deal_history: state.dealHistory,
          },
        }),
      });
      elements.saveGameMessage.textContent = "Partida guardada. Puedes cambiar su visibilidad en Mis partidas.";
      await loadMyGames();
    } catch (error) {
      elements.saveGameMessage.textContent = error.message;
    } finally {
      elements.saveGameButton.disabled = false;
    }
  }

  function showResult() {
    stopTurnTimers();
    window.clearInterval(totalInterval);
    window.clearInterval(onlineClockInterval);
    totalInterval = null;
    onlineClockInterval = null;
    const winner = state.winnerTeam;
    elements.resultPanel.hidden = false;
    elements.playPanel.hidden = true;
    elements.blockedPanel.hidden = true;
    elements.matchClock.hidden = true;
    elements.totalClock.hidden = true;
    elements.saveGameControls.hidden = !currentUser;

    if (winner === null) {
      elements.resultTitle.textContent = "Partida empatada";
      elements.resultDescription.textContent = `Marcador final: ${state.scores[0]}–${state.scores[1]}.`;
    } else {
      const loser = 1 - winner;
      elements.resultTitle.textContent = `¡Gana el equipo ${winner === 0 ? "A" : "B"}!`;
      const awards = [];
      if (state.chola) awards.push("Chola: el otro equipo ganó una sola mano.");
      if (state.zapato) awards.push("Zapato: el otro equipo terminó con 0 puntos.");
      const finalScore = `Marcador final: ${state.scores[0]}–${state.scores[1]}.`;
      elements.resultDescription.textContent = [finalScore, ...awards].join(" ");
      elements.tableStatus.textContent = `Partida terminada. ${state.players.find((player) => player.team === loser).name} y su equipo pierden.`;
    }
    if (onlineMode) {
      elements.saveGameMessage.textContent = state.savedMatchId
        ? "Resultado en línea guardado en tu historial."
        : onlineRoom && onlineRoom.persistenceError
          ? onlineRoom.persistenceError
          : "Guardando el resultado de la partida en línea...";
    } else {
      persistCompletedMatch();
    }
  }

  function advanceTurn() {
    stopTurnTimers();
    selectedTileIndex = null;
    if (!state) return;
    elements.matchClock.hidden = true;
    renderAll();

    if (state.gameOver) {
      showResult();
      return;
    }
    if (state.isBlocked) {
      startBlockClock();
      return;
    }

    const legalMoves = DominoGame.getLegalMoves(state, state.currentSeat);
    if (legalMoves.length === 0) {
      elements.playPanel.hidden = false;
      elements.blockedPanel.hidden = true;
      elements.matchClock.hidden = true;
      renderPlayerName(elements.activeName, state.players[state.currentSeat]);
      elements.playerHand.replaceChildren();
      elements.placementActions.hidden = true;
      elements.playInstruction.textContent = "No tienes jugadas legales; el turno pasa automáticamente.";
      elements.tableStatus.textContent = `${playerDisplayName(state.players[state.currentSeat])} debe pasar.`;
      transitionTimeout = window.setTimeout(() => passCurrentTurn(), 650);
      return;
    }
    const player = state.players[state.currentSeat];
    elements.playPanel.hidden = false;
    elements.blockedPanel.hidden = true;
    elements.resultPanel.hidden = true;
    renderPlayerName(elements.activeName, player);
    elements.tableStatus.textContent = `Turno de ${playerDisplayName(player)}`;
    elements.matchClock.hidden = false;
    renderHand();
    startTurnClock();
  }

  function startNewGame(names, targetScore, timeControlSec) {
    if (!currentUser || !currentUser.email_verified_at) {
      setAccountMessage("Regístrate e ingresa el código enviado a tu correo antes de jugar.");
      return;
    }
    stopAllTimers();
    onlineMode = false;
    onlineRoom = null;
    elements.modeBadgeLabel.textContent = "MODO LOCAL";
    state = DominoGame.createGame({ names, targetScore, timeControlSec });
    state.playerSide = elements.playerSide.value;
    if (currentUser.is_teacher) {
      const teacherSeat = state.playerSide === "B" ? 1 : 0;
      state.players[teacherSeat].name = currentUser.username;
      state.players[teacherSeat].is_teacher = true;
    }
    selectedTileIndex = null;
    elements.setupScreen.hidden = true;
    elements.gameScreen.hidden = false;
    elements.resultPanel.hidden = true;
    const opener = state.moves[0];
    elements.tableStatus.textContent = `${playerDisplayName(state.players[opener.starter])} abre con la ficha mayor.`;
    renderAll();
    startTotalClock();
    advanceTurn();
  }

  function returnToSetup() {
    stopAllTimers();
    leaveOnlineRoom();
    state = null;
    onlineMode = false;
    onlineRoom = null;
    elements.modeBadgeLabel.textContent = "MODO LOCAL";
    elements.gameScreen.hidden = true;
    elements.setupScreen.hidden = false;
  }

  elements.setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(elements.setupForm);
    const names = [1, 2, 3, 4].map((seat) => String(formData.get(`player${seat}`) || "").trim());
    startNewGame(names, Number(elements.target.value), Number(elements.timeControl.value));
  });
  elements.authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitAuth();
  });
  elements.registerButton.addEventListener("click", () => {
    registering = !registering;
    elements.authPassword.autocomplete = registering ? "new-password" : "current-password";
    elements.authPassword.value = "";
    setAuthPasswordVisibility(false);
    updateAccountUi();
  });
  elements.togglePasswordVisibility.addEventListener("click", () => {
    setAuthPasswordVisibility(elements.authPassword.type === "password");
  });
  elements.verificationForm.addEventListener("submit", verifyEmail);
  elements.resendCodeButton.addEventListener("click", resendVerificationCode);
  elements.cancelVerificationButton.addEventListener("click", cancelEmailVerification);
  elements.accountEmailForm.addEventListener("submit", requestAccountEmail);
  elements.deleteAccountForm.addEventListener("submit", deleteAccount);
  elements.logoutButton.addEventListener("click", logout);
  elements.refreshGamesButton.addEventListener("click", loadMyGames);
  elements.refreshLeaderboardButton.addEventListener("click", loadLeaderboard);
  elements.createRoomButton.addEventListener("click", createOnlineRoom);
  elements.joinRoomButton.addEventListener("click", joinOnlineRoom);
  elements.quickMatchButton.addEventListener("click", startMatchmaking);
  elements.cancelMatchmakingButton.addEventListener("click", cancelMatchmaking);
  elements.leaveRoomButton.addEventListener("click", leaveOnlineRoom);
  elements.roomCodeInput.addEventListener("input", () => {
    elements.roomCodeInput.value = elements.roomCodeInput.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 6);
  });
  elements.saveGameButton.addEventListener("click", saveGame);
  elements.placeLeft.addEventListener("click", () => placeSelected("left"));
  elements.placeRight.addEventListener("click", () => placeSelected("right"));
  elements.cancelSelection.addEventListener("click", () => {
    selectedTileIndex = null;
    renderHand();
  });
  elements.resolveBlockButton.addEventListener("click", resolveBlock);
  elements.newGameButton.addEventListener("click", returnToSetup);
  elements.resultNewGame.addEventListener("click", returnToSetup);
  updateOnlineControls();
  checkApiStatus();
  refreshSession();
  loadLeaderboard();
})();
